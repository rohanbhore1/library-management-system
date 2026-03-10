import { Router } from 'express';
import { mutationRateLimiter } from '../middleware/rateLimiter';
import { returnBook } from '../controllers/return.controller';

const router = Router();

// POST /api/return — return an active checkout
router.post('/', mutationRateLimiter, returnBook);

export default router;
