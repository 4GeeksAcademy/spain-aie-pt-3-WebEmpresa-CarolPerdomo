# 🐳 Docker Quick Reference - WebEmpresa Monorepo

## ✅ Estado: Verificado - Listo para Desarrollo y Producción

---

## 🚀 Inicio Rápido (5 minutos)

### Desarrollo Local
```bash
# 1. Clona el repo (si no lo tienes)
git clone https://github.com/4GeeksAcademy/spain-aie-pt-3-WebEmpresa-CarolPerdomo.git
cd spain-aie-pt-3-WebEmpresa-CarolPerdomo

# 2. Crear archivo .env (NO versionado)
cp .env.example .env

# 3. Levanta todo
docker compose up

# 4. Accede
# - Website: http://localhost:3000
# - Backoffice: http://localhost:3001
# - API Docs: http://localhost:8000/docs
```

### Producción (VPS)
```bash
# En el VPS:
ssh root@tu-vps-ip
git clone <repo>
cd <repo>
nano .env  # Configura con valores REALES
docker compose up -d
docker ps  # Verifica
```

---

## 📁 Estructura Docker

```
proyecto/
├── docker-compose.yml          # Orquestación (servicios, puertos, red)
├── .env.example                # Plantilla (referencia, NO versionado)
├── .env                        # Secretos (en .gitignore, NO en git)
│
├── uis/
│   ├── Dockerfile              # Node.js Alpine - Next.js apps
│   ├── start.sh                # Script para iniciar website + backoffice
│   ├── .dockerignore           # Excluye node_modules, .next, .env
│   ├── website/                # Next.js app puerto 3000
│   └── backoffice/             # Next.js app puerto 3001
│
└── services/
    ├── Dockerfile              # Python Alpine - FastAPI
    └── .dockerignore           # Excluye __pycache__, .pyc, .env
```

---

## 🔧 Comandos Esenciales

### Desarrollo
```bash
# Levantar (attached, ver logs)
docker compose up

# Levantar (background)
docker compose up -d

# Ver logs en tiempo real
docker compose logs -f interfaces
docker compose logs -f backend

# Bajar servicios
docker compose down

# Reconstruir imágenes
docker compose build

# Ejecutar comando en contenedor
docker compose exec interfaces sh
docker compose exec backend python -c "import api; print(api)"
```

### Debugging
```bash
# Ver estado de servicios
docker ps

# Ver detalles del contenedor
docker inspect webempresa-interfaces

# Acceder al shell del contenedor
docker exec -it webempresa-interfaces /bin/sh

# Ver logs completos
docker compose logs

# Limpiar todo
docker compose down -v  # Elimina volúmenes también
```

---

## 🌐 Puertos

| Servicio | Puerto | URL | Propósito |
|----------|--------|-----|-----------|
| website | 3000 | http://localhost:3000 | App pública |
| backoffice | 3001 | http://localhost:3001 | Panel administrativo |
| backend | 8000 | http://localhost:8000 | FastAPI + Docs |

---

## 🔒 Secretos y Configuración

### .env (NO versionado)
```bash
# El archivo .env es local en cada máquina
# No se version en git (está en .gitignore)
# Debe contener VALORES REALES en producción

SECRET_KEY=tu-clave-secreta-real-aqui-produccion
DATABASE_URL=postgresql://user:password@db-host/database
JWT_EXPIRATION_HOURS=24
NODE_ENV=production
```

