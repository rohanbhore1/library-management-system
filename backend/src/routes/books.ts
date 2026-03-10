import { Router } from 'express';
import { listBooks } from '../controllers/books.controller';

const router = Router();

// GET /api/books — paginated, filterable, searchable book catalog
router.get('/', listBooks);

export default router;
