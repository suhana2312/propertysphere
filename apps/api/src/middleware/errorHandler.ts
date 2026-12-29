import { NextFunction, Request, Response } from 'express';
import { ZodError } from 'zod';

export class AppError extends Error {
  constructor(
    public readonly statusCode: number,
    public readonly code: string,
    message: string
  ) {
    super(message);
  }
}

export function errorHandler(
  err: unknown,
  req: Request,
  res: Response,
  _next: NextFunction
) {
  if (err instanceof ZodError) {
    return res.status(400).json({
      error: 'validation_error',
      message: 'Request validation failed.',
      details: err.errors.map((e) => ({ path: e.path.join('.'), message: e.message })),
      requestId: req.requestId,
    });
  }

  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      error: err.code,
      message: err.message,
      requestId: req.requestId,
    });
  }

  // PostgreSQL exclusion constraint violation (overlapping active leases)
  const pgErr = err as { code?: string; constraint?: string };
  if (pgErr?.code === '23P01') {
    return res.status(409).json({
      error: 'lease_overlap_conflict',
      message: 'Unit already has an overlapping active or ready-for-activation lease.',
      requestId: req.requestId,
    });
  }
  if (pgErr?.code === '23505') {
    return res.status(409).json({
      error: 'duplicate_record',
      message: 'A conflicting record already exists.',
      requestId: req.requestId,
    });
  }

  return res.status(500).json({
    error: 'internal_server_error',
    message: 'An unexpected error occurred.',
    requestId: req.requestId,
  });
}
