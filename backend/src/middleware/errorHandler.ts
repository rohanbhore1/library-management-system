import { Request, Response, NextFunction } from 'express';
import { AppError } from '../utils/errors';
import { ERROR_CODES } from '../constants';

// Centralised error handler — all errors funnel through here so the response
// shape is always consistent regardless of where in the stack the error originated.
//
// Express identifies this as an error handler by the 4-argument signature.
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void {
  // Known application errors — we have a code, status, and helpful message
  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      success: false,
      error: {
        code: err.code,
        message: err.message,
        ...(err.details !== undefined && { details: err.details }),
      },
    });
    return;
  }

  // Zod validation errors bubble up from validateRequest middleware
  // with a shape we can inspect
  if (err && typeof err === 'object' && 'name' in err && (err as { name: string }).name === 'ZodError') {
    res.status(400).json({
      success: false,
      error: {
        code: ERROR_CODES.VALIDATION_ERROR,
        message: 'Request validation failed',
        details: (err as unknown as { errors: unknown }).errors,
      },
    });
    return;
  }

  // Unexpected errors — log the full error but return a safe message to the client.
  // We never leak stack traces or internal details in production.
  console.error('Unhandled error:', err);

  res.status(500).json({
    success: false,
    error: {
      code: ERROR_CODES.INTERNAL_ERROR,
      message: 'An unexpected error occurred. Please try again.',
    },
  });
}
