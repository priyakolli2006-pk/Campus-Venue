import * as fnLogger from 'firebase-functions/logger';

export const logger = {
  info: (message: string, meta?: Record<string, unknown>) => {
    fnLogger.info(message, meta);
  },
  warn: (message: string, meta?: Record<string, unknown>) => {
    fnLogger.warn(message, meta);
  },
  error: (message: string, error?: unknown, meta?: Record<string, unknown>) => {
    const details =
      error instanceof Error
        ? { errorName: error.name, errorMessage: error.message }
        : error !== undefined
        ? { error: String(error) }
        : undefined;
    fnLogger.error(message, { ...meta, ...details });
  },
};
