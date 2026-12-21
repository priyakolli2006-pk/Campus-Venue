import { AUTH_MESSAGES } from '../../config/authMessages';
import { COLLECTIONS } from '../../config/constants';
import { getAdminAuth, getDb } from '../../config/firebase';
import { requireAuth } from '../../middleware/auth';
import { enforceRateLimit } from '../../middleware/rateLimit';
import { Errors } from '../../shared/errors/AppError';
import type { UserAccount } from '../../shared/types/models';
import { createCallable, ok } from '../../shared/utils/response';
import { normalizeCode, normalizeEmail } from '../../shared/utils/sanitize';
import {
  registerUserAccount,
  resolveEmailByIdentifier,
  validateAndSyncSession,
} from './auth.service';
import {
  registerUserSchema,
  requestPasswordResetSchema,
  resolveIdentifierSchema,
} from './auth.validators';

export const registerUser = createCallable('registerUser', async (request) => {
  const input = registerUserSchema.parse(request.data);
  await enforceRateLimit(`register_${normalizeEmail(input.email)}`, 5, 15 * 60 * 1000);
  const result = await registerUserAccount(input);
  return ok(result.user, result.message);
});

export const resolveLoginIdentifier = createCallable(
  'resolveLoginIdentifier',
  async (request) => {
    const input = resolveIdentifierSchema.parse(request.data);
    await enforceRateLimit(`resolve_${normalizeCode(input.identifier)}`, 15, 5 * 60 * 1000);
    const result = await resolveEmailByIdentifier(input.identifier, input.role);
    return ok(result);
  }
);

export const validateSession = createCallable('validateSession', async (request) => {
  const caller = await requireAuth(request);
  const user = await validateAndSyncSession(caller.uid);
  return ok({ user }, AUTH_MESSAGES.LOGIN_SUCCESS);
});

export const syncEmailVerification = createCallable('syncEmailVerification', async (request) => {
  const caller = await requireAuth(request);
  const authRecord = await getAdminAuth().getUser(caller.uid);
  const now = new Date().toISOString();
  await getDb().collection(COLLECTIONS.USERS).doc(caller.uid).update({
    emailVerified: authRecord.emailVerified,
    updatedAt: now,
  });
  return ok({ emailVerified: authRecord.emailVerified });
});

export const verifyPasswordResetEligibility = createCallable(
  'verifyPasswordResetEligibility',
  async (request) => {
    const input = requestPasswordResetSchema.parse(request.data);
    const email = normalizeEmail(input.email);
    await enforceRateLimit(`reset_${email}`, 5, 15 * 60 * 1000);

    const snap = await getDb()
      .collection(COLLECTIONS.USERS)
      .where('email', '==', email)
      .limit(1)
      .get();

    if (snap.empty) {
      throw Errors.invalidInput(AUTH_MESSAGES.USER_NOT_FOUND, 'AUTH_USER_NOT_FOUND');
    }

    const user = snap.docs[0].data() as UserAccount;
    if (input.identifier && normalizeCode(input.identifier) !== user.identifier) {
      throw Errors.invalidInput(
        'The institutional ID does not match this email address.',
        'IDENTIFIER_MISMATCH'
      );
    }

    return ok({ eligible: true, email });
  }
);
