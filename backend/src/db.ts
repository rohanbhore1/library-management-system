import { PrismaClient } from '@prisma/client';

// Singleton Prisma client — all controllers and the server share the same instance.
// Extracted into its own module to avoid circular imports between index.ts and controllers.
export const prisma = new PrismaClient();
