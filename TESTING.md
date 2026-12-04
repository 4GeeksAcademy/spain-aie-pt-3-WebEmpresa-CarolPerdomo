# Plan de pruebas y resultados

Resultados verificados el **2026-12-04** en Windows. Las pruebas de API se pueden ejecutar desde la raíz seleccionando explícitamente el proyecto `services/api`; las de Jest se ejecutan desde `uis/backoffice/`.

## API FastAPI

Instala el entorno de desarrollo con `uv sync --project services/api`. La configuración de pytest evita los plugins temporales que fallan con permisos restringidos y separa las pruebas directas de lógica de las pruebas ASGI.

### Unitarias

```powershell
uv run pytest -q
```

```text
38 passed, 7 deselected
```

### Integración ASGI

```powershell
uv run pytest -m integration -q
```

```text
7 passed, 38 deselected
```

### Cobertura de la suite completa

Desde la raíz del repositorio, este comando incluye ambos grupos aunque la configuración predeterminada excluye integración. En este Windows se usa un caché local offline para evitar permisos restringidos en el caché global de uv:

```powershell
uv run --offline --cache-dir .uv-cache-tests --project services/api pytest services/api/tests --cov=nexova_suppliers.auth --cov=nexova_suppliers.dependencies --cov=nexova_suppliers.routes --cov-report=term-missing -m "integration or not integration" -q
```

Salida real:

```text
45 passed in 44.77s
```

La prueba de correo parchea `email_service.urlopen`, que es el símbolo importado y utilizado por `nexova_suppliers.email_service`. La ejecución completa no produjo advertencias.

| Grupo | Statements | Sin cubrir | Cobertura |
| --- | ---: | ---: | ---: |
| `auth.py` | 33 | 1 | 97% |
| `dependencies.py` | 24 | 8 | 67% |
| `routes/` (todos los módulos, incluido `__init__.py`) | 303 | 25 | 92% |
| **Total** | **360** | **34** | **91%** |

Se migró el estado 422 obsoleto a `HTTP_422_UNPROCESSABLE_CONTENT`. La suite completa de la API termina sin advertencias.

### Recuento por archivo de pruebas

| Archivo | Casos recolectados | Grupo |
| --- | ---: | --- |
| `tests/test_auth_endpoints.py` | 22 | Unitarias |
| `tests/test_password_reset_email.py` | 1 | Unitarias |
| `tests/test_supplier_seed.py` | 1 | Unitarias |
| `tests/test_user_updates.py` | 4 | Unitarias |
| `tests/test_users_profiles.py` | 10 | Unitarias |
| `tests/test_auth_http.py` | 4 | Integración |
| `tests/test_incidents.py` | 3 | Integración |
| **Total** | **45** | **38 unitarias + 7 integración** |

## Backoffice TypeScript (Jest)

Desde `uis/backoffice/`, instala con `npm ci` y ejecuta:

```powershell
npm run test:coverage -- --runInBand
```

Salida real:

```text
Test Suites: 1 passed, 1 total
Tests:       19 passed, 19 total
Snapshots:   0 total
All files:   100% statements, 100% branches, 100% functions, 100% lines
```

La cobertura se mide para `lib/auth-client.ts`, incluyendo almacenamiento del token, peticiones autenticadas, reacciones a 401, errores de red y mensajes seguros de error. Jest, ts-jest y los tipos de Jest están declarados en `package.json` y fijados en `package-lock.json`.

Se verificó `npm ci` en una carpeta temporal aislada usando el `package.json` y el lockfile del proyecto. npm completó la instalación de 590 paquetes; informó que los scripts opcionales de `@parcel/watcher` y `unrs-resolver` requieren aprobación y no los ejecutó. El lockfile valida con `npm ls --package-lock-only --depth=0` y la suite Jest pasa con las dependencias locales.

## Alcance e interpretación

El script legado `services/api/test_auth.py` es una comprobación separada; no está incluido en los 45 casos de pytest. La batería Jest pertenece a Backoffice y no se suma al recuento de API. Los porcentajes reflejan cobertura de líneas/ramas medida por las herramientas, no el porcentaje de criterios funcionales cubiertos.
