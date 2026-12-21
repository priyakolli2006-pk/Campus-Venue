import { AUTH_MESSAGES, mapFirebaseAuthError } from '../../config/authMessages';
import { COLLECTIONS } from '../../config/constants';
import { getAdminAuth, getDb } from '../../config/firebase';
import { AppError, Errors } from '../../shared/errors/AppError';
import type { UserAccount, UserRole } from '../../shared/types/models';
import { cleanString, normalizeCode, normalizeEmail } from '../../shared/utils/sanitize';
import { normalizeRole } from '../../middleware/auth';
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
 * SECURITY:
 * - Student self-registration is strictly disabled (institutional provisioning only).
 * - Admin, Super Admin, Coordinator, and Maintenance roles cannot be self-assigned.
 */
export async function registerUserAccount(
  input: RegisterUserInput
): Promise<{ user: UserAccount; message: string }> {
  const requestedRole = input.role.trim().toLowerCase();
  if (requestedRole === 'student') {
    throw Errors.forbidden(
      'Student self-registration is disabled. Use your institution-provisioned student record.'
    );
  }
  if (requestedRole !== 'faculty') {
    throw Errors.forbidden(
      'Self-registration is restricted. Privileged accounts must be provisioned by an administrator.'
    );
  }
  const role: UserRole = 'faculty';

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
  role?: UserRole
<<<<<<< Updated upstream
): Promise<{ email: string }> {
  const normalized = normalizeCode(identifier);
  const db = getDb();
=======
): Promise<{ email: string; role: UserRole }> {
  const normalized = normalizeCode(identifier);
  let query = getDb()
    .collection(COLLECTIONS.USERS)
    .where('identifier', '==', normalized);
  if (role) {
    query = query.where('role', '==', role);
  }
  const snap = await query.limit(1).get();
>>>>>>> Stashed changes

  const [byLoginId, byIdentifier] = await Promise.all([
    db.collection(COLLECTIONS.USERS).where('loginId', '==', normalized).limit(5).get(),
    db.collection(COLLECTIONS.USERS).where('identifier', '==', normalized).limit(5).get(),
  ]);

  const docs = [...byLoginId.docs, ...byIdentifier.docs];
  const matchedDoc = docs.find((d) => {
    if (!role) return true;
    const u = d.data() as UserAccount;
    return normalizeRole(u.role) === role;
  });

  if (!matchedDoc) {
    throw new AppError('AUTH_USER_NOT_FOUND', AUTH_MESSAGES.USER_NOT_FOUND, 'not-found', 404);
  }

  const user = matchedDoc.data() as UserAccount;
  if (
    user.active === false ||
    user.accountStatus === 'INACTIVE' ||
    user.accountStatus === 'SUSPENDED'
  ) {
    throw Errors.forbidden(AUTH_MESSAGES.ACCOUNT_DISABLED);
  }

  return { email: user.email, role: user.role };
}

export async function validateAndSyncSession(uid: string): Promise<{
  user: UserAccount;
  mustChangePassword: boolean;
  redirectTo: string;
}> {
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
  if (
    user.active === false ||
    user.accountStatus === 'INACTIVE' ||
    user.accountStatus === 'SUSPENDED'
  ) {
    throw Errors.forbidden(AUTH_MESSAGES.ACCOUNT_DISABLED);
  }

  const role = normalizeRole(authRecord.customClaims?.role) ?? normalizeRole(user.role);
  if (!role) {
    throw Errors.forbidden('Account role is not configured properly.');
  }

  const now = new Date().toISOString();
  const updates: Partial<UserAccount> = {
    lastLoginAt: now,
    emailVerified: authRecord.emailVerified,
    updatedAt: now,
  };
  await ref.update(updates);

  await appendAuditLog({
    actorId: uid,
    actorName: user.fullName,
    actorRole: role,
    action: 'USER_LOGIN',
    target: `${user.fullName} (${user.loginId || user.identifier})`,
    affectedCollection: COLLECTIONS.USERS,
    affectedDocumentId: uid,
    details: `Successful login verified for role ${role}.`,
    updatedValues: { lastLoginAt: now, mustChangePassword: Boolean(user.mustChangePassword) },
  });

  const mustChangePassword = Boolean(user.mustChangePassword);
  return {
    user: { ...user, ...updates },
    mustChangePassword,
    redirectTo: `/${role}`,
  };
}

/**
 * Completes the mandatory first-login password change.
 * Never logs or returns the password value.
 */
export async function completeFirstLoginPasswordChange(
  uid: string,
  newPassword: string
): Promise<{ mustChangePassword: false; updatedAt: string }> {
  const auth = getAdminAuth();
  const db = getDb();
  const ref = db.collection(COLLECTIONS.USERS).doc(uid);
  const snap = await ref.get();
  if (!snap.exists) throw Errors.notFound('User');

  const user = snap.data() as UserAccount;
  const role = normalizeRole(user.role) || 'student';

  await auth.updateUser(uid, { password: newPassword });

  const authRecord = await auth.getUser(uid);
  const existingClaims = (authRecord.customClaims || {}) as Record<string, unknown>;
  await auth.setCustomUserClaims(uid, {
    ...existingClaims,
    mustChangePassword: false,
  });

  const updatedAt = new Date().toISOString();
  await ref.update({
    mustChangePassword: false,
    updatedAt,
  });

  await appendAuditLog({
    actorId: uid,
    actorName: user.fullName,
    actorRole: role,
    action: 'PASSWORD_CHANGED',
    target: `${user.fullName} (${user.loginId || user.identifier})`,
    affectedCollection: COLLECTIONS.USERS,
    affectedDocumentId: uid,
    details: 'User completed mandatory password change.',
    previousValues: { mustChangePassword: Boolean(user.mustChangePassword) },
    updatedValues: { mustChangePassword: false },
  });

  return { mustChangePassword: false, updatedAt };
}
