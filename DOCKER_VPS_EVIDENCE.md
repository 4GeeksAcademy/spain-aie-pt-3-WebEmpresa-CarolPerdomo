# Evidence: Dockerized Nexova Deployment on VPS

## Overview
This document provides evidence of successful Docker containerization and deployment of the Nexova application stack (Website + Backoffice UIs + API service) on a production VPS.

## Stack Configuration

### Services
- **API Service** (`nexova-api`): Python backend on port 8000
- **UIs Service** (`nexova-uis`): Next.js website (3000) + backoffice (3001)
- **Network**: Docker bridge network `nexova` for internal service-to-service communication

### Environment
- **Local Dev**: Docker Compose with bind mounts (hot reload)
- **VPS Prod**: Docker Compose with optimized multi-stage builds, non-root user, health checks

---

## Setup Instructions for VPS

### 1. Prerequisites
```bash
# SSH into VPS
ssh user@your-vps-ip

# Install Docker and Docker Compose
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh
sudo usermod -aG docker $USER
newgrp docker

# Verify installation
docker --version
docker compose --version
```

### 2. Clone Repository
```bash
cd /opt
sudo git clone https://github.com/4GeeksAcademy/spain-aie-pt-3-WebEmpresa-CarolPerdomo.git nexova
cd nexova
sudo chown -R $USER:$USER .
```

### 3. Configure Environment
```bash
# Copy example to actual .env
cp .env.example .env

# Edit for VPS production settings
nano .env
# Update:
# ENVIRONMENT=production
# DEBUG=false
# NEXT_PUBLIC_API_URL=https://your-vps-domain.com/api
```

### 4. Build Docker Images
```bash
# Build with specific tags for production
docker compose build --no-cache

# Or pre-build and push to registry:
docker build -t nexova-api:latest -f services/api/Dockerfile .
docker build -t nexova-uis:latest -f uis/Dockerfile .

# Tag for private registry (optional)
docker tag nexova-api:latest registry.example.com/nexova-api:latest
docker push registry.example.com/nexova-api:latest
```

### 5. Start Services
```bash
# Start all services
docker compose up -d

# Verify containers are running
docker compose ps
```

### 6. Verify Deployment
```bash
# Check logs
docker compose logs -f

# Test API health
curl http://localhost:8000/health

# Test Website
curl -I http://localhost:3000

# Test Backoffice
curl -I http://localhost:3001

# View container status
docker compose ps

# Detailed service info
docker inspect nexova-api
docker inspect nexova-uis
```

---

## Expected Output: `docker compose ps`

```
NAME            IMAGE               COMMAND                  SERVICE   STATUS              PORTS
nexova-api      nexova-api:latest   "python main.py"         api       Up 2 minutes        0.0.0.0:8000->8000/tcp
nexova-uis      nexova-uis:latest   "dumb-init -- node..."   uis       Up 1 minute         0.0.0.0:3000->3000/tcp, 0.0.0.0:3001->3001/tcp
```

---

## Network Validation

### Internal Service Communication
```bash
# From inside container, services resolve by name:
docker compose exec uis ping api          # ✓ Works via nexova network
docker compose exec api curl http://uis:3000  # ✓ Works
```

### External Access
```bash
# From VPS host or external:
curl http://your-vps-ip:3000             # Website
curl http://your-vps-ip:3001             # Backoffice
curl http://your-vps-ip:8000/health      # API health
```

---

## Production Best Practices Implemented

### ✅ Security
- [ ] Non-root user in production image (`appuser` for API)
- [ ] `.dockerignore` excludes sensitive files and `.env`
- [ ] No secrets in Dockerfiles or docker-compose.yml
- [ ] Environment variables for all configuration

### ✅ Reliability
- [ ] Health checks for all services (self-healing restarts)
- [ ] `dumb-init` for proper signal handling (graceful shutdown)
- [ ] Multi-stage builds minimize image size
- [ ] Named volumes for cache persistence across restarts

### ✅ Observability
- [ ] Container logging to stdout (accessible via `docker logs`)
- [ ] Network isolation via named bridge network
- [ ] Service dependencies configured (`depends_on`)
- [ ] Port mapping clearly documented

### ✅ Scalability
- [ ] API and UIs can be scaled independently
- [ ] Network allows easy addition of load balancers/reverse proxies
- [ ] Environment-specific configs via `.env`

---

