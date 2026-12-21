import crypto from 'crypto';
import { AUTH_MESSAGES, mapFirebaseAuthError } from '../../config/authMessages';
import { COLLECTIONS } from '../../config/constants';
import { getAdminAuth, getDb } from '../../config/firebase';
import { AppError, Errors } from '../../shared/errors/AppError';
import type { AuthContextUser, UserAccount, UserRole } from '../../shared/types/models';
import { cleanString, normalizeCode, normalizeEmail } from '../../shared/utils/sanitize';
import { appendAuditLog } from '../auditLogs/auditLogs.service';
import { createNotification } from '../notifications/notifications.service';
import { isSuperAdminRole, normalizeRole } from '../../middleware/auth';

export async function listUsers(params: {
  search?: string;
  role?: UserRole;
  department?: string;
  active?: boolean;
  verified?: boolean;
  page?: number;
  pageSize?: number;
}): Promise<{ items: UserAccount[]; total: number; totalPages: number }> {
  let query: FirebaseFirestore.Query = getDb().collection(COLLECTIONS.USERS);
  if (params.role) query = query.where('role', '==', params.role);
  if (params.active !== undefined) query = query.where('active', '==', params.active);

  const snap = await query.limit(500).get();
  let items = snap.docs.map((d) => d.data() as UserAccount);

  if (params.department) {
    items = items.filter((u) => u.department === params.department);
  }
  if (params.verified !== undefined) {
    items = items.filter((u) => u.verified === params.verified);
  }
  if (params.search) {
    const q = params.search.toLowerCase();
    items = items.filter(
      (u) =>
        u.fullName.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.identifier.toLowerCase().includes(q) ||
        u.department.toLowerCase().includes(q)
    );
  }

  items.sort((a, b) => a.fullName.localeCompare(b.fullName));

  const page = Math.max(1, params.page || 1);
  const pageSize = Math.min(100, Math.max(1, params.pageSize || 20));
  const total = items.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  return {
    items: items.slice((page - 1) * pageSize, page * pageSize),
    total,
    totalPages,
  };
}

export async function updateOwnProfile(
  caller: AuthContextUser,
  updates: Partial<Pick<UserAccount, 'fullName' | 'phone' | 'designation' | 'photoUrl'>>
): Promise<UserAccount> {
  const ref = getDb().collection(COLLECTIONS.USERS).doc(caller.uid);
  const snap = await ref.get();
  if (!snap.exists) throw Errors.notFound('User');

  const safeUpdates: Partial<UserAccount> = {
    updatedAt: new Date().toISOString(),
  };
  if (updates.fullName !== undefined) safeUpdates.fullName = cleanString(updates.fullName);
  if (updates.phone !== undefined) safeUpdates.phone = cleanString(updates.phone);
  if (updates.designation !== undefined) safeUpdates.designation = cleanString(updates.designation);
  if (updates.photoUrl !== undefined) safeUpdates.photoUrl = updates.photoUrl;

  await ref.update(safeUpdates);
  if (safeUpdates.fullName) {
    await getAdminAuth()
      .updateUser(caller.uid, { displayName: safeUpdates.fullName })
      .catch(() => undefined);
  }

  const next = { ...(snap.data() as UserAccount), ...safeUpdates };
  return next;
}

export async function setUserVerification(
  targetUserId: string,
  verified: boolean,
  actor: AuthContextUser
): Promise<UserAccount> {
  const ref = getDb().collection(COLLECTIONS.USERS).doc(targetUserId);
  const snap = await ref.get();
  if (!snap.exists) throw Errors.notFound('User');

  const target = snap.data() as UserAccount;
  const targetRole = normalizeRole(target.role) || 'student';
  if (actor.role === 'admin' && (targetRole === 'admin' || targetRole === 'superadmin')) {
    throw Errors.forbidden('Admins can only verify student and faculty accounts.');
  }

  const now = new Date().toISOString();
  await ref.update({ verified, updatedAt: now });

  await Promise.all([
    createNotification({
      userId: targetUserId,
      targetRoles: [targetRole],
      title: verified ? 'Account Verified' : 'Account Verification Revoked',
      message: verified
        ? 'Your CampusSpace institutional account has been verified.'
        : 'Your account verification status was revoked by administration.',
      type: verified ? 'success' : 'warning',
      notificationType: 'ACCOUNT_STATUS_CHANGED',
      relatedEntityId: targetUserId,
    }),
    appendAuditLog({
      actorId: actor.uid,
      actorName: actor.fullName,
      actorRole: actor.role,
      action: verified ? 'VERIFIED_USER' : 'UNVERIFIED_USER',
      target: `${target.fullName} (${target.identifier})`,
      affectedCollection: COLLECTIONS.USERS,
      affectedDocumentId: targetUserId,
      details: `Set verified=${verified}.`,
      previousValues: { verified: target.verified },
      updatedValues: { verified },
    }),
  ]);

  return { ...target, verified, updatedAt: now };
}

