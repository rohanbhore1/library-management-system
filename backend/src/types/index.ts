import { Book, Checkout, User } from '@prisma/client';

// Re-export Prisma types so controllers don't need to import from @prisma/client directly
export type { Book, Checkout, User };

// CheckoutStatus is stored as a plain string in SQLite (no native enums).
export type CheckoutStatus = 'ACTIVE' | 'RETURNED' | 'OVERDUE';

// Genre is stored as a plain string in SQLite (Prisma doesn't support native enums on SQLite).
// We define the valid values here so they can be used for Zod validation and TypeScript types.
export const GENRE_VALUES = [
  'FICTION', 'NON_FICTION', 'SCIENCE', 'TECHNOLOGY',
  'HISTORY', 'BIOGRAPHY', 'MYSTERY', 'FANTASY',
] as const;
export type Genre = typeof GENRE_VALUES[number];

// ─── API response shapes ───────────────────────────────────────────────────

export interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNextPage: boolean;
}

export interface BooksResponse {
  books: Book[];
  pagination: PaginationMeta;
}

// Checkout with its relations included — what the client receives
export type CheckoutWithRelations = Checkout & {
  book: Book;
  user: User;
};

// Return endpoint includes book but not user — the caller already knows their user
export type ReturnWithBook = Checkout & {
  book: Book;
};

// User's active checkouts — returned by GET /api/checkouts/:email
export interface ActiveCheckout {
  checkout: Checkout & { book: Book };
  // Whether the due date has passed — computed server-side so the client
  // doesn't need to know the server's clock
  overdue: boolean;
  daysOverdue: number | null;
}

// ─── Request body shapes ───────────────────────────────────────────────────

export interface CheckoutRequestBody {
  bookId: string;
  userEmail: string;
  dueDate: string; // ISO string from the date picker
}

export interface ReturnRequestBody {
  checkoutId: string;
  conditionNotes?: string;
}

export interface BooksQueryParams {
  page?: string;
  limit?: string;
  genre?: string;
  search?: string;
}

// ─── Error response shape ──────────────────────────────────────────────────

export interface ApiErrorDetail {
  code: string;
  message: string;
  details?: unknown;
}

export interface ApiErrorResponse {
  success: false;
  error: ApiErrorDetail;
}

export interface ApiSuccessResponse<T> {
  success: true;
  data: T;
}
