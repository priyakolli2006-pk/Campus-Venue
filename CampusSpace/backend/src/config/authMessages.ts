/**
 * Exact verbatim authentication messages required by CampusSpace specification.
 * These are ephemeral UI toast messages and MUST NOT be stored in Firestore notifications.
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

/**
 * Maps Firebase Auth error codes to exact user-friendly messages.
 * Never exposes raw Firebase error text or stack traces.
 */
export function mapFirebaseAuthError(errorCode: string): { code: string; message: string } {
  switch (errorCode) {
    case 'auth/invalid-email':
      return { code: 'AUTH_INVALID_EMAIL', message: AUTH_MESSAGES.INVALID_EMAIL };
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
      return { code: 'AUTH_WRONG_PASSWORD', message: AUTH_MESSAGES.WRONG_PASSWORD };
    case 'auth/user-not-found':
      return { code: 'AUTH_USER_NOT_FOUND', message: AUTH_MESSAGES.USER_NOT_FOUND };
    case 'auth/email-already-exists':
    case 'auth/email-already-in-use':
      return { code: 'AUTH_EMAIL_IN_USE', message: AUTH_MESSAGES.EMAIL_ALREADY_EXISTS };
    case 'auth/weak-password':
    case 'auth/invalid-password':
      return { code: 'AUTH_WEAK_PASSWORD', message: AUTH_MESSAGES.PASSWORD_TOO_SHORT };
    case 'auth/id-token-expired':
    case 'auth/user-token-expired':
    case 'auth/session-cookie-expired':
    case 'auth/id-token-revoked':
      return { code: 'AUTH_SESSION_EXPIRED', message: AUTH_MESSAGES.SESSION_EXPIRED };
    case 'auth/user-disabled':
      return { code: 'AUTH_USER_DISABLED', message: AUTH_MESSAGES.ACCOUNT_DISABLED };
    case 'auth/too-many-requests':
      return { code: 'AUTH_RATE_LIMITED', message: AUTH_MESSAGES.TOO_MANY_REQUESTS };
    case 'auth/network-request-failed':
      return { code: 'AUTH_NETWORK_ERROR', message: AUTH_MESSAGES.NETWORK_ERROR };
    default:
      return { code: 'AUTH_UNKNOWN_ERROR', message: AUTH_MESSAGES.UNKNOWN_ERROR };
  }
}