export async function setUserActiveStatus(
  targetUserId: string,
  active: boolean,
  actor: AuthContextUser,
  reason?: string
): Promise<UserAccount> {
  if (targetUserId === actor.uid && !active) {
    throw Errors.invalidInput('You cannot deactivate your own account.');
  }

  const db = getDb();
  const ref = db.collection(COLLECTIONS.USERS).doc(targetUserId);
  const snap = await ref.get();
  if (!snap.exists) throw Errors.notFound('User');

  const target = snap.data() as UserAccount;
  const targetRole = normalizeRole(target.role) || 'student';
  if (actor.role === 'admin' && (targetRole === 'admin' || targetRole === 'superadmin')) {
    throw Errors.forbidden('Only Super Admin can suspend or reactivate admin accounts.');
  }

  if (isSuperAdminRole(target.role) && !active) {
    const [lower, upper] = await Promise.all([
      db.collection(COLLECTIONS.USERS).where('role', '==', 'superadmin').where('active', '==', true).get(),
      db.collection(COLLECTIONS.USERS).where('role', '==', 'SUPER_ADMIN').where('active', '==', true).get(),
    ]);
    const uniqueIds = new Set([...lower.docs.map((d) => d.id), ...upper.docs.map((d) => d.id)]);
    if (uniqueIds.size <= 1) {
      throw Errors.invalidInput('Cannot deactivate the last active Super Admin account.');
    }
  }

  const now = new Date().toISOString();
  await ref.update({
    active,
    accountStatus: active ? 'ACTIVE' : 'INACTIVE',
    updatedAt: now,
  });
  const auth = getAdminAuth();
  await auth.updateUser(targetUserId, { disabled: !active }).catch(() => undefined);
  if (!active) {
    await auth.revokeRefreshTokens(targetUserId).catch(() => undefined);
  }

  await Promise.all([
    createNotification({
      userId: targetUserId,
      targetRoles: [targetRole],
      title: active ? 'Account Reactivated' : 'Account Deactivated',
      message: active
        ? 'Your CampusSpace account has been reactivated.'
        : `Your account has been deactivated.${reason ? ` Reason: ${reason}` : ''}`,
      type: active ? 'success' : 'error',
      notificationType: 'ACCOUNT_STATUS_CHANGED',
      relatedEntityId: targetUserId,
    }),
    appendAuditLog({
      actorId: actor.uid,
      actorName: actor.fullName,
      actorRole: actor.role,
      action: active ? 'ACTIVATED_USER' : 'DEACTIVATED_USER',
      target: `${target.fullName} (${target.identifier})`,
      affectedCollection: COLLECTIONS.USERS,
      affectedDocumentId: targetUserId,
      details: reason || `Set active=${active}.`,
      previousValues: { active: target.active },
      updatedValues: { active },
    }),
  ]);

  return { ...target, active, updatedAt: now };
}

export async function assignUserRole(
  targetUserId: string,
  role: UserRole,
  actor: AuthContextUser
): Promise<UserAccount> {
  const db = getDb();
  const ref = db.collection(COLLECTIONS.USERS).doc(targetUserId);
  const snap = await ref.get();
  if (!snap.exists) throw Errors.notFound('User');

  const target = snap.data() as UserAccount;
  if (targetUserId === actor.uid && role !== 'superadmin') {
    throw Errors.invalidInput('Super Admin cannot demote their own account.');
  }

  if (isSuperAdminRole(target.role) && role !== 'superadmin') {
    const [lower, upper] = await Promise.all([
      db.collection(COLLECTIONS.USERS).where('role', '==', 'superadmin').where('active', '==', true).get(),
      db.collection(COLLECTIONS.USERS).where('role', '==', 'SUPER_ADMIN').where('active', '==', true).get(),
    ]);
    const uniqueIds = new Set([...lower.docs.map((d) => d.id), ...upper.docs.map((d) => d.id)]);
    if (uniqueIds.size <= 1) {
      throw Errors.invalidInput('Cannot demote the last active Super Admin.');
    }
  }

  const now = new Date().toISOString();
  await getAdminAuth().setCustomUserClaims(targetUserId, { role });
  await getAdminAuth().revokeRefreshTokens(targetUserId).catch(() => undefined);
  await ref.update({ role, updatedAt: now });

  await Promise.all([
    createNotification({
      userId: targetUserId,
      targetRoles: [role],
      title: 'Role Updated',
      message: `Your account role has been updated to ${role}. Please sign in again to refresh permissions.`,
      type: 'info',
      notificationType: 'ACCOUNT_STATUS_CHANGED',
      relatedEntityId: targetUserId,
    }),
    appendAuditLog({
      actorId: actor.uid,
      actorName: actor.fullName,
      actorRole: actor.role,
      action: 'CHANGED_USER_ROLE',
      target: `${target.fullName} (${target.identifier})`,
      affectedCollection: COLLECTIONS.USERS,
      affectedDocumentId: targetUserId,
      details: `Changed role from ${target.role} to ${role}.`,
      previousValues: { role: target.role },
      updatedValues: { role },
    }),
  ]);

  return { ...target, role, updatedAt: now };
}

