#!/usr/bin/env node

/**
 * stop.js — Gracefully stop all running library app processes
 *
 * Reads the PID file written by setup.js, sends SIGTERM to allow
 * graceful cleanup, then SIGKILL to any processes that didn't respond.
 */

const fs = require('fs');
const path = require('path');

const PIDS_FILE = path.join(__dirname, '.pids');

const green = (s) => `\x1b[32m${s}\x1b[0m`;
const dim = (s) => `\x1b[2m${s}\x1b[0m`;

function isRunning(pid) {
  try {
    // Signal 0 checks if the process exists without actually signalling it
    process.kill(pid, 0);
    return true;
  } catch {
    return false;
  }
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function stopAll() {
  if (!fs.existsSync(PIDS_FILE)) {
    console.log(dim('No running processes found (no .pids file).'));
    return;
  }

  let pids;
  try {
    pids = JSON.parse(fs.readFileSync(PIDS_FILE, 'utf8'));
  } catch {
    console.log(dim('Could not read .pids file — processes may already be stopped.'));
    fs.unlinkSync(PIDS_FILE);
    return;
  }

  // SIGTERM first — gives processes a chance to clean up open connections
  for (const [label, pid] of Object.entries(pids)) {
    if (isRunning(pid)) {
      console.log(dim(`  Stopping ${label} (PID ${pid})...`));
      try {
        process.kill(pid, 'SIGTERM');
      } catch {
        // Process may have exited between our check and the signal
      }
    } else {
      console.log(dim(`  ${label} (PID ${pid}) already stopped`));
    }
  }

  // Give processes 3 seconds to shut down gracefully before we force it
  await sleep(3_000);

  // SIGKILL anything that didn't respond to SIGTERM
  for (const [label, pid] of Object.entries(pids)) {
    if (isRunning(pid)) {
      console.log(dim(`  Force-killing ${label} (PID ${pid})...`));
      try {
        process.kill(pid, 'SIGKILL');
      } catch {
        // Already gone
      }
    }
  }

  fs.unlinkSync(PIDS_FILE);

  console.log(`
${green('✅ App stopped')}
  Your data is saved at backend/prisma/dev.db
  Run npm start to start again
`);
}

stopAll().catch((err) => {
  console.error('Error stopping processes:', err.message);
  process.exit(1);
});
