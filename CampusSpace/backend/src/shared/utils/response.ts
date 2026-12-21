import { ZodError } from 'zod';
import { onCall, type CallableRequest, type CallableOptions } from 'firebase-functions/v2/https';
import { CAMPUS_DEFAULTS } from '../../config/constants';
import { isAppError, toHttpsError, Errors } from '../errors/AppError';
import { logger } from './logger';

export interface ApiSuccess<T> {
  success: true;
  data: T;
  message?: string;
}

export interface ApiFailure {
  success: false;
  message: string;
  code: string;
}

export type ApiResponse<T> = ApiSuccess<T> | ApiFailure;

export function ok<T>(data: T, message?: string): ApiSuccess<T> {
  return message ? { success: true, data, message } : { success: true, data };
}

export function fail(code: string, message: string): ApiFailure {
  return { success: false, message, code };
}

export function createCallable<TResponse>(
  name: string,
  handler: (request: CallableRequest<unknown>) => Promise<ApiSuccess<TResponse>>,
  options?: Partial<CallableOptions>
) {
  return onCall(
    {
      region: CAMPUS_DEFAULTS.REGION,
      cors: true,
      maxInstances: 10,
      ...options,
    },
    async (request): Promise<ApiSuccess<TResponse>> => {
      try {
        return await handler(request);
      } catch (err) {
        if (err instanceof ZodError) {
          const firstIssue = err.issues[0];
          const msg = firstIssue?.message || 'Please check the submitted fields and try again.';
          throw toHttpsError(Errors.invalidInput(msg));
        }
        if (isAppError(err)) {
          logger.warn(`[${name}] handled error`, {
            code: err.code,
            uid: request.auth?.uid,
          });
          throw toHttpsError(err);
        }
        logger.error(`[${name}] unexpected error`, err, { uid: request.auth?.uid });
        throw toHttpsError(err);
      }
    }
  );
}
