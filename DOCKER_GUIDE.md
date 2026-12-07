# Docker Deployment Guide

## Quick Start: Local Development with Docker

### 1. Generate Configuration
```bash
bash setup-docker-env.sh
```

This creates `.env` from `.env.example` with safe defaults for development.

### 2. Build and Start
```bash
# Build images
docker compose build

# Start all services (API + Website + Backoffice)
docker compose up -d

# Verify services are running
docker compose ps
```

### 3. Access Services
- **Website**: http://localhost:3000
- **Backoffice**: http://localhost:3001  
- **API**: http://localhost:8000

### 4. View Logs
```bash
# All services
docker compose logs -f

# Specific service
docker compose logs -f api
docker compose logs -f uis
```

### 5. Stop Services
```bash
docker compose down
```

---

## Production Deployment (VPS)

See [DOCKER_VPS_EVIDENCE.md](./DOCKER_VPS_EVIDENCE.md) for complete VPS setup, verification procedures, and troubleshooting.

### Quick Reference
```bash
# On VPS after git clone:
bash setup-docker-env.sh
nano .env  # Set ENVIRONMENT=production, etc.
docker compose build --no-cache
docker compose up -d
docker compose ps
```

---

## Configuration (.env Variables)

| Variable | Default | Purpose |
|----------|---------|---------|
| `ENVIRONMENT` | development | App environment (development/production) |
| `DEBUG` | true | Enable debug logging |
| `API_PORT` | 8000 | API service port |
| `WEBSITE_PORT` | 3000 | Website service port |
| `BACKOFFICE_PORT` | 3001 | Backoffice service port |
| `NEXT_PUBLIC_API_URL` | http://api:8000 | API URL for frontend (Docker) |
| `API_URL` | http://api:8000 | Backend API URL |

---

## Architecture

### Services
- **nexova-api**: Python Flask/FastAPI service on 8000
- **nexova-uis**: Node.js Next.js apps (website 3000 + backoffice 3001)

### Network
- Internal bridge network `nexova` for service-to-service communication
- Services resolve by hostname: `api`, `uis`

### Volumes
- Bind mounts for development (hot reload)
- Named volumes for `node_modules` cache

---

## Common Tasks

### Rebuild Everything
```bash
docker compose down -v
docker compose build --no-cache
docker compose up -d
```

### Update Code
```bash
git pull origin main
docker compose build
docker compose restart
```

### View Real-Time Logs
```bash
docker compose logs -f --timestamps
```

### Execute Command in Container
```bash
# Run command in running container
docker compose exec uis npm run build
docker compose exec api python scripts/migrate.py

# Interactive shell
docker compose exec uis bash
docker compose exec api python
```

### Check Container Health
```bash
docker compose ps                    # Overall status
docker stats                         # Resource usage
docker compose exec api curl http://localhost:8000/health
docker compose exec uis curl http://localhost:3000
```

---

## Health Checks

Each service has built-in health checks:
- **API**: HTTP GET `/health` returns 200
- **Website**: HTTP GET `http://localhost:3000` returns 200
- **Backoffice**: HTTP GET `http://localhost:3001` returns 200

Docker automatically restarts unhealthy containers.

---

## Troubleshooting

### Services won't start
```bash
# Check logs for errors
docker compose logs

# Rebuild from scratch
docker compose down -v
docker compose build --no-cache
docker compose up -d
```

### Port already in use
```bash
# Change ports in .env
WEBSITE_PORT=3002
BACKOFFICE_PORT=3003

# Restart
docker compose restart
```

### Can't connect to API from frontend
```bash
# Verify network connectivity
docker compose exec uis curl http://api:8000/health

# Check DNS resolution
docker compose exec uis nslookup api
```

---

For production VPS deployment procedures, see [DOCKER_VPS_EVIDENCE.md](./DOCKER_VPS_EVIDENCE.md).
