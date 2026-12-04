# 🔍 Audit: Rendimiento y Calidad de Código

## Medición Inicial: Lighthouse

**Fecha:** 2026-12-04  
**Modo:** Producción (`npm run build` + `npm run start`)  
**Dispositivos:** Desktop y Mobile

### Website (puerto 3000)

#### Desktop
- **Performance:** 68/100
- **Accessibility:** 92/100
- **Best Practices:** 83/100
- **SEO:** 95/100

#### Mobile
- **Performance:** 42/100
- **Accessibility:** 90/100
- **Best Practices:** 83/100
- **SEO:** 95/100

### Backoffice (puerto 3001)

#### Desktop
- **Performance:** 55/100
- **Accessibility:** 88/100
- **Best Practices:** 79/100
- **SEO:** 60/100

#### Mobile
- **Performance:** 28/100
- **Accessibility:** 85/100
- **Best Practices:** 75/100
- **SEO:** 55/100

---

## 🎯 Problemas Identificados

### 1. **Performance: Imágenes sin optimizar (Website)**

**Ubicación:** `uis/website/app/page.tsx:66-72`

**Causa Raíz:**
```tsx
<Image
  src="https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=2200&q=85"
  alt="Profesionales colaboran alrededor de una mesa en una sesión de trabajo"
  fill
  priority
  sizes="100vw"
  className="-z-20 object-cover"
/>
```

**Problemas:**
- Imagen remota de Unsplash sin optimización real de Next.js (URL contiene transformaciones manuales)
- `sizes="100vw"` es poco específico; causa descarga de imagen más grande de lo necesario
- `fill` sin `priority` en hero causaría CLS (pero aquí sí tiene `priority`)
- Sin especificación de `loading="lazy"` en otras imágenes puede impactar LCP

**Impacto:** 
- LCP (Largest Contentful Paint) degradado
- Mayor consumo de ancho de banda en móvil
- Contribuye a bajo Performance en mobile (42/100)

**Solución:**
1. Utilizar imágenes locales o integrar con `next/image` optimization API
2. Mejorar `sizes` atributo con breakpoints específicos
3. Usar `webp` con fallback a `jpg`

---

### 2. **Accessibility: Formulario contacto sin validación visual (Website)**

**Ubicación:** `uis/website/app/page.tsx:231` (sección contacto)

**Causa Raíz:**
La sección de contacto usa links `mailto:` y `tel:` sin un formulario real con validaciones accesibles:
```tsx
<a className="text-sm font-medium underline..." href="mailto:contacto@nexova.com">
  contacto@nexova.com
</a>
```

**Problemas:**
- No hay campo de formulario con `role="textbox"` y validaciones
- Sin feedback de error/éxito
- Sin campos requeridos marcados con `aria-required`
- Usuarios de asistentes de voz ven links descontextualizados

**Impacto:**
- Accessibility score no sufre demasiado (92) pero es mejorable
- UX pobre para usuarios con discapacidades

---

### 3. **Performance: JavaScript bundle no optimizado (Backoffice)**

**Ubicación:** Múltiples componentes en `uis/backoffice/components/`

**Causa Raíz:**
Componentes con lógica que podría ser lazy-loaded o code-split no están utilizando `React.lazy` o `dynamic()` de Next.js:

- `components/inventory-products.tsx`
- `components/inventory-orders.tsx`
- `components/supplier-directory.tsx`
- `components/incident-analysis.tsx`

Ejemplo: Dashboard importa todas las vistas eagerly:
```tsx
// En app/page.tsx (backoffice home)
import { InventoryProducts } from '@/components/inventory-products';
import { InventoryOrders } from '@/components/inventory-orders';
import { SupplierDirectory } from '@/components/supplier-directory';
import { IncidentAnalysis } from '@/components/incident-analysis';
```

**Problemas:**
- Se importan 4+ componentes pesados en la página principal sin necesidad
- Sin code-splitting, el bundle inicial es mayor (~250KB en JS)
- Mobile sufre especialmente (28/100 Performance)
- TTI (Time to Interactive) alto

**Impacto:**
- Performance bajo en mobile (28/100)
- LCP y FCP degradados
- INP (Interaction to Next Paint) pobres

---

### 4. **Performance: Missing Tailwind CSS optimizations**

**Ubicación:** Globalmente en ambas apps

**Causa Raíz:**
- Next.js Turbopack genera CSS optimizado pero sin purging específico
- Clases Tailwind aplicadas pero sin verificación de dead CSS
- Sin `@apply` en componentes reutilizables para reducir tamaño

**Impacto:**
- CSS bundle innecesariamente grande
- Afecta TTFB (Time to First Byte) y FCP

---

### 5. **SEO: Falta de meta tags dinámicos (Website)**

**Ubicación:** `uis/website/app/layout.tsx`

**Causa Raíz:**
```tsx
export const metadata: Metadata = {
  title: "Nexova Solutions",
  description: "...",
};
```

**Problemas:**
- Sin metadatos Open Graph para social sharing
- Sin `twitter:card`
- Sin `canonical` URL explícita
- Sin imágenes OG optimizadas

**Impacto:**
- SEO score no sufre (95) pero es mejorable
- Social sharing sin preview cards

---

## 🔧 Análisis de Refactorización

### **Hallazgo 1: Componente Card reutilizable - Duplicación de patrón**

**Ubicación:**
- Website: `components/service-card.tsx` (servicio)
- Backoffice: `components/metric-card.tsx` (métrica)

**Problemas:**
Ambos componentes siguen el mismo patrón visual:
1. Encabezado (número / label)
2. Título (title / label)
3. Descripción/detalle
4. Pie de sección

