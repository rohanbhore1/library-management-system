import { Router } from 'express';

const router = Router();

// GET /health — used by setup.js to detect when the backend is ready.
// Kept intentionally simple — if this responds, the server is up and
// the database connection is working (Prisma connects on first query).
router.get('/', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

export default router;
