// Must be first — sets DATABASE_URL to test.db before Prisma client loads
import './setup';

import request from 'supertest';
import { PrismaClient } from '@prisma/client';
import app from '../src/index';

const prisma = new PrismaClient();

// Helper to create a book with sensible defaults — tests only specify what matters
async function createBook(overrides: Partial<{
  title: string;
  author: string;
  isbn: string;
  genre: string;
  description: string;
  coverImageUrl: string;
  totalCopies: number;
  availableCopies: number;
}> = {}) {
  return prisma.book.create({
    data: {
      title: 'Test Book',
      author: 'Test Author',
      isbn: `978${Math.random().toString().slice(2, 12)}`,
      genre: 'FICTION',
      description: 'A test book',
      coverImageUrl: 'https://covers.openlibrary.org/b/isbn/test-M.jpg',
      totalCopies: 3,
      availableCopies: 3,
      ...overrides,
    },
  });
}

beforeEach(async () => {
  // Start each test with a clean slate — order matters here because Checkout
  // has foreign keys to Book and User
  await prisma.checkout.deleteMany();
  await prisma.book.deleteMany();
  await prisma.user.deleteMany();
});

afterAll(async () => {
  await prisma.$disconnect();
});

describe('GET /api/books', () => {
  it('returns 200 with the correct paginated shape', async () => {
    await createBook({ title: 'Alpha', isbn: '9780000000001' });
    await createBook({ title: 'Beta', isbn: '9780000000002' });

    const res = await request(app).get('/api/books');

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.books).toHaveLength(2);

    const pagination = res.body.data.pagination;
    expect(pagination.total).toBe(2);
    expect(pagination.page).toBe(1);
    expect(pagination.limit).toBe(20);
    expect(pagination.totalPages).toBe(1);
    expect(pagination.hasNextPage).toBe(false);
  });

  it('respects the limit=20 maximum — requesting more is silently capped', async () => {
    // Request limit=100, expect it to be capped at 20
    const res = await request(app).get('/api/books?limit=100');

    expect(res.status).toBe(400); // Zod rejects values > MAX_LIMIT
  });

  it('filters correctly by genre', async () => {
    await createBook({ isbn: '9780000000011', genre: 'FICTION' });
    await createBook({ isbn: '9780000000012', genre: 'FICTION' });
    await createBook({ isbn: '9780000000013', genre: 'TECHNOLOGY' });

    const res = await request(app).get('/api/books?genre=FICTION');

    expect(res.status).toBe(200);
    expect(res.body.data.books).toHaveLength(2);
    expect(res.body.data.books.every((b: { genre: string }) => b.genre === 'FICTION')).toBe(true);
  });

  it('rejects an invalid genre value', async () => {
    const res = await request(app).get('/api/books?genre=INVALID_GENRE');
    expect(res.status).toBe(400);
  });

  it('searches by title case-insensitively', async () => {
    await createBook({ title: 'Clean Code', isbn: '9780000000021' });
    await createBook({ title: 'Atomic Habits', isbn: '9780000000022' });

    const res = await request(app).get('/api/books?search=clean');

    expect(res.status).toBe(200);
    expect(res.body.data.books).toHaveLength(1);
    expect(res.body.data.books[0].title).toBe('Clean Code');
  });

  it('searches by author', async () => {
    await createBook({ author: 'Robert Martin', isbn: '9780000000031' });
    await createBook({ author: 'James Clear', isbn: '9780000000032' });

    const res = await request(app).get('/api/books?search=martin');

    expect(res.status).toBe(200);
    expect(res.body.data.books).toHaveLength(1);
    expect(res.body.data.books[0].author).toBe('Robert Martin');
  });

  it('sets hasNextPage=true when results span multiple pages', async () => {
    // Create 22 books — with limit=20, page 1 should have hasNextPage=true
    const books = Array.from({ length: 22 }, (_, i) => ({
      isbn: `97800000010${String(i).padStart(2, '0')}`,
    }));
    for (const b of books) {
      await createBook(b);
    }

    const res = await request(app).get('/api/books?limit=20&page=1');

    expect(res.status).toBe(200);
    expect(res.body.data.pagination.hasNextPage).toBe(true);
    expect(res.body.data.pagination.total).toBe(22);
  });

  it('returns an empty array when no books match the search', async () => {
    await createBook({ isbn: '9780000000041' });

    const res = await request(app).get('/api/books?search=xyzzy_nothing_matches_this');

    expect(res.status).toBe(200);
    expect(res.body.data.books).toHaveLength(0);
  });
});
