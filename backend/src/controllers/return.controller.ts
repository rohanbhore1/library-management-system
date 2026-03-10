import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { prisma } from '../db';
import { NotFoundError, ConflictError } from '../utils/errors';
import { ERROR_CODES } from '../constants';
import { ReturnRequestBody } from '../types';

const returnBodySchema = z.object({
  checkoutId: z.string().cuid({ message: 'checkoutId must be a valid CUID' }),
  conditionNotes: z.string().trim().max(500).optional(),
});

export async function returnBook(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { checkoutId, conditionNotes } = returnBodySchema.parse(req.body as ReturnRequestBody);

    // Single transaction: verify state → increment copies → mark returned.
    // Just like checkout, SQLite serialization prevents two simultaneous returns
    // of the same checkout from incrementing availableCopies twice.
    const updatedCheckout = await prisma.$transaction(async (tx) => {
      const checkout = await tx.checkout.findUnique({
        where: { id: checkoutId },
        include: { book: true },
      });

      if (!checkout) {
        throw new NotFoundError(
          'Checkout record not found. Please verify the checkout ID.',
          ERROR_CODES.CHECKOUT_NOT_FOUND,
        );
      }

      if (checkout.status === 'RETURNED') {
        throw new ConflictError(
          'This book has already been returned. Thank you!',
          ERROR_CODES.ALREADY_RETURNED,
        );
      }

      // Invariant check: availableCopies should never exceed totalCopies.
      // In practice this can't happen if all writes go through transactions,
      // but defensive checks here prevent data corruption if something slips through.
      if (checkout.book.availableCopies >= checkout.book.totalCopies) {
        throw new ConflictError(
          'Something went wrong — this book already shows all copies available.',
          ERROR_CODES.ALREADY_RETURNED,
        );
      }

      // Increment copies back and mark the checkout as returned atomically
      await tx.book.update({
        where: { id: checkout.bookId },
        data: { availableCopies: { increment: 1 } },
      });

      return tx.checkout.update({
        where: { id: checkoutId },
        data: {
          returnedAt: new Date(),
          status: 'RETURNED',
          ...(conditionNotes !== undefined && { conditionNotes }),
        },
        include: { book: true },
      });
    });

    res.json({ success: true, data: { checkout: updatedCheckout } });
  } catch (err) {
    next(err);
  }
}
