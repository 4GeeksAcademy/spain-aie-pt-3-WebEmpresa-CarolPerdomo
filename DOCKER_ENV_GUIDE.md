# Docker Environment Configuration Guide

## Overview
This guide explains all environment variables used by the Docker Compose configuration for local development and production deployment.

## Local Development Setup

### Step 1: Create `.env` file
Copy the following template and create a `.env` file in the **root** of the project:

```bash
# Node environment
NODE_ENV=development

# API URLs for Next.js applications
WEBSITE_API_URL=http://backend:8000
BACKOFFICE_API_URL=http://backend:8000

# Backend service ports (map to host)
INTERFACES_PORT_WEBSITE=3000
INTERFACES_PORT_BACKOFFICE=3001
BACKEND_PORT=8000

# Python/FastAPI Configuration
PYTHONUNBUFFERED=1
PYTHONDONTWRITEBYTECODE=1
API_HOST=0.0.0.0
API_PORT=8000

# Database (configure based on your setup)
DATABASE_URL=sqlite:///./test.db

# Security & Authentication
# IMPORTANT: Generate a strong random key for production
SECRET_KEY=your-secret-key-here-change-in-production

# JWT Configuration
JWT_ALGORITHM=HS256
JWT_EXPIRATION_HOURS=24

# CORS - Allowed origins for API
ALLOWED_ORIGINS=http://localhost:3000,http://localhost:3001

# Email Configuration (if needed)
# SMTP_HOST=smtp.gmail.com
# SMTP_PORT=587
# SMTP_USER=your-email@gmail.com
# SMTP_PASSWORD=your-app-password

# Third-party APIs (if needed)
# STRIPE_API_KEY=sk_test_...
# GOOGLE_OAUTH_CLIENT_ID=...
# GOOGLE_OAUTH_CLIENT_SECRET=...
```

### Step 2: Verify `.gitignore`
Make sure `.env` is in `.gitignore`:

```bash
grep -q "^.env$" .gitignore && echo ".env is correctly ignored" || echo "WARNING: .env not in .gitignore"
```

### Step 3: Run Docker Compose
```bash
docker-compose up --build
```

The services will be available at:
- **Website**: http://localhost:3000
- **Backoffice**: http://localhost:3001
- **Backend API**: http://localhost:8000
- **API Docs**: http://localhost:8000/docs

## Production Deployment Variables

For production on your VPS, set these environment variables **in the VPS environment**, NOT in Git:

### Critical Security Variables
```bash
SECRET_KEY=<generate-strong-random-key>
JWT_ALGORITHM=HS256
JWT_EXPIRATION_HOURS=24
```

### Database Configuration
```bash
DATABASE_URL=postgresql://user:password@db-host:5432/webempresa
# or for MySQL:
# DATABASE_URL=mysql+pymysql://user:password@db-host:3306/webempresa
```

### API Configuration
```bash
NODE_ENV=production
API_HOST=0.0.0.0
API_PORT=8000

# Restrict CORS to actual domain in production
ALLOWED_ORIGINS=https://yourdomain.com,https://backoffice.yourdomain.com
```

### Next.js Frontend URLs
```bash
WEBSITE_API_URL=https://api.yourdomain.com
BACKOFFICE_API_URL=https://api.yourdomain.com
```

### Port Mapping (for reverse proxy)
```bash
INTERFACES_PORT_WEBSITE=3000
INTERFACES_PORT_BACKOFFICE=3001
BACKEND_PORT=8000
```

### Optional: Email & External Services
```bash
SMTP_HOST=smtp.sendgrid.net
SMTP_PORT=587
SMTP_USER=apikey
SMTP_PASSWORD=<your-sendgrid-api-key>

# If using cloud storage
AWS_ACCESS_KEY_ID=<key>
AWS_SECRET_ACCESS_KEY=<secret>
AWS_S3_BUCKET=your-bucket
```

## Running on VPS

### On Your VPS Host:
```bash
# 1. Clone repository
git clone <repository-url> /opt/webempresa
cd /opt/webempresa

# 2. Create .env with production values (never commit this!)
cat > .env <<EOF
NODE_ENV=production
SECRET_KEY=$(openssl rand -base64 32)
DATABASE_URL=postgresql://user:password@localhost:5432/webempresa
WEBSITE_API_URL=https://api.yourdomain.com
BACKOFFICE_API_URL=https://api.yourdomain.com
ALLOWED_ORIGINS=https://yourdomain.com,https://backoffice.yourdomain.com
JWT_EXPIRATION_HOURS=24
EOF

# 3. Set proper permissions (never world-readable!)
chmod 600 .env

# 4. Start services with Docker Compose
docker-compose up -d

# 5. Verify services are running
docker-compose ps
docker-compose logs -f
```

### Reverse Proxy Configuration (Nginx)
```nginx
upstream website {
    server interfaces:3000;
}

upstream backoffice {
    server interfaces:3001;
}

upstream backend {
    server backend:8000;
}

server {
    listen 80;
    server_name yourdomain.com *.yourdomain.com;

    # Redirect HTTP to HTTPS
    return 301 https://$host$request_uri;
}

server {
    listen 443 ssl http2;
    server_name yourdomain.com www.yourdomain.com;

    ssl_certificate /etc/letsencrypt/live/yourdomain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/yourdomain.com/privkey.pem;

    location / {
        proxy_pass http://website;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}

server {
    listen 443 ssl http2;
    server_name backoffice.yourdomain.com;

    ssl_certificate /etc/letsencrypt/live/yourdomain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/yourdomain.com/privkey.pem;

    location / {
        proxy_pass http://backoffice;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}

server {
    listen 443 ssl http2;
    server_name api.yourdomain.com;

    ssl_certificate /etc/letsencrypt/live/yourdomain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/yourdomain.com/privkey.pem;

    location / {
        proxy_pass http://backend;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

## Important Security Notes

⚠️ **NEVER commit the `.env` file to Git!**
- The `.env` file contains secrets and credentials.
- Ensure `.env` is in `.gitignore`.
- Each environment (local dev, staging, production) has its own `.env` file.

✅ **On VPS:**
1. Set file permissions: `chmod 600 .env`
2. Use strong, randomly generated SECRET_KEY
3. Use environment-specific database credentials
4. Never use same credentials across environments
5. Rotate secrets periodically

## Verification Commands

### Check if services are running
```bash
docker-compose ps
```

### View logs
```bash
docker-compose logs -f interfaces
docker-compose logs -f backend
```

### Test API health
```bash
curl http://localhost:8000/health
curl http://localhost:3000
```

### Stop services
```bash
docker-compose down
```

### Remove all data and start fresh
```bash
docker-compose down -v
docker-compose up --build
```
