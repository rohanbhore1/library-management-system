import { Router } from 'express';
import { mutationRateLimiter } from '../middleware/rateLimiter';
import { createCheckout } from '../controllers/checkout.controller';

const router = Router();

// POST /api/checkout — check out a book for a user
// Tighter rate limit because this mutates the database
router.post('/', mutationRateLimiter, createCheckout);

export default router;
