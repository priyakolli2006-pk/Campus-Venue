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
  completeFirstLoginPasswordChange,
  registerUserAccount,
  resolveEmailByIdentifier,
  validateAndSyncSession,
} from './auth.service';
import {
  provisionInitialSuperAdmin,
  verifySetupSecret,
} from './superAdmin.service';
import {
  firstLoginPasswordChangeSchema,
  provisionSuperAdminSchema,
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
  const session = await validateAndSyncSession(caller.uid);
  return ok(session, AUTH_MESSAGES.LOGIN_SUCCESS);
});

export const changeInitialPassword = createCallable('changeInitialPassword', async (request) => {
  const caller = await requireAuth(request);
  const { newPassword } = firstLoginPasswordChangeSchema.parse(request.data);
  const result = await completeFirstLoginPasswordChange(caller.uid, newPassword);
  return ok(result, 'Password updated successfully.');
});

/**
 * Secret-protected, one-time initial Super Admin provisioning callable.
 * Immediately rejects if INITIAL_SETUP_SECRET is unset/invalid OR if a Super Admin already exists.
 */
export const provisionInitialSuperAdminOnce = createCallable(
  'provisionInitialSuperAdminOnce',
  async (request) => {
    const { setupSecret } = provisionSuperAdminSchema.parse(request.data);
    await enforceRateLimit('initial_superadmin_setup', 5, 60 * 60 * 1000);
    if (!verifySetupSecret(setupSecret)) {
      throw Errors.forbidden('Invalid or unconfigured setup authorization.');
    }
    const provisioned = await provisionInitialSuperAdmin('Protected One-Time Setup Endpoint');
    return ok(
      {
        uid: provisioned.uid,
        fullName: provisioned.fullName,
        email: provisioned.email,
        loginId: provisioned.loginId,
        role: provisioned.role,
        accountStatus: provisioned.accountStatus,
        emailVerified: provisioned.emailVerified,
        department: provisioned.department,
        mustChangePassword: provisioned.mustChangePassword,
        permissions: provisioned.permissions,
        firestorePath: provisioned.firestorePath,
        temporaryPassword: provisioned.temporaryPassword,
      },
      'Initial Super Admin account created successfully.'
    );
  }
);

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
