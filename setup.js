#!/usr/bin/env node

/**
 * setup.js — One-command project bootstrap
 *
 * Handles everything: dependency checks, port conflicts, env files,
 * npm installs, database migrations, seeding, and process startup.
 * Designed to run with plain Node.js — zero external dependencies.
 */

const { execSync, spawn } = require('child_process');
const fs = require('fs');
const path = require('path');
const net = require('net');
const http = require('http');

const ROOT = __dirname;
const BACKEND_DIR = path.join(ROOT, 'backend');
const FRONTEND_DIR = path.join(ROOT, 'frontend');
const PIDS_FILE = path.join(ROOT, '.pids');

// ─── Colour helpers — makes terminal output scannable at a glance ──────────
const green = (s) => `\x1b[32m${s}\x1b[0m`;
const yellow = (s) => `\x1b[33m${s}\x1b[0m`;
const red = (s) => `\x1b[31m${s}\x1b[0m`;
const bold = (s) => `\x1b[1m${s}\x1b[0m`;
const dim = (s) => `\x1b[2m${s}\x1b[0m`;

function log(msg) {
  console.log(msg);
}

function logStep(msg) {
  console.log(`\n${bold(msg)}`);
}

function logSuccess(msg) {
  console.log(green(`✅ ${msg}`));
}

function logWarning(msg) {
  console.log(yellow(`⚠️  ${msg}`));
}

function logError(msg) {
  console.error(red(`❌ ${msg}`));
}

// ─── Node version check ────────────────────────────────────────────────────
function checkNodeVersion() {
  const [major] = process.versions.node.split('.').map(Number);
  if (major < 18) {
    logError(`Node.js 18+ required. You have v${process.versions.node}.`);
    log(`Download the latest LTS: https://nodejs.org/en/download`);
    process.exit(1);
  }
  log(dim(`  Node.js v${process.versions.node} ✓`));
}

// ─── OS detection ─────────────────────────────────────────────────────────
function detectOS() {
  const platform = process.platform;
  if (platform === 'darwin') return 'mac';
  if (platform === 'win32') return 'windows';
  return 'linux';
}

// ─── Git check + install ───────────────────────────────────────────────────
function checkGit() {
  try {
    execSync('git --version', { stdio: 'pipe' });
    log(dim('  Git ✓'));
    return;
  } catch {
    // Git not found — try to install it
  }

  const os = detectOS();
  logWarning('Git is not installed.');

  if (os === 'mac') {
    // Homebrew is the sanest way to install dev tools on Mac
    try {
      execSync('brew --version', { stdio: 'pipe' });
      log('Installing git via Homebrew...');
      execSync('brew install git', { stdio: 'inherit' });
    } catch {
      logError('Homebrew not found. Install Git from: https://git-scm.com/download/mac');
      process.exit(1);
    }
  } else if (os === 'windows') {
    logError('Please install Git from: https://git-scm.com/download/win');
    process.exit(1);
  } else {
    // Linux — apt is the most common package manager
    log('Installing git via apt...');
    execSync('sudo apt-get install -y git', { stdio: 'inherit' });
  }
}

// ─── Port availability ─────────────────────────────────────────────────────
function isPortFree(port) {
  return new Promise((resolve) => {
    const server = net.createServer();
    server.once('error', () => resolve(false));
    server.once('listening', () => {
      server.close();
      resolve(true);
    });
    server.listen(port);
  });
}

async function findFreePort(startingAt) {
  let port = startingAt;
  while (!(await isPortFree(port))) {
    port++;
  }
  return port;
}

// ─── Env file management ───────────────────────────────────────────────────
function copyEnvIfMissing(source, dest) {
  if (fs.existsSync(dest)) {
    log(dim(`  ${path.relative(ROOT, dest)} already exists — skipping`));
    return;
  }
  fs.copyFileSync(source, dest);
  log(green(`  Copied ${path.relative(ROOT, source)} → ${path.relative(ROOT, dest)}`));
}

// Replaces a specific KEY=value line in an env file without touching anything else.
// We only call this when setup detects a port conflict and needs to update the URL.
function updateEnvValue(filePath, key, newValue) {
  if (!fs.existsSync(filePath)) return;

  const content = fs.readFileSync(filePath, 'utf8');
  const updated = content
    .split('\n')
    .map((line) => {
      // Skip comments and blank lines
      if (line.startsWith('#') || !line.includes('=')) return line;
      const [existingKey] = line.split('=');
      if (existingKey.trim() === key) return `${key}=${newValue}`;
      return line;
    })
    .join('\n');

  fs.writeFileSync(filePath, updated);
}

// ─── Run a shell command, streaming output to the terminal ────────────────
function run(cmd, cwd = ROOT) {
  execSync(cmd, { cwd, stdio: 'inherit' });
}

// ─── Start a background process, store PID for later cleanup ─────────────
function startDetached(label, cmd, args, cwd) {
  const child = spawn(cmd, args, {
    cwd,
    detached: true,
    stdio: 'ignore',
  });

  child.unref();

  const pids = fs.existsSync(PIDS_FILE) ? JSON.parse(fs.readFileSync(PIDS_FILE, 'utf8')) : {};
  pids[label] = child.pid;
  fs.writeFileSync(PIDS_FILE, JSON.stringify(pids, null, 2));

  log(dim(`  ${label} started (PID ${child.pid})`));
  return child.pid;
}

