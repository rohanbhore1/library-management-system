import { Request, Response, NextFunction } from 'express';

import { z } from 'zod';
import { prisma } from '../db';
import { PAGINATION } from '../constants';
import { BooksQueryParams, GENRE_VALUES } from '../types';

// Zod schema for query param validation — query params come in as strings,
// so we coerce them to numbers and validate the genre against the enum.
const booksQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(PAGINATION.DEFAULT_PAGE),
  limit: z.coerce
    .number()
    .int()
    .positive()
    // Hard cap: prevent clients from requesting all books at once
    .max(PAGINATION.MAX_LIMIT)
    .default(PAGINATION.DEFAULT_LIMIT),
  genre: z.enum(GENRE_VALUES).optional(),
  search: z.string().trim().optional(),
});

export async function listBooks(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const query = booksQuerySchema.parse(req.query as BooksQueryParams);

    const { page, limit, genre, search } = query;
    const skip = (page - 1) * limit;

    // Build the where clause incrementally — only add conditions that were provided.
    // An empty where clause is fine and returns all books.
    const where: Parameters<typeof prisma.book.findMany>[0]['where'] = {};

    if (genre) {
      where.genre = genre;
    }

    if (search) {
      // SQLite's LIKE operator is case-insensitive for ASCII by default — Prisma's
      // `contains` uses LIKE under the hood, so we get free case-insensitivity.
      // Note: `mode: 'insensitive'` is a PostgreSQL-only option in Prisma and would
      // throw on SQLite; we intentionally omit it here.
      where.OR = [
        { title: { contains: search } },
        { author: { contains: search } },
      ];
    }

    // Run count and data queries in parallel — they're independent DB operations
    const [total, books] = await Promise.all([
      prisma.book.count({ where }),
      prisma.book.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'asc' },
      }),
    ]);

    const totalPages = Math.ceil(total / limit);

    res.json({
      success: true,
      data: {
        books,
        pagination: {
          total,
          page,
          limit,
          totalPages,
          hasNextPage: page < totalPages,
        },
      },
    });
  } catch (err) {
    next(err);
  }
}
