#!/bin/bash
# verify-vps-deployment.sh
#
# Run this script on VPS after: docker compose up -d
# Captures evidence of successful deployment for PR documentation
#
# Usage:
#   bash verify-vps-deployment.sh > deployment-verification.txt 2>&1
#   cat deployment-verification.txt
#

set -e

TIMESTAMP=$(date '+%Y-%m-%d %H:%M:%S')
VPS_IP=$(hostname -I | awk '{print $1}')
VPS_HOSTNAME=$(hostname)

echo "========================================"
echo "Nexova Docker Deployment Verification"
echo "========================================"
echo "VPS Hostname: $VPS_HOSTNAME"
echo "VPS IP: $VPS_IP"
echo "Timestamp: $TIMESTAMP"
echo ""

# 1. Docker and Compose versions
echo "--- Docker Versions ---"
docker --version
docker compose --version
echo ""

# 2. Container Status
echo "--- Docker Compose Status (ps) ---"
docker compose ps
echo ""

# 3. API Health Check
echo "--- API Health Check (http://localhost:8000/health) ---"
API_HEALTH=$(curl -s -w "\nHTTP_STATUS:%{http_code}\n" http://localhost:8000/health || echo "FAILED")
echo "$API_HEALTH"
echo ""

# 4. Website Availability
echo "--- Website Check (http://localhost:3000) ---"
WEBSITE_STATUS=$(curl -s -I http://localhost:3000 | head -1)
echo "$WEBSITE_STATUS"
echo ""

# 5. Backoffice Availability
echo "--- Backoffice Check (http://localhost:3001) ---"
BACKOFFICE_STATUS=$(curl -s -I http://localhost:3001 | head -1)
echo "$BACKOFFICE_STATUS"
echo ""

# 6. Network Status
echo "--- Docker Network (nexova) ---"
docker network inspect nexova | grep -A 10 "Containers"
echo ""

# 7. Service Logs (Last 20 lines)
echo "--- Service Startup Logs (Last 20 lines) ---"
docker compose logs --tail=20
echo ""

# 8. Container Resource Usage
echo "--- Container Resource Usage ---"
docker stats --no-stream
echo ""

# 9. Environment Configuration
echo "--- Loaded Environment (.env) ---"
if [ -f .env ]; then
    grep -v "^#" .env | grep -v "^$" || echo "No .env found"
else
    echo "⚠️  .env file not found"
fi
echo ""

# 10. Volume Status
echo "--- Docker Volumes ---"
docker volume ls | grep nexova
echo ""

# 11. Image Status
echo "--- Docker Images ---"
docker images | grep nexova
echo ""

# Success Summary
echo "========================================"
echo "✅ Verification Complete"
echo "========================================"
echo ""
echo "Access Services:"
echo "  Website:    http://$VPS_IP:3000"
echo "  Backoffice: http://$VPS_IP:3001"
echo "  API:        http://$VPS_IP:8000"
echo ""
echo "Save this output for PR documentation:"
echo "  cp deployment-verification.txt ../../DEPLOYMENT_EVIDENCE.md"
