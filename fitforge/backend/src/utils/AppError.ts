export class AppError extends Error {
  public readonly statusCode: number;
  public readonly isOperational: boolean;
  public readonly details?: unknown;

  constructor(message: string, statusCode = 500, details?: unknown) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;
    this.details = details;
    Error.captureStackTrace(this, this.constructor);
  }
}

export const NotFound = (msg = 'Resource not found') => new AppError(msg, 404);
export const BadRequest = (msg = 'Bad request', details?: unknown) =>
  new AppError(msg, 400, details);
export const Unauthorized = (msg = 'Unauthorized') => new AppError(msg, 401);
export const Forbidden = (msg = 'Forbidden') => new AppError(msg, 403);
export const Conflict = (msg = 'Conflict') => new AppError(msg, 409);
