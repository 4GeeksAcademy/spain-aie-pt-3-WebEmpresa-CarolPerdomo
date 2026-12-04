# Testing

## FastAPI

From the repository root, install the project and development dependencies once, then run the unit suite:

```bash
uv sync
uv run pytest
```

The root pytest configuration discovers `services/api/tests`, adds the API and shared Python packages to the import path, and excludes the separately marked ASGI checks from the unit run. To run those routed-request checks separately:

```bash
uv run pytest -m integration
```

The endpoint unit modules, `services/api/tests/test_auth_endpoints.py` and `services/api/tests/test_users_profiles.py`, call route functions and helpers directly. They cover successful inputs, boundary cases, and failures without asserting HTTP serialization or framework internals. User/profile coverage can be checked from the root with:

```bash
uv run python services/api/run_coverage.py services/api/tests/test_users_profiles.py --cov=nexova_suppliers.routes.users --cov=nexova_suppliers.routes.profiles --cov-report=term-missing --cov-fail-under=60
```

Authentication logic coverage can be checked from the root with:

```bash
uv run python services/api/run_coverage.py services/api/tests/test_auth_endpoints.py --cov=nexova_suppliers.auth --cov=nexova_suppliers.dependencies --cov=nexova_suppliers.routes.auth --cov-report=term-missing --cov-fail-under=70
```

`services/api/run_coverage.py` preloads the compiled `bcrypt` extension before pytest-cov starts. This workaround is needed by the installed bcrypt wheel on the current CPython 3.15 Windows environment. It only affects coverage runs; the standard test command remains `uv run pytest`.

The AI-assisted edge case in this suite is horizontal access control: an authenticated user must be rejected when trying to read, update, or delete another user's account/profile, while the owner can access their own resource. This is covered in `services/api/tests/test_users_profiles.py`.

ASGI behavior checks in `services/api/tests/test_auth_http.py` and `services/api/tests/test_incidents.py` are marked `integration`; they are not included in the unit run by default.

## Backoffice utilities (Jest)

From `uis/backoffice/`, install that app's dependencies and run its tests independently:

```bash
npm install
npm run test:coverage -- --runInBand
```

Tests live in `uis/backoffice/__tests__/`. The current suite tests token read/write/removal and authenticated fetch behavior, including storage errors, unauthorized responses, and network failures. It measures coverage for the Backoffice auth utility.
# Plan de pruebas y resultados

Resultados verificados el **2026-12-02** en Windows. Las pruebas de API se ejecutan desde `services/api/` y las de Jest desde `uis/backoffice/`.

## API FastAPI

Instala el entorno de desarrollo desde `services/api/` con `uv sync`. La configuración de pytest evita los plugins temporales que fallan con permisos restringidos y separa las pruebas directas de lógica de las pruebas ASGI.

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

Desde `services/api/`, este comando incluye ambos grupos, aunque la configuración predeterminada excluye integración:

```powershell
uv run pytest --cov=nexova_suppliers.auth --cov=nexova_suppliers.dependencies --cov=nexova_suppliers.routes --cov-report=term-missing -m "integration or not integration" -q
```

Recuento y cobertura reales:

```text
45 passed, 1 warning
```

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