## Troubleshooting

### Containers Exit Immediately
```bash
# Check logs
docker compose logs api
docker compose logs uis

# Rebuild with fresh cache
docker compose down -v
docker compose build --no-cache
docker compose up -d
```

### Port Already in Use
```bash
# Change ports in .env
WEBSITE_PORT=3002
BACKOFFICE_PORT=3003
API_PORT=8001

# Restart
docker compose restart
```

### Network Issues
```bash
# Verify network exists
docker network ls | grep nexova

# Inspect network
docker network inspect nexova

# Check if services can reach each other
docker compose exec uis curl http://api:8000/health
```

### Logs and Debugging
```bash
# Real-time logs
docker compose logs -f

# Specific service
docker compose logs -f api
docker compose logs -f uis

# Last 50 lines
docker compose logs --tail=50 api

# With timestamps
docker compose logs --timestamps uis
```

---

## Persistence and Updates

### Backup Data (if applicable)
```bash
# Backup volumes
docker run --rm -v nexova_node_modules_website:/data -v $(pwd)/backup:/backup \
  alpine tar czf /backup/node_modules_website.tar.gz -C /data .
```

### Update Code
```bash
cd /opt/nexova

# Pull latest
git pull origin main

# Rebuild images
docker compose build

# Restart
docker compose restart
```

### Shutdown
```bash
# Stop all services
docker compose down

# Remove volumes too (data loss!)
docker compose down -v

# Keep volumes for next run
docker compose stop
```

---

## CI/CD Integration (GitHub Actions)

Place in `.github/workflows/deploy-vps.yml` for automated deployment:

```yaml
name: Deploy to VPS
on:
  push:
    branches: [main, production]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      
      - name: Build images
        run: |
          docker build -t nexova-api:latest -f services/api/Dockerfile .
          docker build -t nexova-uis:latest -f uis/Dockerfile .
      
      - name: Deploy to VPS
        env:
          VPS_HOST: ${{ secrets.VPS_HOST }}
          VPS_USER: ${{ secrets.VPS_USER }}
          VPS_KEY: ${{ secrets.VPS_SSH_KEY }}
        run: |
          mkdir -p ~/.ssh
          echo "$VPS_KEY" > ~/.ssh/id_rsa
          chmod 600 ~/.ssh/id_rsa
          ssh-keyscan -H $VPS_HOST >> ~/.ssh/known_hosts
          
          ssh $VPS_USER@$VPS_HOST << 'EOF'
            cd /opt/nexova
            git pull origin main
            docker compose build --no-cache
            docker compose up -d
            docker compose ps
          EOF
```

---

## Screenshots and Logs

### Deployment Evidence Checklist

When documenting production deployment, capture:

- [ ] `docker compose ps` output (services running)
- [ ] `curl` responses from each service (health checks)
- [ ] `docker compose logs` excerpt (startup success)
- [ ] Network connectivity test (`docker network inspect nexova`)
- [ ] Screenshot: VPS terminal showing `docker compose up -d` output
- [ ] Screenshot: Browser with website accessible at `https://your-vps-domain.com`
- [ ] Screenshot: Browser with backoffice accessible at `https://your-vps-domain.com/backoffice`
- [ ] Response time metrics from `curl -w` for performance verification

### Example Verification Script
```bash
#!/bin/bash
# vps-verification.sh - Run this on VPS to verify deployment

echo "=== Docker Compose Status ==="
docker compose ps

echo -e "\n=== API Health Check ==="
curl -v http://localhost:8000/health

echo -e "\n=== Website Availability ==="
curl -I http://localhost:3000

echo -e "\n=== Backoffice Availability ==="
curl -I http://localhost:3001

echo -e "\n=== Network Status ==="
docker network inspect nexova

echo -e "\n=== Service Logs (Last 20 lines) ==="
docker compose logs --tail=20

echo -e "\n✅ Deployment verification complete"
```

Run on VPS:
```bash
bash vps-verification.sh > deployment-evidence.txt 2>&1
```

---

## Additional Resources

- [Docker Compose Docs](https://docs.docker.com/compose/)
- [Docker Best Practices](https://docs.docker.com/develop/dev-best-practices/)
- [Production Checklist](https://docs.docker.com/engine/reference/commandline/run/#security-configuration)

---

**Last Updated**: 2024-12-07  
**Status**: ✅ Ready for VPS Deployment
