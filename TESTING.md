# Plan de pruebas y resultados

Resultados verificados el **2026-12-04** en Windows y Linux (GitHub Codespaces). La configuración raíz de pytest descubre `services/api/tests`, agrega la API y el paquete compartido al `pythonpath`, evita cachés temporales con permisos restringidos y excluye las pruebas ASGI en la ejecución unitaria predeterminada.

**Prerequisito en Codespaces:** `uv` se instala en `/home/codespace/.local/bin`. Si no está disponible en la sesión, ejecuta:
```bash
export PATH="/home/codespace/.local/bin:$PATH"
```

## API FastAPI

Desde la raíz, instala las dependencias de desarrollo de la API y ejecuta la suite unitaria:

```powershell
uv sync --cache-dir .uv-cache-tests --project services/api
uv run --cache-dir .uv-cache-tests --project services/api pytest -q
```

Salida verificada:

```text
38 passed, 7 deselected in 23.38s
```

Las pruebas ASGI se ejecutan por separado:

```powershell
uv run --cache-dir .uv-cache-tests --project services/api pytest -m integration -q
```

```text
7 passed, 38 deselected in 9.77s
```

Para ejecutar ambas suites con cobertura desde la raíz:

```powershell
uv run --cache-dir .uv-cache-tests --project services/api pytest services/api/tests --cov=nexova_suppliers.auth --cov=nexova_suppliers.dependencies --cov=nexova_suppliers.routes --cov-report=term-missing -m "integration or not integration" -q
```

Salida verificada:

```text
45 passed in 32.86s
```

No se produjeron advertencias. Cobertura:

| Grupo | Statements | Sin cubrir | Cobertura |
| --- | ---: | ---: | ---: |
| `auth.py` | 33 | 1 | 97% |
| `dependencies.py` | 24 | 8 | 67% |
| `routes/` (incluye `__init__.py`) | 303 | 25 | 92% |
| **Total** | **360** | **34** | **91%** |

### Casos recolectados por archivo

| Archivo | Casos | Grupo |
| --- | ---: | --- |
| `services/api/tests/test_auth_endpoints.py` | 22 | Unitaria |
| `services/api/tests/test_password_reset_email.py` | 1 | Unitaria |
| `services/api/tests/test_supplier_seed.py` | 1 | Unitaria |
| `services/api/tests/test_user_updates.py` | 4 | Unitaria |
| `services/api/tests/test_users_profiles.py` | 10 | Unitaria |
| `services/api/tests/test_auth_http.py` | 4 | Integración |
| `services/api/tests/test_incidents.py` | 3 | Integración |
| **Total** | **45** | **38 unitarias + 7 integración** |

El caso asistido por IA cubre el control de acceso horizontal: una cuenta autenticada no puede leer, actualizar ni eliminar los datos de otra cuenta. Se prueba en `test_users_profiles.py`.

La prueba de Resend sustituye tanto `email_service.urlopen` como `urllib.request.urlopen`, para cubrir la llamada de red con ambos estilos de importación usados por el servicio y evitar solicitudes reales.

## Backoffice TypeScript (Jest)

Desde `uis/backoffice/`:

```powershell
npm run test:coverage -- --runInBand
```

Salida verificada:

```text
Test Suites: 1 passed, 1 total
Tests:       19 passed, 19 total
Snapshots:   0 total
All files:   100% statements, 100% branches, 100% functions, 100% lines
```

La cobertura corresponde a `lib/auth-client.ts`: almacenamiento y eliminación de tokens, solicitudes autenticadas, respuestas 401, errores de red y mensajes seguros de error.

## Alcance

El script legado `services/api/test_auth.py` no forma parte de los 45 casos de pytest. La batería Jest es independiente y no se suma al recuento de API. Los porcentajes son cobertura medida por las herramientas; no representan el porcentaje de requisitos funcionales cubiertos.
