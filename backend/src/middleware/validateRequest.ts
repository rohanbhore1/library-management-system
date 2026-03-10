import { Request, Response, NextFunction } from 'express';
import { ZodSchema, ZodError } from 'zod';
import { ValidationError } from '../utils/errors';

// Wraps a Zod schema into Express middleware.
// Validates req.body and attaches the parsed (typed) result back to req.body.
// Throws a ValidationError on failure, caught by errorHandler.
export function validateBody<T>(schema: ZodSchema<T>) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    try {
      req.body = schema.parse(req.body) as typeof req.body;
      next();
    } catch (err) {
      if (err instanceof ZodError) {
        // Format Zod's errors into something readable — field path + message
        const details = err.errors.map((issue) => ({
          field: issue.path.join('.'),
          message: issue.message,
        }));
        next(new ValidationError('Request validation failed', details));
      } else {
        next(err);
      }
    }
  };
}
