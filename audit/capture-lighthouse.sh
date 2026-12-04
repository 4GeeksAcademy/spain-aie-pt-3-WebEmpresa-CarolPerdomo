#!/bin/bash

# Script para ejecutar Lighthouse con Puppeteer en Codespaces
# Requisito: npm install -g puppeteer lighthouse

export CHROME_PATH=$(which google-chrome || which google-chrome-stable || which chromium || which chromium-browser)

if [ -z "$CHROME_PATH" ]; then
  echo "❌ Chrome/Chromium no encontrado. Intentando instalación..."
  sudo -A apt-get install -y google-chrome-stable 2>&1 | tail -5 || exit 1
fi

cd "$(dirname "$0")/.."

echo "🔍 Ejecutando auditorías Lighthouse..."

for url in "http://localhost:3000" "http://localhost:3001"; do
  for form_factor in "desktop" "mobile"; do
    app_name=$([ "$url" = "http://localhost:3000" ] && echo "website" || echo "backoffice")
    output_file="./audit/before/${app_name}-${form_factor}.json"
    
    echo "  ► ${app_name} (${form_factor})..."
    
    lighthouse "$url" \
      --form-factor="$form_factor" \
      --output=json \
      --output-path="$output_file" \
      --chrome-flags="--no-sandbox --disable-gpu --disable-dev-shm-usage" \
      2>&1 | grep -E "✓|completed|error" || true
  done
done

echo "✅ Auditorías completadas"