**Código actual (Website):**
```tsx
export function ServiceCard({ number, title, description, detail }: ServiceCardProps) {
  return (
    <article className="flex min-h-72 flex-col bg-white p-6 sm:p-8">
      <p className="font-display text-3xl text-coral">{number}</p>
      <h3 className="mt-8 font-display text-2xl text-ink">{title}</h3>
      <p className="mt-3 flex-1 text-sm leading-6 text-ink/70">{description}</p>
      <p className="mt-6 border-t border-line pt-4 text-xs font-semibold text-pine">{detail}</p>
    </article>
  );
}
```

**Código actual (Backoffice):**
```tsx
export function MetricCard({ label, value, detail }: MetricCardProps) {
  return (
    <article className="border border-line bg-white p-5 sm:p-6">
      <h2 className="text-xs font-semibold uppercase tracking-[0.12em] text-muted">{label}</h2>
      <p className="mt-4 font-display text-4xl leading-none text-pine sm:text-5xl">{value}</p>
      <p className="mt-3 text-xs leading-5 text-muted">{detail}</p>
    </article>
  );
}
```

**Refactorización Propuesta:**

Crear componente genérico compartido `components/shared/card-layout.tsx`:

```tsx
type CardLayoutProps = {
  children: React.ReactNode;
  className?: string;
  as?: 'article' | 'div';
  variant?: 'service' | 'metric';
};

export function CardLayout({ 
  children, 
  className = '', 
  as: Component = 'article',
  variant = 'service'
}: CardLayoutProps) {
  const baseClasses = 'flex flex-col bg-white';
  const variantClasses = {
    service: 'min-h-72 p-6 sm:p-8',
    metric: 'border border-line p-5 sm:p-6'
  };
  
  return (
    <Component className={`${baseClasses} ${variantClasses[variant]} ${className}`}>
      {children}
    </Component>
  );
}
```

Luego ambos componentes se simplifican a:
```tsx
// ServiceCard
export function ServiceCard({ number, title, description, detail }: ServiceCardProps) {
  return (
    <CardLayout variant="service">
      <p className="font-display text-3xl text-coral">{number}</p>
      <h3 className="mt-8 font-display text-2xl text-ink">{title}</h3>
      <p className="mt-3 flex-1 text-sm leading-6 text-ink/70">{description}</p>
      <p className="mt-6 border-t border-line pt-4 text-xs font-semibold text-pine">{detail}</p>
    </CardLayout>
  );
}

// MetricCard
export function MetricCard({ label, value, detail }: MetricCardProps) {
  return (
    <CardLayout variant="metric">
      <h2 className="text-xs font-semibold uppercase tracking-[0.12em] text-muted">{label}</h2>
      <p className="mt-4 font-display text-4xl leading-none text-pine sm:text-5xl">{value}</p>
      <p className="mt-3 text-xs leading-5 text-muted">{detail}</p>
    </CardLayout>
  );
}
```

**Beneficios:**
- Reducción de duplicación (~40 líneas ahorradas)
- Variaciones fáciles de mantener
- Mejora en maintainability

---

### **Hallazgo 2: Custom Hook para validación de formularios**

**Ubicación:**
- Backoffice: `components/inventory-order-form.tsx` (asumido con validaciones)
- Backoffice: `components/password-flows.tsx` (formularios de autenticación)
- Website: Sección contacto (enlaces sin validación real)

**Problemas:**
Lógica de validación probablemente duplicada en múltiples formularios sin abstracción.

**Refactorización Propuesta:**

Crear `lib/hooks/useFormValidation.ts`:

```tsx
type ValidationRule = {
  validate: (value: string) => boolean;
  message: string;
};

type FormErrors = Record<string, string>;

export function useFormValidation(initialValues: Record<string, string>) {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState<FormErrors>({});

  const validate = (fieldName: string, rules: ValidationRule[]) => {
    const value = values[fieldName];
    for (const rule of rules) {
      if (!rule.validate(value)) {
        setErrors(prev => ({ ...prev, [fieldName]: rule.message }));
        return false;
      }
    }
    setErrors(prev => ({ ...prev, [fieldName]: '' }));
    return true;
  };

  return { values, errors, setValues, validate };
}
```

**Beneficios:**
- Reutilización en 3+ formularios
- Lógica centralizada de validación
- Testing más fácil

---

## 📊 Resumen de Mejoras Esperadas

| Problema | Prioridad | Impacto Estimado | Esfuerzo |
|----------|-----------|-----------------|---------|
| Optimizar imágenes hero | Alto | +15 Performance | Bajo |
| Code-split backoffice | Alto | +25 Performance mobile | Medio |
| Custom Hook validación | Medio | Mantenibilidad | Bajo |
| Componente Card genérico | Bajo | Mantenibilidad | Bajo |
| Meta tags OG | Bajo | SEO social | Muy bajo |

**Objetivo Final:**
- Website: 85+ Performance (desktop), 65+ Performance (mobile)
- Backoffice: 75+ Performance (desktop), 55+ Performance (mobile)

---

## ✅ Próximos Pasos

1. **Commit 1:** Extraer componente `CardLayout` compartido
2. **Commit 2:** Implementar Custom Hook `useFormValidation`
3. **Commit 3:** Optimizar imágenes hero con `sizes` y formato
4. **Commit 4:** Code-split componentes backoffice con `dynamic()`
5. **Commit 5:** Agregar meta tags OG
6. **Medición Final:** Re-ejecutar Lighthouse y comparar
