import { Request, Response, NextFunction } from 'express';
import { prisma } from '../db';

export async function getUserCheckouts(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { email } = req.params as { email: string };

    // Returning an empty array for unknown emails is intentional — the frontend
    // treats it the same way and avoids leaking whether an email is registered.
    const user = await prisma.user.findUnique({ where: { email } });

    if (!user) {
      res.json({ success: true, data: { checkouts: [] } });
      return;
    }

    const activeCheckouts = await prisma.checkout.findMany({
      where: { userId: user.id, status: 'ACTIVE' },
      include: { book: true },
      orderBy: { checkedOutAt: 'desc' },
    });

    const now = new Date();

    const checkoutsWithOverdueStatus = activeCheckouts.map((checkout) => {
      const isOverdue = checkout.dueDate < now;
      const daysOverdue = isOverdue
        ? Math.floor((now.getTime() - checkout.dueDate.getTime()) / (1000 * 60 * 60 * 24))
        : null;

      return {
        checkout,
        overdue: isOverdue,
        daysOverdue,
      };
    });

    res.json({ success: true, data: { checkouts: checkoutsWithOverdueStatus } });
  } catch (err) {
    next(err);
  }
}
