# Docker Deployment - Setup Instructions & Evidence

## Status: ✅ Ready for VPS Deployment

All Docker configuration files have been created to enable containerized deployment on VPS.

---

## 🚀 Quick Start (Local or VPS)

### 1. Generate `.env` Configuration
```bash
bash setup-docker-env.sh
```

This creates `.env` from `.env.example` with safe defaults.

**Note**: `.env` is in `.gitignore` (never committed) for security. Each environment (local/VPS) generates its own.

### 2. Build Docker Images
```bash
docker compose build
```

Builds:
- `nexova-api:latest` - Python API service (port 8000)
- `nexova-uis:latest` - Next.js apps (ports 3000/3001)

### 3. Start Services
```bash
docker compose up -d
```

### 4. Verify Deployment
```bash
# Check status
docker compose ps

# View logs
docker compose logs -f

# Test services
curl http://localhost:8000/health        # API
curl -I http://localhost:3000            # Website
curl -I http://localhost:3001            # Backoffice
```

---

## 📋 Files Created

| File | Purpose |
|------|---------|
| `docker-compose.yml` | Orchestrates API + UIs services |
| `.dockerignore` | Excludes unnecessary files from build |
| `setup-docker-env.sh` | Generates `.env` from `.env.example` |
| `services/api/Dockerfile` | Builds Python API service |
| `uis/Dockerfile` | Builds Node.js UIs service (website + backoffice) |
| `uis/start-services.js` | Entry point to start both Next.js apps |
| `DOCKER_GUIDE.md` | Full Docker development guide |
| `DOCKER_VPS_EVIDENCE.md` | Complete VPS setup & troubleshooting |
| `verify-vps-deployment.sh` | Verification script for VPS (captures evidence) |

---

## 🔧 Configuration: `.env` Variables

After running `setup-docker-env.sh`, edit `.env`:

**Development (Default)**
```bash
ENVIRONMENT=development
DEBUG=true
NEXT_PUBLIC_API_URL=http://api:8000
```

**Production (VPS)**
```bash
ENVIRONMENT=production
DEBUG=false
NEXT_PUBLIC_API_URL=https://your-vps-domain.com/api
```

All variables have safe defaults; customize as needed.

---

## 🔐 Security

✅ **Implemented**:
- `.env` NOT committed (in `.gitignore`)
- No secrets in Dockerfiles
- `.dockerignore` excludes config files
- Non-root user in production image
- Health checks with auto-restart
- Multi-stage builds minimize attack surface

---

## 📊 VPS Deployment Evidence

### Capture Verification on VPS
```bash
# After: git clone && cd nexova && bash setup-docker-env.sh && docker compose up -d

bash verify-vps-deployment.sh > deployment-verification.txt

# Output includes:
# - docker compose ps (running containers)
# - Service health checks (curl responses)
# - Logs (startup success)
# - Network status
# - Container stats
```

**Example Output Sections:**
```
--- Docker Compose Status (ps) ---
NAME            IMAGE               COMMAND                  SERVICE   STATUS              PORTS
nexova-api      nexova-api:latest   "python main.py"         api       Up 2 minutes        0.0.0.0:8000->8000/tcp
nexova-uis      nexova-uis:latest   "dumb-init -- node..."   uis       Up 1 minute         0.0.0.0:3000->3000/tcp, 0.0.0.0:3001->3001/tcp

--- API Health Check ---
{"status":"healthy"}
HTTP_STATUS:200

--- Website Check ---
HTTP/1.1 200 OK

--- Backoffice Check ---
HTTP/1.1 200 OK
```

### Add to Pull Request

Include in PR description:

```markdown
## 🐳 Docker Deployment Evidence

✅ Verified on VPS `xxx.xxx.xxx.xxx`

**Services Running:**
```
docker compose ps
NAME            IMAGE               COMMAND                  SERVICE   STATUS
nexova-api      nexova-api:latest   python main.py           api       Up 2m
nexova-uis      nexova-uis:latest   dumb-init -- node...     uis       Up 1m
```

**Accessibility:**
- Website: http://your-vps-ip:3000 ✅
- Backoffice: http://your-vps-ip:3001 ✅
- API: http://your-vps-ip:8000/health ✅

**Deployment Commands:**
```bash
bash setup-docker-env.sh
docker compose build
docker compose up -d
docker compose ps
```
```

---

## 🛠️ Troubleshooting

### Services won't start
```bash
docker compose logs        # Check error messages
docker compose down -v     # Clean up
docker compose build --no-cache
docker compose up -d
```

### Port conflicts
```bash
# Edit .env
WEBSITE_PORT=3002
BACKOFFICE_PORT=3003
docker compose restart
```

### Can't reach API from frontend
```bash
# Test network connectivity
docker compose exec uis curl http://api:8000/health

# View network
docker network inspect nexova
```

See [DOCKER_VPS_EVIDENCE.md](./DOCKER_VPS_EVIDENCE.md) for complete troubleshooting.

---

## 📖 Full Documentation

- **Development Guide**: [DOCKER_GUIDE.md](./DOCKER_GUIDE.md)
- **VPS Setup & Troubleshooting**: [DOCKER_VPS_EVIDENCE.md](./DOCKER_VPS_EVIDENCE.md)
- **This File**: Setup instructions & evidence format

---

## ✅ Deployment Checklist

Before committing to VPS:
- [ ] `setup-docker-env.sh` works (generates `.env`)
- [ ] `docker compose build` succeeds
- [ ] `docker compose up -d` starts services
- [ ] `docker compose ps` shows all healthy
- [ ] `curl` tests pass for all ports
- [ ] Logs show no errors (`docker compose logs`)
- [ ] Run `verify-vps-deployment.sh` and save output
- [ ] Add verification output to PR description

---

## 🚀 Next: CI/CD Automation

For automated VPS deployments, see [DOCKER_VPS_EVIDENCE.md](./DOCKER_VPS_EVIDENCE.md) GitHub Actions example.

---

**Status**: Ready for immediate deployment  
**Last Updated**: 2024-12-07
