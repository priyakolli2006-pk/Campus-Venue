import { HttpsError, type FunctionsErrorCode } from 'firebase-functions/v2/https';

export class AppError extends Error {
  public readonly code: string;
  public readonly httpCode: FunctionsErrorCode;
  public readonly statusCode: number;

  constructor(
    code: string,
    message: string,
    httpCode: FunctionsErrorCode = 'invalid-argument',
    statusCode = 400
  ) {
    super(message);
    this.name = 'AppError';
    this.code = code;
    this.httpCode = httpCode;
    this.statusCode = statusCode;
    Object.setPrototypeOf(this, AppError.prototype);
  }
}

export function isAppError(err: unknown): err is AppError {
  return err instanceof AppError;
}

export function toHttpsError(err: unknown): HttpsError {
  if (err instanceof HttpsError) return err;
  if (isAppError(err)) {
    return new HttpsError(err.httpCode, err.message, {
      success: false,
      message: err.message,
      code: err.code,
    });
  }
  return new HttpsError('internal', 'An unexpected server error occurred. Please try again.', {
    success: false,
    message: 'An unexpected server error occurred. Please try again.',
    code: 'INTERNAL_ERROR',
  });
}

export const Errors = {
  unauthenticated: (message = 'Please log in to continue.') =>
    new AppError('UNAUTHORIZED', message, 'unauthenticated', 401),
  sessionExpired: (message = '⚠️ Your session has expired. Please log in again.') =>
    new AppError('AUTH_SESSION_EXPIRED', message, 'unauthenticated', 401),
  forbidden: (message = 'You do not have permission to perform this action.') =>
    new AppError('PERMISSION_DENIED', message, 'permission-denied', 403),
  notFound: (entity = 'Resource') =>
    new AppError('NOT_FOUND', `${entity} not found.`, 'not-found', 404),
  conflict: (message: string, code = 'CONFLICT') =>
    new AppError(code, message, 'already-exists', 409),
  bookingConflict: (message = 'This venue is already booked for the selected time.') =>
    new AppError('BOOKING_CONFLICT', message, 'failed-precondition', 409),
  venueUnavailable: (message = 'This venue is currently unavailable for booking.') =>
    new AppError('VENUE_UNAVAILABLE', message, 'failed-precondition', 400),
  invalidInput: (message: string, code = 'INVALID_INPUT') =>
    new AppError(code, message, 'invalid-argument', 400),
  rateLimited: (message = 'Too many requests. Please wait a moment and try again.') =>
    new AppError('RATE_LIMITED', message, 'resource-exhausted', 429),
} as const;
