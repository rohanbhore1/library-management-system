// All magic numbers live here — named constants are self-documenting
// and eliminate scattered hardcoded values across the codebase.

export const PAGINATION = {
  DEFAULT_PAGE: 1,
  DEFAULT_LIMIT: 20,
  // Hard cap prevents clients from requesting all 200 books at once
  // and overloading the serializer
  MAX_LIMIT: 20,
} as const;

export const CHECKOUT_RULES = {
  // Users are limited to 3 concurrent checkouts to keep books circulating.
  // This matches the physical library policy that inspired this system.
  MAX_ACTIVE_PER_USER: 3,

  // Due dates are capped at 30 days — beyond that, books tend to get lost.
  MAX_DUE_DATE_DAYS: 30,

  // Default due date is 2 weeks, same as most public libraries.
  DEFAULT_DUE_DATE_DAYS: 14,
} as const;

export const RATE_LIMIT = {
  // Global limit: 100 requests per 15 minutes per IP. This is generous
  // enough for normal browsing but stops automated scrapers.
  GLOBAL_WINDOW_MS: 15 * 60 * 1000,
  GLOBAL_MAX_REQUESTS: 100,

  // POST routes get a tighter limit — they mutate data.
  // 20 checkout/return requests per 15 minutes is far more than any
  // human would need; this stops scripted abuse.
  MUTATION_WINDOW_MS: 15 * 60 * 1000,
  MUTATION_MAX_REQUESTS: 20,
} as const;

export const SERVER = {
  // How long to wait for in-flight requests before force-exiting on shutdown
  GRACEFUL_SHUTDOWN_TIMEOUT_MS: 10_000,
  DEFAULT_PORT: 3001,
} as const;

export const ERROR_CODES = {
  BOOK_NOT_FOUND: 'BOOK_NOT_FOUND',
  CHECKOUT_NOT_FOUND: 'CHECKOUT_NOT_FOUND',
  NO_COPIES_AVAILABLE: 'NO_COPIES_AVAILABLE',
  MAX_CHECKOUTS_REACHED: 'MAX_CHECKOUTS_REACHED',
  ALREADY_RETURNED: 'ALREADY_RETURNED',
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  INTERNAL_ERROR: 'INTERNAL_ERROR',
  RATE_LIMIT_EXCEEDED: 'RATE_LIMIT_EXCEEDED',
} as const;
