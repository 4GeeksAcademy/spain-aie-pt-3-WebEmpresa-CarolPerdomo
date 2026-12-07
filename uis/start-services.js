#!/usr/bin/env node

/**
 * Start both Next.js apps (website on 3000, backoffice on 3001)
 * This script ensures both services run in production mode.
 */

const { spawn } = require('child_process');
const path = require('path');

const apps = [
  {
    name: 'website',
    port: 3000,
    dir: path.join(__dirname, 'website'),
  },
  {
    name: 'backoffice',
    port: 3001,
    dir: path.join(__dirname, 'backoffice'),
  },
];

console.log('[nexova-uis] Starting services...\n');

apps.forEach((app) => {
  const env = { ...process.env, PORT: app.port };

  const proc = spawn('node_modules/.bin/next', ['start'], {
    cwd: app.dir,
    env,
    stdio: 'inherit',
  });

  proc.on('error', (err) => {
    console.error(`[${app.name}] Failed to start:`, err);
    process.exit(1);
  });

  proc.on('exit', (code) => {
    console.error(`[${app.name}] Process exited with code ${code}`);
    process.exit(code);
  });

  console.log(`[${app.name}] Started on port ${app.port}`);
});

// Handle termination gracefully
process.on('SIGTERM', () => {
  console.log('\n[nexova-uis] Received SIGTERM, shutting down gracefully...');
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('\n[nexova-uis] Received SIGINT, shutting down gracefully...');
  process.exit(0);
});
