# Informe de rendimiento web

**Fecha de medición:** 2026-12-14

**Aplicaciones:** Nexova Website y Backoffice

**Herramienta:** Lighthouse 12.8.2 sobre builds de producción de Next.js 16.3.4

## Resultado medido

| App | Perfil | Performance antes → después | LCP antes → después | TBT antes → después | CLS antes → después |
| --- | --- | ---: | ---: | ---: | ---: |
| Website | Escritorio | 89 → 88 | 0.94 → 1.42 s | 228 → 211 ms | 0.000 → 0.000 |
| Website | Móvil | 63 → 64 | 2.99 → 3.54 s | 1,480 → 1,631 ms | 0.000 → 0.000 |
| Backoffice, acceso `/` | Escritorio | 95 → 95 | 0.94 → 1.02 s | 152 → 159 ms | 0.000 → 0.000 |
| Backoffice, acceso `/` | Móvil | 45 → 64 | 4.58 → 3.58 s | 2,284 → 1,562 ms | 0.000 → 0.000 |

Son resultados reales de una ejecución por perfil, no una comparación controlada. El índice de benchmark de Chrome varió de 438 a 538 antes y de 265 a 553 después. Esa variación impide atribuir las diferencias al código; en Website, por ejemplo, el score cambia apenas un punto mientras LCP empeora. No se afirma una mejora neta de Performance.

## Cambios realizados

- `viewport` ahora se exporta usando la API soportada por Next.js. Las builds posteriores ya no muestran la advertencia de metadata obsoleta.
- Se quitó `preload: true` redundante: ya es el valor predeterminado de `next/font`.
- `sizes` se simplificó a `100vw`, que equivale al valor anterior en todos sus breakpoints. Lighthouse ya aprobaba la imagen adaptable y reportó un request optimizado de 19,875 bytes; no se presenta como reducción.
- Las etiquetas SEO se mantienen con su propósito SEO. No se cuentan como optimización de Performance.
- Se conserva el code splitting con `dynamic()` en incidencias e inventario. Esta ejecución midió la ruta `/` del backoffice, que muestra el acceso; por eso no cuantifica esas rutas protegidas.

## Evidencia

- [Resultados iniciales y enlaces a reportes](./audit/before/summary.md)
- [Resultados posteriores y enlaces a reportes](./audit/after/summary.md)
- Los directorios contienen JSON, HTML, capturas JPEG, trazas de Chrome y logs de DevTools para escritorio y móvil.
- El procedimiento repetible está en [`audit/capture-lighthouse.sh`](./audit/capture-lighthouse.sh); compila y ejecuta ambas apps en producción antes de medir.

Para sostener una afirmación de mejora, ejecutar varias muestras por perfil en el mismo host estable y comparar medianas. No usar estos scores locales como datos de campo de usuarios (CrUX).
