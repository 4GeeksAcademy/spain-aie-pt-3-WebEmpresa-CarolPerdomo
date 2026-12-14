# Docker & Docker Compose Guide

This document explains how to build, run, and deploy the WebEmpresa monorepo using Docker.

## Project Structure

```
/uis/
├── website/              # Next.js website (port 3000)
├── backoffice/           # Next.js backoffice admin (port 3001)
├── Dockerfile            # Multi-stage build for both Next.js apps
├── start.sh              # Startup script for both apps
└── .dockerignore         # Files to exclude from Docker build

/services/
├── api/                  # FastAPI application
├── auth/                 # Authentication module
├── Dockerfile            # Python 3.14 + Uvicorn
└── .dockerignore         # Files to exclude from Docker build

docker-compose.yml        # Orchestration for all services
DOCKER_ENV_GUIDE.md       # Environment variables configuration
```

## Quick Start (Local Development)

### Prerequisites
- Docker and Docker Compose installed
- Git repository cloned

### 1. Configure Environment
```bash
# Copy the template from DOCKER_ENV_GUIDE.md and create .env
cat > .env <<'EOF'
NODE_ENV=development
WEBSITE_API_URL=http://backend:8000
BACKOFFICE_API_URL=http://backend:8000
INTERFACES_PORT_WEBSITE=3000
INTERFACES_PORT_BACKOFFICE=3001
BACKEND_PORT=8000
SECRET_KEY=dev-secret-key-change-in-production
JWT_ALGORITHM=HS256
JWT_EXPIRATION_HOURS=24
ALLOWED_ORIGINS=http://localhost:3000,http://localhost:3001
DATABASE_URL=sqlite:///./test.db
EOF

# Verify .env is in .gitignore
grep "^.env" .gitignore
```

### 2. Start Services
```bash
# Build and start all services
docker-compose up --build

# Or run in background
docker-compose up -d --build
```

### 3. Access Applications
- **Website**: http://localhost:3000
- **Backoffice**: http://localhost:3001
- **API**: http://localhost:8000
- **API Docs**: http://localhost:8000/docs

### 4. View Logs
```bash
# All services
docker-compose logs -f

# Specific service
docker-compose logs -f interfaces
docker-compose logs -f backend
```

### 5. Stop Services
```bash
docker-compose down
```

## Development Workflow

### Hot Reload (Development Mode)
Both services are configured with hot reload for development:

**Next.js applications** (`website`, `backoffice`):
- Code changes trigger automatic reload
- Source files are mounted via volume
- Output in browser immediately

**FastAPI backend**:
- Uvicorn runs with `--reload` flag
- Python file changes are detected automatically
- API updates without container restart

### Code Changes
During development, source code changes trigger hot reload:

```bash
# Edit website code
edit uis/website/app/page.tsx  # Changes reflect immediately in browser

# Edit backend code
edit services/api/main.py  # API reloads automatically
```

## Service Details

### Interfaces Service (`/uis/Dockerfile`)

**Base Image**: Node 22 Alpine  
**Purpose**: Runs both Next.js applications  
**Ports**: 3000 (website), 3001 (backoffice)  
**Environment**: NODE_ENV (development/production)  
**Entry Point**: `/app/start.sh` (starts both apps sequentially)

**Build Strategy**:
1. **Dependencies stage**: Installs npm packages for both apps
2. **Final stage**: Multi-app setup with both Node installations

**Key Features**:
- Multi-stage build for optimized size
- Both apps run as independent processes
- Proper signal handling with dumb-init
- Health check on port 3000

### Backend Service (`/services/Dockerfile`)

**Base Image**: Python 3.14 Alpine  
**Purpose**: FastAPI + Uvicorn application  
**Port**: 8000  
**Package Manager**: uv  
**Entry Point**: `uvicorn api.main:app --reload`

**Key Features**:
- System dependencies for Python C extensions
- uv for fast dependency installation
- Reload mode for development
- Health check on `/health` endpoint

## Docker Compose Configuration

### Services

#### `interfaces`
- Builds from `uis/Dockerfile`
- Ports: 3000 (website), 3001 (backoffice)
- Mounts:
  - `./uis/website:/app/website` (source code)
  - `./uis/backoffice:/app/backoffice` (source code)
  - `/app/website/node_modules` (exclude from mount)
  - `/app/backoffice/node_modules` (exclude from mount)
- Health check: HTTP GET to port 3000
- Depends on: backend service

#### `backend`
- Builds from `services/Dockerfile`
- Port: 8000
- Mounts:
  - `./services:/app/services` (source code)
  - `./packages:/app/packages` (shared code)
- Health check: curl `/health` endpoint
- Environment: Python path, database URL, secrets

### Network

All services communicate via `webempresa-network` bridge:
- **Interfaces** can reach backend: `http://backend:8000`
- **Backend** can reach interfaces: `http://interfaces:3000` or `http://interfaces:3001`
- Containers use service names as hostnames (Docker DNS)

