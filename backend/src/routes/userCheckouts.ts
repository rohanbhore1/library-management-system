import { Router } from 'express';
import { getUserCheckouts } from '../controllers/userCheckouts.controller';

const router = Router();

// GET /api/checkouts/:email — active checkouts for a user email
// Accepts any email format — returns empty array for unknown emails
router.get('/:email', getUserCheckouts);

export default router;
