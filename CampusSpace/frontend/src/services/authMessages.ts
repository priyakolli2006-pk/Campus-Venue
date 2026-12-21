/**
 * Exact verbatim authentication messages required by CampusSpace.
 * These are ephemeral toast notifications and MUST NOT be stored in Firestore notifications.
 */
export const AUTH_MESSAGES = {
  LOGIN_SUCCESS: '✅ Login successful! Welcome back.',
  WRONG_PASSWORD: '❌ Incorrect password. Please try again.',
  USER_NOT_FOUND: '❌ No account found with this email.',
  EMPTY_EMAIL: '⚠️ Please enter your email address.',
  EMPTY_PASSWORD: '⚠️ Please enter your password.',
  INVALID_EMAIL: '⚠️ Please enter a valid email address.',
  REGISTER_SUCCESS: '✅ Account created successfully!',
  EMAIL_ALREADY_EXISTS: '❌ This email is already registered.',
  PASSWORD_TOO_SHORT: '⚠️ Password must contain at least 8 characters.',
  PASSWORD_MISMATCH: '❌ Passwords do not match.',
  LOGOUT_SUCCESS: '✅ You have logged out successfully.',
  SESSION_EXPIRED: '⚠️ Your session has expired. Please log in again.',
  ACCOUNT_DISABLED: '❌ Your account has been deactivated. Please contact the administrator.',
  TOO_MANY_REQUESTS: '⚠️ Too many attempts. Please wait a moment and try again.',
  NETWORK_ERROR: '❌ Network error. Please check your connection and try again.',
  UNKNOWN_ERROR: '❌ Authentication failed. Please try again.',
} as const;

export const AUTH_LOADING_MESSAGES = {
  SIGNING_IN: 'Signing in...',
  CREATING_ACCOUNT: 'Creating your account...',
  LOGGING_OUT: 'Logging out...',
} as const;

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function isValidEmailFormat(value: string): boolean {
  return EMAIL_REGEX.test(value.trim());
}

export function mapFirebaseAuthError(error: unknown): string {
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code?: unknown }).code || '')
      : '';

  switch (code) {
    case 'auth/invalid-email':
      return AUTH_MESSAGES.INVALID_EMAIL;
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
      return AUTH_MESSAGES.WRONG_PASSWORD;
    case 'auth/user-not-found':
    case 'functions/not-found':
      return AUTH_MESSAGES.USER_NOT_FOUND;
    case 'auth/email-already-in-use':
    case 'auth/email-already-exists':
      return AUTH_MESSAGES.EMAIL_ALREADY_EXISTS;
    case 'auth/weak-password':
      return AUTH_MESSAGES.PASSWORD_TOO_SHORT;
    case 'auth/id-token-expired':
    case 'auth/user-token-expired':
    case 'auth/id-token-revoked':
      return AUTH_MESSAGES.SESSION_EXPIRED;
    case 'auth/user-disabled':
    case 'functions/permission-denied':
      return AUTH_MESSAGES.ACCOUNT_DISABLED;
    case 'auth/too-many-requests':
      return AUTH_MESSAGES.TOO_MANY_REQUESTS;
    case 'auth/network-request-failed':
      return AUTH_MESSAGES.NETWORK_ERROR;
    default: {
      if (typeof error === 'object' && error !== null && 'message' in error) {
        const msg = String((error as { message?: unknown }).message || '');
        if (
          msg === AUTH_MESSAGES.WRONG_PASSWORD ||
          msg === AUTH_MESSAGES.USER_NOT_FOUND ||
          msg === AUTH_MESSAGES.EMPTY_EMAIL ||
          msg === AUTH_MESSAGES.EMPTY_PASSWORD ||
          msg === AUTH_MESSAGES.INVALID_EMAIL ||
          msg === AUTH_MESSAGES.EMAIL_ALREADY_EXISTS ||
          msg === AUTH_MESSAGES.PASSWORD_TOO_SHORT ||
          msg === AUTH_MESSAGES.PASSWORD_MISMATCH ||
          msg === AUTH_MESSAGES.SESSION_EXPIRED ||
          msg === AUTH_MESSAGES.ACCOUNT_DISABLED
        ) {
          return msg;
        }
      }
      return AUTH_MESSAGES.UNKNOWN_ERROR;
    }
  }
}