### Variables Disponibles
Todas estas variables pueden configurarse en `.env`:
- `INTERFACES_PORT_WEBSITE` (default: 3000)
- `INTERFACES_PORT_BACKOFFICE` (default: 3001)
- `BACKEND_PORT` (default: 8000)
- `NODE_ENV` (default: development)
- `DATABASE_URL` (default: sqlite:///./test.db)
- `SECRET_KEY` (default: dev-secret-key-change-in-production)
- `JWT_ALGORITHM` (default: HS256)
- `JWT_EXPIRATION_HOURS` (default: 24)
- `WEBSITE_API_URL` (default: http://backend:8000)
- `BACKOFFICE_API_URL` (default: http://backend:8000)
- `ALLOWED_ORIGINS` (default: http://localhost:3000,http://localhost:3001)

---

## 🔗 Comunicación Entre Servicios

```
interfaces → backend

Dentro del contenedor (interno):
  Usar: http://backend:8000  ✅ CORRECTO
  NO usar: http://localhost:8000  ❌ INCORRECTO
  NO usar: http://172.17.0.2:8000  ❌ INCORRECTO

Red: webempresa-network (privada)
```

---

## ✅ Verificación de Salud

### Local
```bash
# Website responde
curl http://localhost:3000

# Backoffice responde
curl http://localhost:3001

# API responde
curl http://localhost:8000
curl http://localhost:8000/docs  # Swagger docs

# Contenedores saludables
docker ps  # Todos en estado "healthy" o "running"
```

### Producción (VPS)
```bash
# En el VPS, igual que local pero con tu dominio
curl http://tu-vps-ip:3000
curl http://tu-vps-ip:3001
curl http://tu-vps-ip:8000

# O si tienes reverse proxy:
curl https://tu-dominio.com
```

---

## 🔄 Cambios en Código (Hot Reload)

**Lo bueno:** No necesitas reconstruir la imagen para ver cambios.

```bash
# 1. Editó archivo en tu portátil
#    Por ejemplo: uis/website/pages/index.js

# 2. Guarda el archivo (Ctrl+S)

# 3. El contenedor detecta el cambio (bind mount)

# 4. Next.js recarga automáticamente
#    Abre http://localhost:3000 y verá el cambio
```

**¿Por qué funciona?**
- Volúmenes bind mount: `./uis/website:/app/website:cached`
- Node.js en modo `dev`: `npm run dev`
- Python en modo `--reload`: `uvicorn ... --reload`

---

## 🐛 Troubleshooting

### "Port already in use"
```bash
# El puerto 3000, 3001 u 8000 está ocupado

# Opción 1: Cambiar puerto en .env
INTERFACES_PORT_WEBSITE=3002

# Opción 2: Matar proceso ocupando puerto
# (macOS/Linux)
lsof -ti:3000 | xargs kill -9
```

### "Cannot GET /"
- Asegúrate de que `docker compose up` está corriendo
- Verifica logs: `docker compose logs`
- Espera ~30s a que levante

### "Connection refused: http://backend:8000"
- Verifica que ambos servicios están en la misma red
- Verifica health check: `docker ps` (debe mostrar "healthy")
- Ver logs: `docker compose logs backend`

### "node_modules/: Directory not empty"
```bash
# Si el bind mount de node_modules causa conflictos
docker compose down -v
docker compose build --no-cache
docker compose up
```

---

## 📦 Estructura de Archivos Versionados vs No Versionados

| Archivo/Carpeta | ¿En Git? | ¿En Docker? | Notas |
|-----------------|----------|-----------|-------|
| `docker-compose.yml` | ✅ Sí | ✅ Sí | Configuración (sin secrets) |
| `uis/Dockerfile` | ✅ Sí | ✅ Sí | Receta para imagen Node |
| `services/Dockerfile` | ✅ Sí | ✅ Sí | Receta para imagen Python |
| `uis/.dockerignore` | ✅ Sí | - | Lista de exclusiones |
| `services/.dockerignore` | ✅ Sí | - | Lista de exclusiones |
| `.env.example` | ✅ Sí | ❌ No | Referencia (placeholder) |
| `.env` | ❌ No | ✅ Sí | SECRETOS (local, no git) |
| `node_modules/` | ❌ No | ❌ No | Excluido del mount |
| `.next/` | ❌ No | ❌ No | Excluido del mount |
| `__pycache__/` | ❌ No | ❌ No | Excluido del mount |

---

## 🎯 Checklist: ¿Está todo correcto?

- [ ] Archivo `.env` existe (local, no versionado)
- [ ] `docker compose up` levanta sin errores
- [ ] Website responde: http://localhost:3000
- [ ] Backoffice responde: http://localhost:3001
- [ ] API responde: http://localhost:8000
- [ ] Cambios en código se ven sin reconstruir (hot reload)
- [ ] `docker ps` muestra 2 contenedores saludables
- [ ] No hay secretos en `docker-compose.yml`
- [ ] `.env` NO está en git: `git ls-files | grep "^\.env$"` (vacío)

---

## 🚀 Deploy a Producción

1. **En tu VPS:**
   ```bash
   cd /ruta/del/proyecto
   docker compose down  # Si hay algo previo
   git pull origin main  # Última versión
   nano .env  # Configura con valores REALES
   docker compose build  # Reconstruir con .env actual
   docker compose up -d
   ```

2. **Verifica:**
   ```bash
   docker ps
   curl http://localhost:3000
   curl http://localhost:8000
   ```

3. **Monitorea:**
   ```bash
   docker compose logs -f
   docker stats  # CPU, memoria
   ```

---

## 📞 Soporte

- **Ver logs:** `docker compose logs -f [service]`
- **Reconstruir:** `docker compose build --no-cache`
- **Limpiar:** `docker system prune -a`
- **Documentación:** https://docs.docker.com/compose/