export async function assignUserDepartment(
  targetUserId: string,
  department: string,
  actor: AuthContextUser
): Promise<UserAccount> {
  const ref = getDb().collection(COLLECTIONS.USERS).doc(targetUserId);
  const snap = await ref.get();
  if (!snap.exists) throw Errors.notFound('User');

  const target = snap.data() as UserAccount;
  const now = new Date().toISOString();
  const cleanDept = cleanString(department);
  await ref.update({ department: cleanDept, updatedAt: now });

  await appendAuditLog({
    actorId: actor.uid,
    actorName: actor.fullName,
    actorRole: actor.role,
    action: 'ASSIGNED_DEPARTMENT',
    target: `${target.fullName} (${target.identifier})`,
    affectedCollection: COLLECTIONS.USERS,
    affectedDocumentId: targetUserId,
    details: `Moved department from ${target.department} to ${cleanDept}.`,
    previousValues: { department: target.department },
    updatedValues: { department: cleanDept },
  });

  return { ...target, department: cleanDept, updatedAt: now };
}

export async function createAdminAccount(
  data: {
    fullName: string;
    email: string;
    identifier: string;
    department: string;
    phone?: string;
    designation?: string;
    temporaryPassword?: string;
  },
  actor: AuthContextUser
): Promise<UserAccount> {
  const email = normalizeEmail(data.email);
  const identifier = normalizeCode(data.identifier);
  const db = getDb();
  const auth = getAdminAuth();

  const existingId = await db
    .collection(COLLECTIONS.USERS)
    .where('identifier', '==', identifier)
    .limit(1)
    .get();
  if (!existingId.empty) {
    throw Errors.conflict('This Employee ID is already assigned.', 'IDENTIFIER_EXISTS');
  }

  const password = data.temporaryPassword || `CS-${crypto.randomBytes(9).toString('base64url')}`;
  let uid: string;
  try {
    const authUser = await auth.createUser({
      email,
      password,
      displayName: cleanString(data.fullName),
      emailVerified: false,
      disabled: false,
    });
    uid = authUser.uid;
  } catch (err: unknown) {
    const code = (err as { code?: string })?.code || '';
    const mapped = mapFirebaseAuthError(code);
    throw new AppError(mapped.code, mapped.message || AUTH_MESSAGES.UNKNOWN_ERROR, 'already-exists', 400);
  }

  try {
    await auth.setCustomUserClaims(uid, { role: 'admin' });
    const now = new Date().toISOString();
    const adminUser: UserAccount = {
      id: uid,
      role: 'admin',
      fullName: cleanString(data.fullName),
      email,
      identifier,
      department: cleanString(data.department),
      verified: true,
      active: true,
      emailVerified: false,
      phone: data.phone ? cleanString(data.phone) : undefined,
      designation: data.designation ? cleanString(data.designation) : 'Campus Venue Administrator',
      createdAt: now,
      updatedAt: now,
    };

    await db.collection(COLLECTIONS.USERS).doc(uid).set(adminUser);

    await appendAuditLog({
      actorId: actor.uid,
      actorName: actor.fullName,
      actorRole: actor.role,
      action: 'CREATED_ADMIN',
      target: `${adminUser.fullName} (${adminUser.identifier})`,
      affectedCollection: COLLECTIONS.USERS,
      affectedDocumentId: uid,
      details: `Provisioned admin account for ${adminUser.email}.`,
      updatedValues: { role: 'admin', email: adminUser.email, department: adminUser.department },
    });

    return adminUser;
  } catch (err) {
    await auth.deleteUser(uid).catch(() => undefined);
    throw err;
  }
}

export async function deleteUserAccount(
  targetUserId: string,
  actor: AuthContextUser
): Promise<void> {
  if (targetUserId === actor.uid) {
    throw Errors.invalidInput('You cannot delete your own account.');
  }
  const db = getDb();
  const ref = db.collection(COLLECTIONS.USERS).doc(targetUserId);
  const snap = await ref.get();
  if (!snap.exists) throw Errors.notFound('User');

  const target = snap.data() as UserAccount;
  if (isSuperAdminRole(target.role)) {
    const [lower, upper] = await Promise.all([
      db.collection(COLLECTIONS.USERS).where('role', '==', 'superadmin').get(),
      db.collection(COLLECTIONS.USERS).where('role', '==', 'SUPER_ADMIN').get(),
    ]);
    const uniqueIds = new Set([...lower.docs.map((d) => d.id), ...upper.docs.map((d) => d.id)]);
    if (uniqueIds.size <= 1) {
      throw Errors.invalidInput('Cannot delete the last Super Admin account.');
    }
  }

  await getAdminAuth().deleteUser(targetUserId).catch(() => undefined);
  await ref.delete();

  await appendAuditLog({
    actorId: actor.uid,
    actorName: actor.fullName,
    actorRole: actor.role,
    action: 'DELETED_USER',
    target: `${target.fullName} (${target.identifier})`,
    affectedCollection: COLLECTIONS.USERS,
    affectedDocumentId: targetUserId,
    details: `Deleted ${target.role} account.`,
    previousValues: { email: target.email, role: target.role, department: target.department },
  });
}
