import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { prisma } from '../db';
import { NotFoundError, ConflictError } from '../utils/errors';
import { ERROR_CODES, CHECKOUT_RULES } from '../constants';
import { CheckoutRequestBody } from '../types';

// Validate that dueDate is in the future and not more than 30 days out.
// We do this server-side even though the frontend also validates — defence in depth.
const checkoutBodySchema = z.object({
  bookId: z.string().cuid({ message: 'bookId must be a valid CUID' }),
  userEmail: z.string().email({ message: 'A valid email address is required' }),
  dueDate: z
    .string()
    .datetime({ message: 'dueDate must be a valid ISO 8601 datetime' })
    .refine(
      (val) => new Date(val) > new Date(),
      { message: 'Due date must be in the future' },
    )
    .refine(
      (val) => {
        const days = (new Date(val).getTime() - Date.now()) / (1000 * 60 * 60 * 24);
        return days <= CHECKOUT_RULES.MAX_DUE_DATE_DAYS;
      },
      { message: `Due date cannot be more than ${CHECKOUT_RULES.MAX_DUE_DATE_DAYS} days from today` },
    ),
});

export async function createCheckout(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { bookId, userEmail, dueDate } = checkoutBodySchema.parse(req.body as CheckoutRequestBody);

    // Derive a display name from the email prefix — "alice@example.com" → "alice".
    // This is a lightweight way to personalise without a separate name field in the UI.
    const userName = userEmail.split('@')[0] ?? userEmail;

    // Everything from here is a single Prisma transaction.
    // SQLite serializes all writes — two simultaneous checkout requests for the
    // same book are queued at the DB level, not executed concurrently.
    // This means we can safely read availableCopies and then decrement it
    // without a race condition. On PostgreSQL, we'd add SELECT FOR UPDATE.
    const checkout = await prisma.$transaction(async (tx) => {
      // Find or create the user by email — guests don't pre-register
      const user = await tx.user.upsert({
        where: { email: userEmail },
        update: {},
        create: { email: userEmail, name: userName },
      });

      // Verify the book exists and has copies available
      const book = await tx.book.findUnique({ where: { id: bookId } });

      if (!book) {
        throw new NotFoundError(
          `Book not found. It may have been removed from the catalog.`,
          ERROR_CODES.BOOK_NOT_FOUND,
        );
      }

      if (book.availableCopies <= 0) {
        throw new ConflictError(
          'All copies of this book are currently checked out. Check back soon!',
          ERROR_CODES.NO_COPIES_AVAILABLE,
        );
      }

      // Check how many active checkouts this user already has
      const activeCheckoutCount = await tx.checkout.count({
        where: { userId: user.id, status: 'ACTIVE' },
      });

      const remainingCheckoutsAllowed = CHECKOUT_RULES.MAX_ACTIVE_PER_USER - activeCheckoutCount;
      if (remainingCheckoutsAllowed <= 0) {
        throw new ConflictError(
          `You've reached the maximum of ${CHECKOUT_RULES.MAX_ACTIVE_PER_USER} checked-out books. Return one to borrow another.`,
          ERROR_CODES.MAX_CHECKOUTS_REACHED,
        );
      }

      // Decrement atomically — if any step above threw, this never runs
      await tx.book.update({
        where: { id: bookId },
        data: { availableCopies: { decrement: 1 } },
      });

      // Create the checkout record linking user → book
      const newCheckout = await tx.checkout.create({
        data: {
          userId: user.id,
          bookId: book.id,
          dueDate: new Date(dueDate),
          status: 'ACTIVE',
        },
        include: { book: true, user: true },
      });

      return newCheckout;
    });

    res.status(201).json({ success: true, data: { checkout } });
  } catch (err) {
    next(err);
  }
}
