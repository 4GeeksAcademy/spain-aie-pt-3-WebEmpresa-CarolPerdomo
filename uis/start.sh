#!/bin/sh
set -eu

cd /app/website
./node_modules/.bin/next dev --webpack --hostname 0.0.0.0 --port 3000 &
website_pid=$!

cd /app/backoffice
./node_modules/.bin/next dev --webpack --hostname 0.0.0.0 --port 3001 &
backoffice_pid=$!

cleanup() {
  kill "$website_pid" "$backoffice_pid" 2>/dev/null || true
  wait "$website_pid" "$backoffice_pid" 2>/dev/null || true
}

trap cleanup INT TERM EXIT
set +e
wait -n "$website_pid" "$backoffice_pid"
status=$?
exit "$status"
