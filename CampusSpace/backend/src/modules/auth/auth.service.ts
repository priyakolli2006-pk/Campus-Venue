import { AUTH_MESSAGES, mapFirebaseAuthError } from '../../config/authMessages';
import { COLLECTIONS } from '../../config/constants';
import { getAdminAuth, getDb } from '../../config/firebase';
import { AppError, Errors } from '../../shared/errors/AppError';
import type { UserAccount, UserRole } from '../../shared/types/models';
import { cleanString, normalizeCode, normalizeEmail } from '../../shared/utils/sanitize';
import { appendAuditLog } from '../auditLogs/auditLogs.service';
import { createNotification } from '../notifications/notifications.service';

export interface RegisterUserInput {
  fullName: string;
  email: string;
  password: string;
  confirmPassword: string;
  role: string;
  identifier: string;
  department: string;
  phone?: string;
  designation?: string;
}

/**
 * Self-registration endpoint.
 * SECURITY: Rejects any attempt to self-assign 'admin' or 'superadmin'.
 */
export async function registerUserAccount(
  input: RegisterUserInput
): Promise<{ user: UserAccount; message: string }> {
  const requestedRole = input.role.trim().toLowerCase();
  if (requestedRole !== 'student' && requestedRole !== 'faculty') {
    throw Errors.forbidden('Self-registration is restricted to Student and Faculty accounts.');
  }
  const role: UserRole = requestedRole;

  const email = normalizeEmail(input.email);
  const identifier = normalizeCode(input.identifier);
  const db = getDb();
  const auth = getAdminAuth();

  // Check duplicate identifier in Firestore
  const existingIdSnap = await db
    .collection(COLLECTIONS.USERS)
    .where('identifier', '==', identifier)
    .limit(1)
    .get();
  if (!existingIdSnap.empty) {
    throw Errors.conflict('This institutional ID is already registered.', 'IDENTIFIER_EXISTS');
  }

  let uid: string;
  try {
    const authUser = await auth.createUser({
      email,
      password: input.password,
      displayName: cleanString(input.fullName),
      emailVerified: false,
      disabled: false,
    });
    uid = authUser.uid;
  } catch (err: unknown) {
    const code = (err as { code?: string })?.code || '';
    const mapped = mapFirebaseAuthError(code);
    throw new AppError(mapped.code, mapped.message, 'already-exists', 400);
  }

  try {
    // Assign Custom Claims server-side only
    await auth.setCustomUserClaims(uid, { role });

    const now = new Date().toISOString();
    const userDoc: UserAccount = {
      id: uid,
      role,
      fullName: cleanString(input.fullName),
      email,
      identifier,
      department: cleanString(input.department),
      verified: false,
      active: true,
      emailVerified: false,
      phone: input.phone ? cleanString(input.phone) : undefined,
      designation: input.designation ? cleanString(input.designation) : undefined,
      createdAt: now,
      updatedAt: now,
    };

    await db.collection(COLLECTIONS.USERS).doc(uid).set(userDoc);

    await Promise.all([
      createNotification({
        userId: uid,
        targetRoles: [role],
        title: 'Welcome to CampusSpace',
        message: `Your ${role} account (${identifier}) has been created and is pending institutional verification.`,
        type: 'success',
        notificationType: 'REGISTRATION',
        relatedEntityId: uid,
        dedupeKey: `reg_welcome_${uid}`,
      }),
      createNotification({
        targetRoles: ['admin', 'superadmin'],
        title: 'New User Pending Verification',
        message: `${userDoc.fullName} (${role}, ${identifier}) registered under ${userDoc.department}.`,
        type: 'info',
        notificationType: 'ACCOUNT_STATUS_CHANGED',
        relatedEntityId: uid,
        dedupeKey: `reg_admin_${uid}`,
      }),
      appendAuditLog({
        actorId: uid,
        actorName: userDoc.fullName,
        actorRole: role,
        action: 'USER_REGISTERED',
        target: `${userDoc.fullName} (${identifier})`,
        affectedCollection: COLLECTIONS.USERS,
        affectedDocumentId: uid,
        details: `Self-registered as ${role} in ${userDoc.department}.`,
        updatedValues: { role, department: userDoc.department, verified: false },
      }),
    ]);

    return { user: userDoc, message: AUTH_MESSAGES.REGISTER_SUCCESS };
  } catch (err) {
    // Roll back Auth user if Firestore creation fails to avoid orphan accounts
    await auth.deleteUser(uid).catch(() => undefined);
    throw err;
  }
}

export async function resolveEmailByIdentifier(
  identifier: string,
  role: UserRole
): Promise<{ email: string }> {
  const normalized = normalizeCode(identifier);
  const snap = await getDb()
    .collection(COLLECTIONS.USERS)
    .where('identifier', '==', normalized)
    .where('role', '==', role)
    .limit(1)
    .get();

  if (snap.empty) {
    throw new AppError('AUTH_USER_NOT_FOUND', AUTH_MESSAGES.USER_NOT_FOUND, 'not-found', 404);
  }

  const user = snap.docs[0].data() as UserAccount;
  if (!user.active) {
    throw Errors.forbidden(AUTH_MESSAGES.ACCOUNT_DISABLED);
  }

  return { email: user.email };
}

export async function validateAndSyncSession(uid: string): Promise<UserAccount> {
  const auth = getAdminAuth();
  const db = getDb();

  let authRecord;
  try {
    authRecord = await auth.getUser(uid);
  } catch {
    throw Errors.sessionExpired();
  }

  if (authRecord.disabled) {
    throw Errors.forbidden(AUTH_MESSAGES.ACCOUNT_DISABLED);
  }

  const ref = db.collection(COLLECTIONS.USERS).doc(uid);
  const snap = await ref.get();
  if (!snap.exists) {
    throw Errors.sessionExpired();
  }

  const user = snap.data() as UserAccount;
  if (!user.active) {
    throw Errors.forbidden(AUTH_MESSAGES.ACCOUNT_DISABLED);
  }

  const now = new Date().toISOString();
  const updates: Partial<UserAccount> = {
    lastLoginAt: now,
    emailVerified: authRecord.emailVerified,
    updatedAt: now,
  };
  await ref.update(updates);

  return { ...user, ...updates };
}
