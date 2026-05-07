import { ErrorRequestHandler } from 'express';
import { ZodError } from 'zod';
import { AppError } from '../utils/AppError';
import { isProd } from '../config/env';

export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  // Zod validation errors
  if (err instanceof ZodError) {
    res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: err.flatten(),
    });
    return;
  }

  // Application errors
  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      success: false,
      message: err.message,
      details: err.details,
    });
    return;
  }

  // Prisma unique constraint
  if (err?.code === 'P2002') {
    res.status(409).json({
      success: false,
      message: 'A record with the same unique field already exists',
      target: err.meta?.target,
    });
    return;
  }

  // Default
  // eslint-disable-next-line no-console
  console.error('[unhandled error]', err);
  res.status(500).json({
    success: false,
    message: 'Internal Server Error',
    ...(isProd ? {} : { error: err?.message, stack: err?.stack }),
  });
};

export const notFoundHandler = (_req: any, res: any) => {
  res.status(404).json({ success: false, message: 'Route not found' });
};
