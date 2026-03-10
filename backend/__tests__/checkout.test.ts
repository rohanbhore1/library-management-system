import './setup';

import request from 'supertest';
import { PrismaClient } from '@prisma/client';
import app from '../src/index';

const prisma = new PrismaClient();

// Due date 7 days from now — always valid for tests
function futureDueDate(daysFromNow = 7): string {
  const d = new Date();
  d.setDate(d.getDate() + daysFromNow);
  return d.toISOString();
}

async function createBook(availableCopies = 3, totalCopies = 3) {
  return prisma.book.create({
    data: {
      title: 'Test Book',
      author: 'Test Author',
      isbn: `978${Math.random().toString().slice(2, 12)}`,
      genre: 'FICTION',
      description: 'A test book',
      coverImageUrl: 'https://covers.openlibrary.org/b/isbn/test-M.jpg',
      totalCopies,
      availableCopies,
    },
  });
}

async function createUser(email = 'reader@example.com') {
  return prisma.user.upsert({
    where: { email },
    update: {},
    create: { email, name: email.split('@')[0] ?? 'reader' },
  });
}

beforeEach(async () => {
  await prisma.checkout.deleteMany();
  await prisma.book.deleteMany();
  await prisma.user.deleteMany();
});

afterAll(async () => {
  await prisma.$disconnect();
});

describe('POST /api/checkout', () => {
  it('returns 201 and decrements availableCopies by exactly 1 on success', async () => {
    const book = await createBook(3, 3);
    const dueDate = futureDueDate();

    const res = await request(app).post('/api/checkout').send({
      bookId: book.id,
      userEmail: 'reader@example.com',
      dueDate,
    });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.checkout.book.id).toBe(book.id);
    expect(res.body.data.checkout.status).toBe('ACTIVE');

    // Verify the DB was actually updated — never trust the response alone
    const updatedBook = await prisma.book.findUnique({ where: { id: book.id } });
    expect(updatedBook?.availableCopies).toBe(2); // was 3, decremented to 2
  });

  it('auto-creates a new user via upsert when email is not yet registered', async () => {
    const book = await createBook();
    const newEmail = 'brand-new@example.com';

    const res = await request(app).post('/api/checkout').send({
      bookId: book.id,
      userEmail: newEmail,
      dueDate: futureDueDate(),
    });

    expect(res.status).toBe(201);

    const user = await prisma.user.findUnique({ where: { email: newEmail } });
    expect(user).not.toBeNull();
    expect(user?.email).toBe(newEmail);
  });

  it('returns 404 BOOK_NOT_FOUND when bookId does not exist', async () => {
    // A valid CUID that doesn't match any book
    const fakeCuid = 'clhz9dvn70000abc123def456';

    const res = await request(app).post('/api/checkout').send({
      bookId: fakeCuid,
      userEmail: 'reader@example.com',
      dueDate: futureDueDate(),
    });

    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe('BOOK_NOT_FOUND');
  });

  it('returns 409 NO_COPIES_AVAILABLE when all copies are checked out', async () => {
    const book = await createBook(0, 3); // 0 available, 3 total

    const res = await request(app).post('/api/checkout').send({
      bookId: book.id,
      userEmail: 'reader@example.com',
      dueDate: futureDueDate(),
    });

    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('NO_COPIES_AVAILABLE');
  });

  it('returns 409 MAX_CHECKOUTS_REACHED when user already has 3 active checkouts', async () => {
    const email = 'heavy.reader@example.com';
    const user = await createUser(email);

    // Create 3 books and check them all out for this user
    for (let i = 0; i < 3; i++) {
      const book = await createBook();
      await prisma.checkout.create({
        data: {
          userId: user.id,
          bookId: book.id,
          dueDate: futureDueDate(14),
          status: 'ACTIVE',
        },
      });
    }

    // Trying to check out a 4th should fail
    const anotherBook = await createBook();
    const res = await request(app).post('/api/checkout').send({
      bookId: anotherBook.id,
      userEmail: email,
      dueDate: futureDueDate(),
    });

    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('MAX_CHECKOUTS_REACHED');
  });

  it('returns 400 with field-level errors on invalid body', async () => {
    const res = await request(app).post('/api/checkout').send({
      bookId: 'not-a-cuid',
      userEmail: 'not-an-email',
      dueDate: 'not-a-date',
    });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
    expect(Array.isArray(res.body.error.details)).toBe(true);
  });

  it('rejects a dueDate in the past', async () => {
    const book = await createBook();
    const yesterday = new Date(Date.now() - 86_400_000).toISOString();

    const res = await request(app).post('/api/checkout').send({
      bookId: book.id,
      userEmail: 'reader@example.com',
      dueDate: yesterday,
    });

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('rejects a dueDate more than 30 days out', async () => {
    const book = await createBook();
    const tooFar = futureDueDate(31);

    const res = await request(app).post('/api/checkout').send({
      bookId: book.id,
      userEmail: 'reader@example.com',
      dueDate: tooFar,
    });

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });

  /**
   * Concurrency test — the most important correctness test in the suite.
   *
   * We create 1 copy of a book, then fire 5 simultaneous checkout requests.
   * Exactly 1 should succeed (201) and exactly 4 should fail with 409.
   *
   * SQLite serializes all writes, so even when JavaScript fires 5 requests
   * "at the same time", they execute sequentially at the DB level. The
   * first transaction decrements availableCopies to 0; every subsequent
   * transaction sees 0 and returns 409.
   *
   * On PostgreSQL, we'd add SELECT FOR UPDATE inside the transaction to
   * achieve the same guarantee with concurrent connections.
   */
  it('handles concurrent checkout attempts — exactly 1 succeeds when 1 copy available', async () => {
    const book = await createBook(1, 1); // only 1 copy

    const checkoutRequest = (email: string) =>
      request(app).post('/api/checkout').send({
        bookId: book.id,
        userEmail: email,
        dueDate: futureDueDate(),
      });

    // Fire 5 requests simultaneously — each with a unique email so the
    // user-has-3-checkouts guard doesn't interfere with the test
    const results = await Promise.allSettled([
      checkoutRequest('user1@example.com'),
      checkoutRequest('user2@example.com'),
      checkoutRequest('user3@example.com'),
      checkoutRequest('user4@example.com'),
      checkoutRequest('user5@example.com'),
    ]);

    const responses = results
      .filter((r): r is PromiseFulfilledResult<request.Response> => r.status === 'fulfilled')
      .map((r) => r.value);

    const successes = responses.filter((r) => r.status === 201);
    const conflicts = responses.filter((r) => r.status === 409);

    // The core invariant: exactly 1 book → exactly 1 checkout
    expect(successes).toHaveLength(1);
    expect(conflicts).toHaveLength(4);

    // Verify the DB reflects reality — availableCopies should be 0
    const updatedBook = await prisma.book.findUnique({ where: { id: book.id } });
    expect(updatedBook?.availableCopies).toBe(0);
  });
});
