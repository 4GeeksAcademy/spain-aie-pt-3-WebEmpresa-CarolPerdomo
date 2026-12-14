# Docker Command Reference

## 📋 Quick Commands

### Start Services
```bash
# Build and start all services (foreground, see logs)
docker-compose up --build

# Start in background
docker-compose up -d --build

# Start without rebuild
docker-compose up

# Using automated setup script
./docker-setup.sh
```

### Stop Services
```bash
# Stop all services (keep volumes)
docker-compose down

# Stop and remove all data
docker-compose down -v

# Stop specific service
docker-compose stop interfaces
docker-compose stop backend
```

### View Logs
```bash
# All services (follow mode)
docker-compose logs -f

# Specific service
docker-compose logs -f interfaces
docker-compose logs -f backend

# Last 50 lines
docker-compose logs --tail=50

# Specific service with timestamp
docker-compose logs -f -t backend
```

### Check Status
```bash
# View running services and status
docker-compose ps

# Check health status
docker-compose ps --format "table {{.Service}}\t{{.Status}}"

# Inspect network
docker network inspect webempresa-network

# Check service connectivity
docker-compose exec interfaces nslookup backend
docker-compose exec backend curl http://interfaces:3000
```

## 🔧 Development Commands

### Build Images
```bash
# Build from Dockerfiles
docker-compose build

# Force full rebuild (no cache)
docker-compose build --no-cache

# Build specific service
docker-compose build interfaces
docker-compose build backend
```

### Execute Commands in Containers
```bash
# Run npm command in interfaces
docker-compose exec interfaces npm run build
docker-compose exec interfaces npm install package-name

# Run Python command in backend
docker-compose exec backend python -c "print('hello')"
docker-compose exec backend python -m pytest

# Open shell in container
docker-compose exec interfaces sh
docker-compose exec backend sh

# Run with environment variable
docker-compose exec -e DEBUG=1 backend python script.py
```

### Database Management
```bash
# SQLite database
docker-compose exec backend sqlite3 test.db ".tables"
docker-compose exec backend sqlite3 test.db ".schema"

# Back up database
docker-compose exec backend sqlite3 test.db ".dump" > backup.sql

# View database size
docker-compose exec backend ls -lh test.db
```

## 🧹 Cleanup Commands

### Remove Everything
```bash
# Stop and remove containers, networks, volumes
docker-compose down -v

# Remove images too
docker-compose down -v --rmi all
```

### Prune Docker System
```bash
# Remove unused images, containers, networks
docker system prune

# Also remove volumes
docker system prune -a --volumes

# Remove only unused networks
docker network prune

# Remove only unused volumes
docker volume prune
```

## 🔍 Debugging Commands

### Inspect Services
```bash
# Full configuration
docker-compose config

# Validate syntax (no errors = valid)
docker-compose config > /dev/null && echo "Valid" || echo "Invalid"

# View resolved environment variables
docker-compose exec backend env | grep DATABASE

# Check mounted volumes
docker-compose exec interfaces mount | grep app

# View process list in container
docker-compose exec interfaces ps aux
docker-compose exec backend ps aux
```

### Test Connectivity
```bash
# Test frontend → backend
docker-compose exec interfaces curl http://backend:8000

# Test API endpoint
docker-compose exec interfaces curl http://backend:8000/

# Test API with headers
docker-compose exec backend curl -H "Content-Type: application/json" http://interfaces:3000

# Check open ports
docker-compose exec backend ss -tulpn
docker-compose exec interfaces ss -tulpn
```

### Check Health
```bash
# View health status
docker-compose ps

# Manual health check
docker-compose exec interfaces wget --spider http://localhost:3000
docker-compose exec backend curl -f http://localhost:8000/ || echo "Unhealthy"
```

## 📊 Monitoring

### View Real-time Stats
```bash
# Docker resource usage (requires docker to be running separately)
docker stats
```

### Check Disk Usage
```bash
# Docker system disk usage
docker system df

# Specific container size
docker ps -s
```

## 🔄 Troubleshooting

### Common Issues

**Port already in use:**
```bash
# Find process using port
lsof -i :3000
lsof -i :8000

# Kill process (replace PID)
kill -9 PID

# Or change port in .env
INTERFACES_PORT_WEBSITE=3002
BACKEND_PORT=8001
```

**Services won't start:**
```bash
# Check logs
docker-compose logs

# Validate config
docker-compose config

# Check Docker daemon
docker ps
```

**No network connectivity:**
```bash
# Test DNS
docker-compose exec interfaces nslookup backend
docker-compose exec backend nslookup interfaces

# Test network
docker network inspect webempresa-network

# Check firewall
# (depends on your OS)
```

**Volume permission issues:**
```bash
# Check volume mounts
docker-compose exec interfaces mount

# Change volume driver
# Edit docker-compose.yml volumes section

# Reset volumes
docker-compose down -v
docker-compose up --build
```

## 🚀 Useful One-liners

```bash
# Start, build, and show logs
docker-compose up --build && docker-compose logs -f

# Stop all and clean up
docker-compose down -v && docker system prune -a

# Restart specific service
docker-compose restart backend

# View all container environment variables
docker-compose exec backend env | sort

# Count Docker images
docker images | wc -l

# Show image sizes
docker images --format "table {{.Repository}}\t{{.Size}}"
```

## 📌 Important Notes

- **Hot Reload**: Both services support hot reload. Code changes trigger automatic reload.
- **Network**: Services communicate using service names (e.g., `http://backend:8000`), not `localhost`.
- **.env**: Must be in root directory same as `docker-compose.yml`. Not in Git.
- **Volumes**: Anonymous volumes (`/app/website/node_modules`) prevent overwriting container packages.
- **Health Checks**: Configured for both services. `docker-compose ps` shows status.

---

For more details, see:
- [README_DOCKER.md](./README_DOCKER.md) - Quick start
- [DOCKER_GUIDE.md](./DOCKER_GUIDE.md) - Complete guide
- [DOCKER_ENV_GUIDE.md](./DOCKER_ENV_GUIDE.md) - Environment setup
