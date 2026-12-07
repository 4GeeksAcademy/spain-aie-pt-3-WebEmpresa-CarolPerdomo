#!/bin/bash
# setup-docker-env.sh
# Generates .env file from .env.example if it doesn't exist
# Safe for CI/CD and VPS automated deployments

set -e

ENV_FILE=".env"
ENV_EXAMPLE=".env.example"

if [ -f "$ENV_FILE" ]; then
    echo "✓ $ENV_FILE already exists, skipping..."
    exit 0
fi

if [ ! -f "$ENV_EXAMPLE" ]; then
    echo "✗ Error: $ENV_EXAMPLE not found"
    exit 1
fi

echo "📝 Generating $ENV_FILE from $ENV_EXAMPLE..."
cp "$ENV_EXAMPLE" "$ENV_FILE"

echo "✓ Created $ENV_FILE"
echo ""
echo "⚠️  Review and customize for your environment:"
echo "   nano $ENV_FILE"
echo ""
echo "   Then start services:"
echo "   docker compose up -d"
