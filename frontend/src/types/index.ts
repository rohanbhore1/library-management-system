// ─── Enum types — mirrored from Prisma schema ─────────────────────────────

export type Genre =
  | 'FICTION'
  | 'NON_FICTION'
  | 'SCIENCE'
  | 'TECHNOLOGY'
  | 'HISTORY'
  | 'BIOGRAPHY'
  | 'MYSTERY'
  | 'FANTASY';

export type CheckoutStatus = 'ACTIVE' | 'RETURNED' | 'OVERDUE';

// ─── Domain models — shapes returned by the API ───────────────────────────

export interface Book {
  id: string;
  title: string;
  author: string;
  isbn: string;
  genre: Genre;
  description: string;
  coverImageUrl: string;
  totalCopies: number;
  availableCopies: number;
  createdAt: string;
}

export interface User {
  id: string;
  email: string;
  name: string;
  createdAt: string;
}

export interface Checkout {
  id: string;
  userId: string;
  bookId: string;
  checkedOutAt: string;
  dueDate: string;
  returnedAt: string | null;
  conditionNotes: string | null;
  status: CheckoutStatus;
}

export interface CheckoutWithRelations extends Checkout {
  book: Book;
  user: User;
}

export interface ReturnWithBook extends Checkout {
  book: Book;
}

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

export interface ActiveCheckoutItem {
  checkout: Checkout & { book: Book };
  overdue: boolean;
  daysOverdue: number | null;
}

// ─── API wrapper ───────────────────────────────────────────────────────────

export interface ApiSuccess<T> {
  success: true;
  data: T;
}

export interface ApiError {
  success: false;
  error: {
    code: string;
    message: string;
    details?: Array<{ field: string; message: string }>;
  };
}

export type ApiResponse<T> = ApiSuccess<T> | ApiError;
