import rateLimit from 'express-rate-limit';
import { RATE_LIMIT, ERROR_CODES } from '../constants';

// Global rate limiter — applies to every route.
// 100 requests per 15 minutes is comfortable for normal browsing
// while stopping runaway clients from hammering the API.
export const globalRateLimiter = rateLimit({
  windowMs: RATE_LIMIT.GLOBAL_WINDOW_MS,
  max: RATE_LIMIT.GLOBAL_MAX_REQUESTS,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: {
    success: false,
    error: {
      code: ERROR_CODES.RATE_LIMIT_EXCEEDED,
      message: 'Too many requests. Please wait a moment and try again.',
    },
  },
});

// Stricter limiter for mutation routes (POST /checkout, POST /return).
// Writes change state — 20 per 15 minutes is more than enough for a human
// but stops scripts that might try to exhaust copies or spam returns.
export const mutationRateLimiter = rateLimit({
  windowMs: RATE_LIMIT.MUTATION_WINDOW_MS,
  max: RATE_LIMIT.MUTATION_MAX_REQUESTS,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: {
    success: false,
    error: {
      code: ERROR_CODES.RATE_LIMIT_EXCEEDED,
      message: 'Too many requests. Please slow down and try again shortly.',
    },
  },
});
