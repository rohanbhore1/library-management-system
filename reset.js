#!/usr/bin/env node

/**
 * reset.js — Wipe the database and start fresh
 *
 * Useful when checkout data gets messy in development,
 * or when you want to demo the app with a clean slate.
 * All 200 books are reloaded automatically.
 */

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const ROOT = __dirname;
const BACKEND_DIR = path.join(ROOT, 'backend');

const green = (s) => `\x1b[32m${s}\x1b[0m`;
const bold = (s) => `\x1b[1m${s}\x1b[0m`;

function run(cmd, cwd = ROOT) {
  execSync(cmd, { cwd, stdio: 'inherit' });
}

function removeIfExists(filePath) {
  if (fs.existsSync(filePath)) {
    fs.unlinkSync(filePath);
    console.log(`  Removed ${path.relative(ROOT, filePath)}`);
  }
}

async function reset() {
  console.log(bold('\n🔄 Resetting Library Management System...\n'));

  // Stop any running processes first so we're not deleting a live database
  console.log('Stopping any running processes...');
  try {
    require('./stop.js');
    // Give stop.js a moment to finish
    await new Promise((r) => setTimeout(r, 4_000));
  } catch {
    // stop.js will handle the case where nothing is running
  }

  console.log('\n🔄 Resetting database...');

  // Delete the database files — prisma migrate deploy will recreate them
  removeIfExists(path.join(BACKEND_DIR, 'prisma', 'dev.db'));
  removeIfExists(path.join(BACKEND_DIR, 'prisma', 'dev.db-shm'));
  removeIfExists(path.join(BACKEND_DIR, 'prisma', 'dev.db-wal'));
  removeIfExists(path.join(BACKEND_DIR, 'prisma', 'test.db'));
  removeIfExists(path.join(BACKEND_DIR, 'prisma', 'test.db-shm'));
  removeIfExists(path.join(BACKEND_DIR, 'prisma', 'test.db-wal'));

  console.log('\nRunning migrations...');
  run('npx prisma migrate deploy', BACKEND_DIR);

  console.log('\nLoading 200 books...');
  run('npx prisma db seed', BACKEND_DIR);

  // Restart the app using setup.js startup logic
  // We import the parts we need rather than re-running all the checks
  console.log('\nStarting services...\n');
  run('node setup.js', ROOT);

  console.log(green('\n✅ Fresh start — 200 books loaded\n'));
}

reset().catch((err) => {
  console.error('Reset failed:', err.message);
  process.exit(1);
});
