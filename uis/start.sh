#!/bin/sh
set -e

echo "Starting Next.js applications in development mode..."

# Start website on port 3000 in background
echo "Starting website on port 3000..."
cd /app/website
PORT=3000 npm run dev &
WEBSITE_PID=$!

# Start backoffice on port 3001 in background
echo "Starting backoffice on port 3001..."
cd /app/backoffice
PORT=3001 npm run dev &
BACKOFFICE_PID=$!

echo "Both applications started:"
echo "  - Website: http://localhost:3000"
echo "  - Backoffice: http://localhost:3001"
echo ""
echo "Press Ctrl+C to stop all services"

# Wait for both processes
wait $WEBSITE_PID $BACKOFFICE_PID
