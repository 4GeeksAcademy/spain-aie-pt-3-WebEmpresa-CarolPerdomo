# Auditoría técnica de rendimiento

**Revalidada:** 2026-12-14. Los reportes antiguos escritos a mano se retiraron; los resultados actuales provienen de Lighthouse sobre builds de producción.

## Hallazgos corregidos

### Imagen principal

El atributo anterior declaraba `100vw` en cada breakpoint. Se simplificó a `sizes="100vw"`, que conserva el mismo ancho solicitado. No se cuenta como mejora de rendimiento: la auditoría previa de imágenes adaptables ya aprobaba el recurso y el request observado de Next Image transfirió 19,875 bytes. El LCP observado fue el encabezado principal, no la imagen.

### Fuentes

Se retiró `preload: true` explícito de DM Sans y DM Serif Display. Next.js 16.3.4 ya usa `true` por defecto, por lo que la edición no promete una carga más rápida.

### Viewport

El objeto `viewport` se movió desde `metadata` a `export const viewport` en ambas apps, conforme a la API de Next. Las builds anteriores advertían que Next ignoraba el campo; las builds posteriores terminaron sin ese warning.

### SEO y code splitting

Los metadatos Open Graph, Twitter, canonical y robots se conservan como configuración SEO; no se atribuyen a Performance. El backoffice tiene `noindex` intencionalmente. Los `dynamic()` en incidencias e inventario sí son cambios de división de código, pero no se midieron aquí: el `/` auditado del backoffice muestra el acceso y no esas rutas protegidas.

## Resultados reproducibles

- [Muestras iniciales](./audit/before/summary.md): tabla y archivos por app/dispositivo.
- [Muestras posteriores](./audit/after/summary.md): tabla y archivos por app/dispositivo.
- Cada muestra incluye `.report.json`, `.report.html`, `-screenshot.jpg`, traza y log de DevTools.

Se usaron Lighthouse 12.8.2, Chrome Headless 145, Next.js 16.3.4 y Node 24.18.0. Lighthouse auditó `website` en `/` y `backoffice` en `/`, con perfil móvil y escritorio. Los servidores se compilaron y ejecutaron en modo producción en loopback.

Las mediciones son una sola ejecución por perfil en un equipo local. El índice de benchmark de Chrome varió de 438 a 538 antes y de 265 a 553 después; no se calcularon medianas. Los cambios de score y métricas se registran como observaciones, no como efectos atribuibles al código. Para afirmar una mejora se deben repetir las ejecuciones en la misma máquina estable y comparar medianas.

## Repetir la auditoría

En Linux/Codespaces, instala Lighthouse CLI y Chromium/Chrome. Desde la raíz:

```bash
./audit/capture-lighthouse.sh before
# aplicar cambios
./audit/capture-lighthouse.sh after
```

El script compila cada app, inicia `next start` en puertos temporales, espera a que responda, captura escritorio y móvil, extrae la captura de pantalla y genera `summary.md` y `summary.json`. `CHROME_PATH`, `LIGHTHOUSE_BIN` y `LIGHTHOUSE_CHROME_FLAGS` se pueden definir para seleccionar ejecutables y opciones.
