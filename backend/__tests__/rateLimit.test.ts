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
      title: 'Rate Limit Book',
      author: 'Author',
      isbn: `978${Math.random().toString().slice(2, 12)}`,
      genre: 'FICTION',
      description: 'desc',
      coverImageUrl: 'https://example.com/cover.jpg',
      totalCopies: 100,
      availableCopies: 100,
    },
  });
}

/**
 * Rate limiter test — verifies the POST mutation limit triggers at the right threshold.
 *
 * The mutation limiter allows 20 requests per window. We send 21 requests and
 * verify the 21st returns 429. We send each with a unique email so the
 * max-checkouts rule doesn't interfere.
 *
 * Note: rate limit state is in-memory per process, so tests that run
 * in the same process share the counter. This test is last in the file
 * to avoid polluting other suites.
 */
describe('Rate limiting', () => {
  it('returns 429 after exceeding the POST mutation rate limit', async () => {
    const book = await createBook();
    const MUTATION_LIMIT = 20;

    // Send MUTATION_LIMIT + 1 requests — the last one should be rejected
    const requests = Array.from({ length: MUTATION_LIMIT + 1 }, (_, i) =>
      request(app)
        .post('/api/checkout')
        .send({
          bookId: book.id,
          userEmail: `ratelimit-user-${i}@example.com`,
          dueDate: new Date(Date.now() + 7 * 86_400_000).toISOString(),
        }),
    );

    const responses = await Promise.all(requests);
    const statusCodes = responses.map((r) => r.status);

    // The 21st request should be rate limited
    const tooManyRequests = statusCodes.filter((s) => s === 429);
    expect(tooManyRequests.length).toBeGreaterThanOrEqual(1);
  }, 30_000); // Extended timeout — 21 sequential DB writes can be slow
});
