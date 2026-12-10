# 🐳 Docker Setup - WebEmpresa Monorepo

## ✅ What's Included

- **`/uis/Dockerfile`** - Multi-app Next.js container (website + backoffice)
- **`/services/Dockerfile`** - Python/FastAPI backend container
- **`docker-compose.yml`** - Orchestration for both services
- **`/uis/start.sh`** - Startup script for both Next.js apps
- **`/uis/.dockerignore`** - Files to exclude from build
- **`/services/.dockerignore`** - Files to exclude from build

## 🚀 Quick Start

### 1. Create `.env` file (at project root)
```bash
cat > .env <<'EOF'
NODE_ENV=development
WEBSITE_API_URL=http://backend:8000
BACKOFFICE_API_URL=http://backend:8000
SECRET_KEY=dev-secret-key-change-in-production
JWT_ALGORITHM=HS256
JWT_EXPIRATION_HOURS=24
ALLOWED_ORIGINS=http://localhost:3000,http://localhost:3001
DATABASE_URL=sqlite:///./test.db
EOF
```

### 2. Start all services
```bash
docker-compose up --build
```

### 3. Access applications
- 🌐 **Website**: http://localhost:3000
- 🏢 **Backoffice**: http://localhost:3001
- 🔗 **API**: http://localhost:8000
- 📚 **API Docs**: http://localhost:8000/docs

## 📋 Service Details

### Interfaces Service (`website` + `backoffice`)
- **Base Image**: Node 22 Alpine
- **Ports**: 3000 (website), 3001 (backoffice)
- **Command**: `npm run dev` (hot reload enabled)
- **Mounts**: 
  - Source code for live reload
  - Excludes `node_modules` and `.next`

### Backend Service (FastAPI)
- **Base Image**: Python 3.14 Alpine
- **Port**: 8000
- **Command**: `uvicorn api.main:app --reload`
- **Mounts**:
  - Source code for auto-reload
  - Excludes Python cache

## 🔄 Development Workflow

**All services use hot reload:**
1. Edit code in your favorite editor
2. Changes trigger automatic reload
3. Refresh browser to see updates (or Next.js refreshes automatically)

```bash
# View logs
docker-compose logs -f

# View specific service
docker-compose logs -f backend
docker-compose logs -f interfaces

# Stop services
docker-compose down

# Stop and remove all data
docker-compose down -v
```

## 🌐 Service Communication

Inside Docker Compose, services communicate using service names as hostnames:
- Frontend → Backend: `http://backend:8000`
- Backend → Frontend: `http://interfaces:3000` or `http://interfaces:3001`

The network is called `webempresa-network` (bridge mode).

## 🔐 Security Notes

- ⚠️ **Never commit `.env` to Git** (it's in `.gitignore`)
- Each environment needs its own `.env` file
- For production: use strong SECRET_KEY (`openssl rand -base64 32`)
- For production: restrict CORS to actual domain(s)
- For production: use environment-specific database credentials

## 🚢 Production Deployment

On your VPS:
```bash
# 1. Clone repo
git clone <repo-url> /opt/webempresa
cd /opt/webempresa

# 2. Create production .env (DO NOT COMMIT TO GIT)
cat > .env <<'EOF'
NODE_ENV=production
SECRET_KEY=$(openssl rand -base64 32)
DATABASE_URL=postgresql://user:password@db-host:5432/webempresa
WEBSITE_API_URL=https://api.yourdomain.com
BACKOFFICE_API_URL=https://api.yourdomain.com
ALLOWED_ORIGINS=https://yourdomain.com,https://backoffice.yourdomain.com
JWT_EXPIRATION_HOURS=24
EOF

# 3. Set proper permissions
chmod 600 .env

# 4. Start services
docker-compose up -d --build

# 5. Verify
docker-compose ps
docker-compose logs -f
```

## 📖 Full Documentation

- **[DOCKER_GUIDE.md](./DOCKER_GUIDE.md)** - Complete Docker guide with troubleshooting
- **[DOCKER_ENV_GUIDE.md](./DOCKER_ENV_GUIDE.md)** - Environment variables reference
- **[docker-compose.yml](./docker-compose.yml)** - Full configuration

## 🛠️ Common Commands

```bash
# Build images
docker-compose build
docker-compose build --no-cache  # Force rebuild

# Start/stop services
docker-compose up              # Start and show logs
docker-compose up -d           # Start in background
docker-compose down            # Stop services
docker-compose down -v         # Stop and remove volumes

# View logs
docker-compose logs -f         # Follow all services
docker-compose logs -f backend # Follow backend only

# Execute commands
docker-compose exec interfaces npm run build
docker-compose exec backend python -m pytest

# Check health
docker-compose ps              # View service status
docker network inspect webempresa-network  # Inspect network
```

## ⚠️ Troubleshooting

### Services won't start
```bash
docker-compose logs -f
docker-compose config  # Validate syntax
```

### Port already in use
```bash
# Change port in .env
INTERFACES_PORT_WEBSITE=3002
BACKEND_PORT=8001
```

### No backend connection
```bash
# Test network connectivity
docker-compose exec interfaces nslookup backend
```

### .env not loading
```bash
# Ensure .env is in same directory as docker-compose.yml
ls -la .env
docker-compose config | grep SECRET_KEY
```

## 🎯 Next Steps

1. ✅ Create `.env` with your values
2. ✅ Run `docker-compose up --build`
3. ✅ Verify services at http://localhost:3000
4. ✅ Check logs: `docker-compose logs -f`
5. ✅ Start developing!

---

**Need help?** See [DOCKER_GUIDE.md](./DOCKER_GUIDE.md) for complete documentation.
