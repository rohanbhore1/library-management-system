import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import morgan from 'morgan';
import fs from 'fs';
import path from 'path';
import http from 'http';

import { prisma } from './db';
export { prisma } from './db'; // Re-exported for tests that import from this module
import { globalRateLimiter } from './middleware/rateLimiter';
import { errorHandler } from './middleware/errorHandler';
import booksRouter from './routes/books';
import checkoutRouter from './routes/checkout';
import returnRouter from './routes/return';
import userCheckoutsRouter from './routes/userCheckouts';
import healthRouter from './routes/health';
import { SERVER } from './constants';

// ─── Express app ───────────────────────────────────────────────────────────
const app = express();

// Ensure the logs directory exists before Morgan tries to write to it
const logsDir = path.join(__dirname, '..', 'logs');
if (!fs.existsSync(logsDir)) {
  fs.mkdirSync(logsDir, { recursive: true });
}

// ─── Middleware stack (exact order matters) ────────────────────────────────

// helmet sets security-related HTTP headers
app.use(helmet());

// CORS: only allow the configured frontend origin to call the API
app.use(
  cors({
    origin: process.env['CORS_ORIGIN'] ?? 'http://localhost:5173',
    methods: ['GET', 'POST'],
    allowedHeaders: ['Content-Type'],
  }),
);

// Parse JSON request bodies
app.use(express.json());

// HTTP request logging — in dev mode, also log to stdout
const accessLogStream = fs.createWriteStream(path.join(logsDir, 'app.log'), { flags: 'a' });
app.use(morgan('combined', { stream: accessLogStream }));
if (process.env['NODE_ENV'] !== 'test') {
  app.use(morgan('dev'));
}

// Global rate limiter — applies before routes so even 404s are rate-limited
app.use(globalRateLimiter);

// ─── Routes ────────────────────────────────────────────────────────────────
app.use('/health', healthRouter);
app.use('/api/books', booksRouter);
app.use('/api/checkout', checkoutRouter);
app.use('/api/return', returnRouter);
app.use('/api/checkouts', userCheckoutsRouter);

// Centralised error handler — must be last middleware registered
app.use(errorHandler);

// ─── Server startup ────────────────────────────────────────────────────────
const port = parseInt(process.env['PORT'] ?? String(SERVER.DEFAULT_PORT), 10);

// We keep a reference to the HTTP server so we can stop accepting connections
// during graceful shutdown without closing mid-flight requests.
let server: http.Server;

if (process.env['NODE_ENV'] !== 'test') {
  server = app.listen(port, () => {
    console.log(`API server listening on http://localhost:${port}`);
  });
}

// ─── Graceful shutdown ─────────────────────────────────────────────────────
async function shutdown(signal: string): Promise<void> {
  console.log(`\nReceived ${signal}. Shutting down gracefully...`);

  // Stop accepting new connections immediately
  if (server) {
    server.close(() => {
      console.log('HTTP server closed — no new connections accepted');
    });
  }

  // Hard timeout: if in-flight requests haven't finished in 10s, force exit.
  // This prevents a hung request from keeping the process alive indefinitely.
  const forceExitTimer = setTimeout(() => {
    console.error('Graceful shutdown timed out. Forcing exit.');
    process.exit(1);
  }, SERVER.GRACEFUL_SHUTDOWN_TIMEOUT_MS);

  // clearTimeout prevents the timer from keeping Node alive if we exit cleanly
  forceExitTimer.unref();

  try {
    await prisma.$disconnect();
    console.log('Database connection closed');
    process.exit(0);
  } catch (err) {
    console.error('Error during shutdown:', err);
    process.exit(1);
  }
}

process.on('SIGTERM', () => { void shutdown('SIGTERM'); });
process.on('SIGINT', () => { void shutdown('SIGINT'); });

export default app;
