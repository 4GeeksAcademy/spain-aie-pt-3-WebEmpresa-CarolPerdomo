#!/bin/bash
set -e

echo "🐳 WebEmpresa Docker Setup"
echo "=========================="
echo ""

# Check if .env exists
if [ -f ".env" ]; then
    echo "✅ .env file found"
else
    echo "⚠️  .env file not found"
    echo "📝 Creating .env file..."
    
    cat > .env <<'EOF'
# Node environment
NODE_ENV=development

# API URLs for Next.js applications
WEBSITE_API_URL=http://backend:8000
BACKOFFICE_API_URL=http://backend:8000

# Docker Port Mapping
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
SECRET_KEY=dev-secret-key-change-in-production

# JWT Configuration
JWT_ALGORITHM=HS256
JWT_EXPIRATION_HOURS=24

# CORS - Allowed origins for API
ALLOWED_ORIGINS=http://localhost:3000,http://localhost:3001
EOF
    
    echo "✅ .env file created with default values"
    echo "📌 Remember to update SECRET_KEY for production"
fi

echo ""
echo "✅ Prerequisites Check:"
echo "   - Checking Docker..."
if command -v docker &> /dev/null; then
    echo "   ✅ Docker is installed"
else
    echo "   ❌ Docker is not installed"
    exit 1
fi

if command -v docker-compose &> /dev/null; then
    echo "   ✅ Docker Compose is installed"
else
    echo "   ❌ Docker Compose is not installed"
    exit 1
fi

echo ""
echo "🏗️  Building Docker images..."
docker-compose build --no-cache

echo ""
echo "✅ Build complete!"
echo ""
echo "🚀 Starting services..."
echo ""
echo "Services will be available at:"
echo "   🌐 Website:  http://localhost:3000"
echo "   🏢 Backoffice: http://localhost:3001"
echo "   🔗 API: http://localhost:8000"
echo "   📚 API Docs: http://localhost:8000/docs"
echo ""
echo "Press Ctrl+C to stop services"
echo ""

docker-compose up
