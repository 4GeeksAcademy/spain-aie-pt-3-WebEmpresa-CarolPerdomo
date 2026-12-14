#!/usr/bin/env bash
set -Eeuo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
STAGE="${1:-}"

if [[ "$STAGE" != "before" && "$STAGE" != "after" ]]; then
  echo "Usage: $0 before|after" >&2
  exit 2
fi

OUT_DIR="$ROOT_DIR/audit/$STAGE"
LIGHTHOUSE_BIN="${LIGHTHOUSE_BIN:-lighthouse}"
CHROME_PATH="${CHROME_PATH:-$(command -v google-chrome || command -v google-chrome-stable || command -v chromium || command -v chromium-browser || true)}"
CHROME_FLAGS="${LIGHTHOUSE_CHROME_FLAGS:---headless --no-sandbox --disable-gpu --disable-dev-shm-usage}"

for executable in npm node curl "$LIGHTHOUSE_BIN"; do
  if ! command -v "$executable" >/dev/null 2>&1; then
    echo "Required executable not found: $executable" >&2
    exit 1
  fi
done

if [[ -z "$CHROME_PATH" || ! -x "$CHROME_PATH" ]]; then
  echo "Chrome/Chromium not found. Set CHROME_PATH to its executable." >&2
  exit 1
fi

mkdir -p "$OUT_DIR"
SERVER_PID=""

stop_server() {
  if [[ -n "$SERVER_PID" ]]; then
    kill "$SERVER_PID" 2>/dev/null || true
    wait "$SERVER_PID" 2>/dev/null || true
    SERVER_PID=""
  fi
}
trap stop_server EXIT INT TERM

wait_for_http() {
  local url="$1"
  for _ in {1..60}; do
    if curl --fail --silent --show-error "$url" >/dev/null 2>&1; then
      return 0
    fi
    sleep 1
  done
  echo "Production server did not become ready: $url" >&2
  return 1
}

extract_screenshot() {
  local report_json="$1"
  local screenshot_path="$2"
  node - "$report_json" "$screenshot_path" <<'NODE'
const fs = require('node:fs');
const [reportPath, screenshotPath] = process.argv.slice(2);
const report = JSON.parse(fs.readFileSync(reportPath, 'utf8'));
const dataUrl = report.audits['final-screenshot']?.details?.data;
const match = /^data:image\/(jpeg|png);base64,([\s\S]+)$/.exec(dataUrl || '');
if (!match) throw new Error(`Lighthouse final screenshot missing: ${reportPath}`);
const extension = match[1] === 'jpeg' ? '.jpg' : '.png';
const output = screenshotPath.replace(/\.(?:jpg|png)$/i, extension);
fs.writeFileSync(output, Buffer.from(match[2], 'base64'));
NODE
}

run_audit() {
  local app_name="$1"
  local url="$2"
  local form_factor="$3"
  local report_base="$OUT_DIR/$app_name-$form_factor"
  local report_json="$report_base.report.json"
  local screenshot="$OUT_DIR/$app_name-$form_factor-screenshot.jpg"
  local preset_args=()

  if [[ "$form_factor" == "desktop" ]]; then
    preset_args+=(--preset=desktop)
  else
    preset_args+=(--form-factor=mobile)
  fi

  CHROME_PATH="$CHROME_PATH" "$LIGHTHOUSE_BIN" "$url" \
    "${preset_args[@]}" \
    --only-categories=performance,accessibility,best-practices,seo \
    --output=json,html \
    --output-path="$report_base" \
    --save-assets \
    --chrome-flags="$CHROME_FLAGS" \
    --quiet

  extract_screenshot "$report_json" "$screenshot"
}

build_start_audit() {
  local app_name="$1"
  local app_dir="$ROOT_DIR/uis/$app_name"
  local port="$2"
  local url="http://127.0.0.1:$port/"

  echo "[$STAGE] Building production app: $app_name"
  npm --prefix "$app_dir" run build 2>&1 | tee "$OUT_DIR/$app_name-build.log"

  echo "[$STAGE] Starting production app: $app_name on $port"
  (
    cd "$app_dir"
    PORT="$port" node node_modules/next/dist/bin/next start --hostname 127.0.0.1 --port "$port"
  ) >"$OUT_DIR/$app_name-server.log" 2>&1 &
  SERVER_PID="$!"
  wait_for_http "$url"

  for form_factor in desktop mobile; do
    echo "[$STAGE] Lighthouse $app_name $form_factor"
    run_audit "$app_name" "$url" "$form_factor"
  done

  stop_server
}

build_start_audit website 4310
build_start_audit backoffice 4311

node "$ROOT_DIR/audit/summarize-lighthouse.mjs" "$OUT_DIR" "$STAGE"

echo "[$STAGE] Lighthouse reports, traces, and screenshots saved in $OUT_DIR"
