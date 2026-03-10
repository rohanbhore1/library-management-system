import './setup';

import request from 'supertest';
import { PrismaClient } from '@prisma/client';
import app from '../src/index';

const prisma = new PrismaClient();

async function createBookAndCheckout(availableCopies = 2, totalCopies = 3) {
  const book = await prisma.book.create({
    data: {
      title: 'Returnable Book',
      author: 'Return Author',
      isbn: `978${Math.random().toString().slice(2, 12)}`,
      genre: 'FICTION',
      description: 'A book to be returned',
      coverImageUrl: 'https://covers.openlibrary.org/b/isbn/test-M.jpg',
      totalCopies,
      availableCopies,
    },
  });

  const user = await prisma.user.create({
    data: { email: `user-${Date.now()}@example.com`, name: 'reader' },
  });

  const checkout = await prisma.checkout.create({
    data: {
      userId: user.id,
      bookId: book.id,
      dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      status: 'ACTIVE',
    },
  });

  return { book, user, checkout };
}

beforeEach(async () => {
  await prisma.checkout.deleteMany();
  await prisma.book.deleteMany();
  await prisma.user.deleteMany();
});

afterAll(async () => {
  await prisma.$disconnect();
});

describe('POST /api/return', () => {
  it('returns 200 and increments availableCopies by exactly 1 on success', async () => {
    const { book, checkout } = await createBookAndCheckout(2, 3);

    const res = await request(app).post('/api/return').send({
      checkoutId: checkout.id,
    });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.checkout.status).toBe('RETURNED');
    expect(res.body.data.checkout.returnedAt).not.toBeNull();

    // Verify the DB was updated
    const updatedBook = await prisma.book.findUnique({ where: { id: book.id } });
    expect(updatedBook?.availableCopies).toBe(3); // was 2, incremented to 3
  });

  it('returns 404 CHECKOUT_NOT_FOUND for an unknown checkoutId', async () => {
    const fakeCuid = 'clhz9dvn70000abc123def456';

    const res = await request(app).post('/api/return').send({
      checkoutId: fakeCuid,
    });

    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe('CHECKOUT_NOT_FOUND');
  });

  it('returns 409 ALREADY_RETURNED when checkout is already returned', async () => {
    const { checkout } = await createBookAndCheckout();

    // Return it once
    await request(app).post('/api/return').send({ checkoutId: checkout.id });

    // Try to return it again
    const res = await request(app).post('/api/return').send({ checkoutId: checkout.id });

    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('ALREADY_RETURNED');
  });

  it('saves conditionNotes when provided', async () => {
    const { checkout } = await createBookAndCheckout();
    const notes = 'Coffee stain on page 42, otherwise fine';

    const res = await request(app).post('/api/return').send({
      checkoutId: checkout.id,
      conditionNotes: notes,
    });

    expect(res.status).toBe(200);
    expect(res.body.data.checkout.conditionNotes).toBe(notes);

    // Verify persisted to DB
    const updated = await prisma.checkout.findUnique({ where: { id: checkout.id } });
    expect(updated?.conditionNotes).toBe(notes);
  });

  it('availableCopies never exceeds totalCopies after return', async () => {
    // totalCopies=3, availableCopies=3 already — returning would violate the invariant
    const { checkout, book } = await createBookAndCheckout(3, 3);

    const res = await request(app).post('/api/return').send({
      checkoutId: checkout.id,
    });

    // The controller should detect availableCopies === totalCopies and reject
    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('ALREADY_RETURNED');

    // DB should be unchanged
    const dbBook = await prisma.book.findUnique({ where: { id: book.id } });
    expect(dbBook?.availableCopies).toBe(3);
  });

  it('returns 400 on invalid checkoutId format', async () => {
    const res = await request(app).post('/api/return').send({
      checkoutId: 'not-a-cuid',
    });

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });
});