// ─── Read a value from an .env file ───────────────────────────────────────
function readEnvValue(filePath, key) {
  if (!fs.existsSync(filePath)) return null;
  const lines = fs.readFileSync(filePath, 'utf8').split('\n');
  for (const line of lines) {
    if (line.startsWith('#') || !line.includes('=')) continue;
    const [k, ...rest] = line.split('=');
    if (k.trim() === key) return rest.join('=').trim();
  }
  return null;
}

// ─── Health check — poll until backend responds or we time out ────────────
function waitForBackend(url, timeoutMs = 120_000) {
  return new Promise((resolve, reject) => {
    const startedAt = Date.now();
    let dots = 0;

    const interval = setInterval(() => {
      const elapsed = Date.now() - startedAt;
      if (elapsed > timeoutMs) {
        clearInterval(interval);
        reject(new Error(`Backend did not start within ${timeoutMs / 1000} seconds.`));
        return;
      }

      // Animated dots so the user knows something is happening
      dots = (dots + 1) % 4;
      process.stdout.write(`\r  Starting up${'.'.repeat(dots)}   `);

      http
        .get(url, (res) => {
          if (res.statusCode === 200) {
            clearInterval(interval);
            process.stdout.write('\r                        \r');
            resolve();
          }
        })
        .on('error', () => {
          // Backend not ready yet — keep polling
        });
    }, 1_000);
  });
}

// ─── Main ──────────────────────────────────────────────────────────────────
async function main() {
  log(bold('\n📚 Library Management System — Setup\n'));

  // 1. Runtime checks
  logStep('Checking environment...');
  checkNodeVersion();
  checkGit();

  // 2. Port conflict resolution — find free ports before writing env files
  logStep('Checking ports...');

  let backendPort = 3001;
  let frontendPort = 5173;

  if (!(await isPortFree(3001))) {
    backendPort = await findFreePort(3002);
    logWarning(`Port 3001 is in use. Using ${backendPort} for the backend.`);
  } else {
    log(dim('  Port 3001 (backend) ✓'));
  }

  if (!(await isPortFree(5173))) {
    frontendPort = await findFreePort(5174);
    logWarning(`Port 5173 is in use. Using ${frontendPort} for the frontend.`);
  } else {
    log(dim('  Port 5173 (frontend) ✓'));
  }

  // 3. Copy env files — never overwrite, user may have custom values
  logStep('Setting up environment files...');
  copyEnvIfMissing(
    path.join(BACKEND_DIR, '.env.example'),
    path.join(BACKEND_DIR, '.env'),
  );
  copyEnvIfMissing(
    path.join(FRONTEND_DIR, '.env.example'),
    path.join(FRONTEND_DIR, '.env'),
  );

  // Apply any port changes we discovered above
  if (backendPort !== 3001) {
    updateEnvValue(path.join(BACKEND_DIR, '.env'), 'PORT', String(backendPort));
    updateEnvValue(
      path.join(FRONTEND_DIR, '.env'),
      'VITE_API_BASE_URL',
      `http://localhost:${backendPort}`,
    );
    log(yellow(`  Updated env files with new ports`));
  }

  if (frontendPort !== 5173) {
    updateEnvValue(
      path.join(BACKEND_DIR, '.env'),
      'CORS_ORIGIN',
      `http://localhost:${frontendPort}`,
    );
    log(yellow(`  Updated CORS_ORIGIN for new frontend port`));
  }

  log(green('  ℹ️  All credentials pre-configured. No changes needed.'));

  // 4. Install dependencies
  logStep('Installing backend dependencies...');
  run('npm install', BACKEND_DIR);

  logStep('Installing frontend dependencies...');
  run('npm install', FRONTEND_DIR);

  // 5. Database setup — generate client, run migrations, then seed
  // prisma generate must run before seed so the Genre enum and other
  // types are available to ts-node when it compiles the seed script
  logStep('Generating Prisma client...');
  run('npx prisma generate', BACKEND_DIR);

  logStep('Setting up database...');
  run('npx prisma migrate deploy', BACKEND_DIR);

  logStep('Loading 200 books...');
  run('npx prisma db seed', BACKEND_DIR);

  // 6. Start services
  logStep('Starting backend...');
  startDetached('backend', 'npm', ['run', 'dev'], BACKEND_DIR);

  logStep('Starting frontend...');
  startDetached('frontend', 'npm', ['run', 'dev'], FRONTEND_DIR);

  // 7. Wait for backend to be ready before declaring success
  // Re-read the actual PORT from backend/.env — it may differ from backendPort
  // if the file already existed with a custom port from a previous run.
  const actualBackendPort = readEnvValue(path.join(BACKEND_DIR, '.env'), 'PORT') || String(backendPort);
  logStep('Waiting for services...');
  try {
    await waitForBackend(`http://localhost:${actualBackendPort}/health`);
  } catch (err) {
    logError('Backend did not start in time. Check backend/logs/app.log for errors.');
    logError('Run `npm stop` then `npm start` to try again.');
    process.exit(1);
  }

  // 8. Done!
  const actualFrontendPort = readEnvValue(path.join(FRONTEND_DIR, '.env'), 'VITE_PORT') || String(frontendPort);
  console.log(`
${green('✅ Everything is ready!')}
${bold('📚 Open:')} http://localhost:${actualFrontendPort}

  ${dim('To stop:         npm stop')}
  ${dim('To reset DB:     npm run reset')}
  ${dim('Backend logs:    cat backend/logs/app.log')}
  ${dim('Frontend logs:   check terminal')}
`);
}

main().catch((err) => {
  logError(String(err.message || err));
  process.exit(1);
});
