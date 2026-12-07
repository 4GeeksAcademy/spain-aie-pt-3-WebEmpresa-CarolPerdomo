#!/bin/bash
# setup-docker-env.sh
# Generates .env file from .env.example or with defaults
# Safe for CI/CD and VPS automated deployments

set -e

ENV_FILE=".env"
ENV_EXAMPLE=".env.example"

if [ -f "$ENV_FILE" ]; then
    echo "✓ $ENV_FILE already exists, skipping..."
    exit 0
fi

echo "📝 Setting up Docker environment..."

# Try to use .env.example if it exists
if [ -f "$ENV_EXAMPLE" ]; then
    echo "   Copying $ENV_EXAMPLE → $ENV_FILE"
    cp "$ENV_EXAMPLE" "$ENV_FILE"
else
    # Fallback: generate .env with safe defaults
    echo "   Generating $ENV_FILE with safe defaults..."
    cat > "$ENV_FILE" << 'EOF'
# Auto-generated .env - Edit for your environment
ENVIRONMENT=development
DEBUG=true
API_PORT=8000
WEBSITE_PORT=3000
BACKOFFICE_PORT=3001
NEXT_PUBLIC_API_URL=http://api:8000
API_URL=http://api:8000
EOF
fi

echo "✓ Created $ENV_FILE"
echo ""
echo "⚠️  Review and customize for your environment:"
echo "   ${EDITOR:-nano} $ENV_FILE"
echo ""
echo "Then start services:"
echo "   docker compose up -d"