## Production Deployment

### On Your VPS

```bash
# 1. SSH to VPS
ssh user@your-vps.com

# 2. Clone repository
git clone <repo-url> /opt/webempresa
cd /opt/webempresa

# 3. Create production .env (DO NOT COMMIT TO GIT)
cat > .env <<EOF
NODE_ENV=production
SECRET_KEY=$(openssl rand -base64 32)
DATABASE_URL=postgresql://user:password@localhost/webempresa
WEBSITE_API_URL=https://api.yourdomain.com
BACKOFFICE_API_URL=https://api.yourdomain.com
ALLOWED_ORIGINS=https://yourdomain.com,https://backoffice.yourdomain.com
JWT_EXPIRATION_HOURS=24
EOF

# Set restrictive permissions
chmod 600 .env

# 4. Start services in background
docker-compose up -d --build

# 5. Verify services
docker-compose ps
docker-compose logs -f

# 6. Set up Nginx reverse proxy (optional but recommended)
# See DOCKER_ENV_GUIDE.md for Nginx configuration
```

### Production Best Practices

1. **Use strong SECRET_KEY**:
   ```bash
   openssl rand -base64 32
   ```

2. **Restrict CORS to production domain**:
   ```bash
   ALLOWED_ORIGINS=https://yourdomain.com,https://backoffice.yourdomain.com
   ```

3. **Use environment-specific database**:
   ```bash
   DATABASE_URL=postgresql://prod_user:secure_password@db.server:5432/webempresa_prod
   ```

4. **Set .env permissions**:
   ```bash
   chmod 600 .env  # Only owner can read
   ```

5. **Use Nginx reverse proxy** for SSL termination and load balancing

6. **Monitor logs**:
   ```bash
   docker-compose logs --follow
   journalctl -u docker -f  # System logs
   ```

## Troubleshooting

### Services won't start
```bash
# Check Docker Compose syntax
docker-compose config

# View detailed logs
docker-compose logs -f
```

### Port already in use
```bash
# Find process using port
lsof -i :3000
lsof -i :8000

# Change port in .env
INTERFACES_PORT_WEBSITE=3002  # Instead of 3000
```

### No backend connection from frontend
```bash
# Verify network
docker network ls
docker network inspect webempresa-network

# Test DNS from container
docker-compose exec interfaces nslookup backend
docker-compose exec backend nslookup interfaces
```

### Database connection fails
```bash
# Check DATABASE_URL in .env
docker-compose exec backend env | grep DATABASE_URL

# Verify database is accessible
docker-compose exec backend curl -v http://db-server:5432
```

### .env variables not loading
```bash
# Verify .env file exists in root directory
ls -la .env

# Check Docker Compose reads it
docker-compose config | grep -A 20 "environment:"

# .env file must be in same directory as docker-compose.yml
```

## Useful Commands

### Build services
```bash
docker-compose build
docker-compose build --no-cache  # Force full rebuild
```

### Start/stop services
```bash
docker-compose up                 # Start and show logs
docker-compose up -d              # Start in background
docker-compose down               # Stop and remove containers
docker-compose down -v            # Stop and remove volumes (data loss!)
```

### View logs
```bash
docker-compose logs              # All services
docker-compose logs -f           # Follow logs
docker-compose logs -f backend   # Specific service
docker-compose logs --tail=50    # Last 50 lines
```

### Execute commands in running containers
```bash
docker-compose exec interfaces npm run build
docker-compose exec backend python -m pytest
docker-compose exec backend python -c "from services.api.main import app; print('OK')"
```

### Database management
```bash
# Back up database
docker-compose exec backend sqlite3 test.db ".dump" > backup.sql

# Access database shell
docker-compose exec backend sqlite3 test.db

# See database size
docker-compose exec backend ls -lh test.db
```

### Prune unused Docker resources
```bash
docker system prune          # Remove unused images, containers, networks
docker volume prune          # Remove unused volumes
docker network prune         # Remove unused networks
```

## Security Checklist

- [ ] `.env` file is in `.gitignore`
- [ ] `.env` has permissions `600` on VPS
- [ ] `SECRET_KEY` is randomly generated and unique per environment
- [ ] No hardcoded API keys or passwords in Dockerfiles
- [ ] Database credentials are environment-specific
- [ ] CORS is restricted to actual domain(s)
- [ ] HTTPS/SSL is configured on VPS
- [ ] Logs are monitored for errors
- [ ] Regular backups of database

## References

- [Docker Documentation](https://docs.docker.com/)
- [Docker Compose Documentation](https://docs.docker.com/compose/)
- [Next.js Deployment](https://nextjs.org/docs/deployment)
- [FastAPI Deployment](https://fastapi.tiangolo.com/deployment/)
- [DOCKER_ENV_GUIDE.md](./DOCKER_ENV_GUIDE.md) - Environment variables reference
