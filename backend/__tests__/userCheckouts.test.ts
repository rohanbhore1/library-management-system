import './setup';

import request from 'supertest';
import { PrismaClient } from '@prisma/client';
import app from '../src/index';

const prisma = new PrismaClient();

beforeEach(async () => {
  await prisma.checkout.deleteMany();
  await prisma.book.deleteMany();
  await prisma.user.deleteMany();
});

afterAll(async () => {
  await prisma.$disconnect();
});

async function createBook() {
  return prisma.book.create({
    data: {
      title: 'Test Book',
      author: 'Author',
      isbn: `978${Math.random().toString().slice(2, 12)}`,
      genre: 'FICTION',
      description: 'desc',
      coverImageUrl: 'https://example.com/cover.jpg',
      totalCopies: 3,
      availableCopies: 2,
    },
  });
}

describe('GET /api/checkouts/:email', () => {
  it('returns empty array for unknown email — not an error', async () => {
    const res = await request(app).get('/api/checkouts/nobody@example.com');

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.checkouts).toEqual([]);
  });

  it('returns only ACTIVE checkouts for the email', async () => {
    const email = 'active.reader@example.com';
    const user = await prisma.user.create({
      data: { email, name: 'reader' },
    });

    const book1 = await createBook();
    const book2 = await createBook();
    const book3 = await createBook();

    // One active
    await prisma.checkout.create({
      data: {
        userId: user.id,
        bookId: book1.id,
        dueDate: new Date(Date.now() + 7 * 86_400_000),
        status: 'ACTIVE',
      },
    });

    // One returned — should NOT appear in the response
    await prisma.checkout.create({
      data: {
        userId: user.id,
        bookId: book2.id,
        dueDate: new Date(Date.now() + 7 * 86_400_000),
        returnedAt: new Date(),
        status: 'RETURNED',
      },
    });

    // Another active
    await prisma.checkout.create({
      data: {
        userId: user.id,
        bookId: book3.id,
        dueDate: new Date(Date.now() + 14 * 86_400_000),
        status: 'ACTIVE',
      },
    });

    const res = await request(app).get(`/api/checkouts/${email}`);

    expect(res.status).toBe(200);
    expect(res.body.data.checkouts).toHaveLength(2);
    expect(
      res.body.data.checkouts.every((c: { overdue: boolean; checkout: unknown }) => c.checkout !== undefined),
    ).toBe(true);
  });

  it('sets overdue=true and daysOverdue for past-due checkouts', async () => {
    const email = 'overdue@example.com';
    const user = await prisma.user.create({
      data: { email, name: 'overdue' },
    });

    const book = await createBook();

    // Set dueDate 5 days in the past
    const pastDue = new Date(Date.now() - 5 * 86_400_000);
    await prisma.checkout.create({
      data: {
        userId: user.id,
        bookId: book.id,
        dueDate: pastDue,
        status: 'ACTIVE',
      },
    });

    const res = await request(app).get(`/api/checkouts/${email}`);

    expect(res.status).toBe(200);
    expect(res.body.data.checkouts).toHaveLength(1);

    const item = res.body.data.checkouts[0];
    expect(item.overdue).toBe(true);
    expect(item.daysOverdue).toBeGreaterThanOrEqual(4); // at least 4 days overdue
    expect(item.daysOverdue).not.toBeNull();
  });

  it('sets overdue=false and daysOverdue=null for non-overdue checkouts', async () => {
    const email = 'ontime@example.com';
    const user = await prisma.user.create({
      data: { email, name: 'ontime' },
    });

    const book = await createBook();

    await prisma.checkout.create({
      data: {
        userId: user.id,
        bookId: book.id,
        dueDate: new Date(Date.now() + 7 * 86_400_000),
        status: 'ACTIVE',
      },
    });

    const res = await request(app).get(`/api/checkouts/${email}`);

    expect(res.status).toBe(200);
    const item = res.body.data.checkouts[0];
    expect(item.overdue).toBe(false);
    expect(item.daysOverdue).toBeNull();
  });
});
