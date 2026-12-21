import crypto from 'crypto';
import { COLLECTIONS } from '../../config/constants';
import { getAdminAuth, getDb } from '../../config/firebase';
import {
  INITIAL_SUPER_ADMIN_DEFAULTS,
  SUPER_ADMIN_PERMISSIONS,
  SUPER_ADMIN_ROLE_PERMISSION_DOC,
} from '../../config/permissions';
import { Errors } from '../../shared/errors/AppError';
import type { UserAccount } from '../../shared/types/models';
import { appendAuditLog } from '../auditLogs/auditLogs.service';

export interface ProvisionSuperAdminResult {
  uid: string;
  fullName: string;
  email: string;
  loginId: string;
  role: 'SUPER_ADMIN';
  accountStatus: 'ACTIVE';
  emailVerified: true;
  department: string;
  mustChangePassword: true;
  permissions: string[];
  firestorePath: string;
  temporaryPassword: string;
  createdAt: string;
}

/**
 * Generates a cryptographically strong, unique temporary password (20 chars)
 * guaranteed to include uppercase, lowercase, digits, and symbols.
 * Never hardcoded or persisted in source code / Firestore / logs.
 */
export function generateStrongTemporaryPassword(length = 20): string {
  const upper = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  const lower = 'abcdefghijkmnopqrstuvwxyz';
  const digits = '23456789';
  const symbols = '!@#$%^&*-_+=';
  const all = upper + lower + digits + symbols;

  const pick = (charset: string) => charset[crypto.randomInt(0, charset.length)];
  const chars = [pick(upper), pick(lower), pick(digits), pick(symbols)];
  while (chars.length < Math.max(16, length)) {
    chars.push(pick(all));
  }

  // Fisher-Yates shuffle using CSPRNG
  for (let i = chars.length - 1; i > 0; i--) {
    const j = crypto.randomInt(0, i + 1);
    const tmp = chars[i];
    chars[i] = chars[j];
    chars[j] = tmp;
  }
  return chars.join('');
}

/**
 * Constant-time secret check for the protected one-time provisioning endpoint.
 */
export function verifySetupSecret(provided: string | undefined): boolean {
  const expected = process.env.INITIAL_SETUP_SECRET;
  if (!expected || !provided) return false;
  const a = Buffer.from(provided, 'utf8');
  const b = Buffer.from(expected, 'utf8');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

/**
 * Checks whether an initial Super Admin account already exists in Firestore or Firebase Auth.
 */
export async function findExistingSuperAdmin(): Promise<{ uid: string; email: string } | null> {
  const db = getDb();
  const auth = getAdminAuth();

  const [roleSnapUpper, roleSnapLower, loginIdSnap, identifierSnap, emailSnap] = await Promise.all([
    db.collection(COLLECTIONS.USERS).where('role', '==', INITIAL_SUPER_ADMIN_DEFAULTS.ROLE_DISPLAY).limit(1).get(),
    db.collection(COLLECTIONS.USERS).where('role', '==', INITIAL_SUPER_ADMIN_DEFAULTS.ROLE_CLAIM).limit(1).get(),
    db.collection(COLLECTIONS.USERS).where('loginId', '==', INITIAL_SUPER_ADMIN_DEFAULTS.LOGIN_ID).limit(1).get(),
    db.collection(COLLECTIONS.USERS).where('identifier', '==', INITIAL_SUPER_ADMIN_DEFAULTS.LOGIN_ID).limit(1).get(),
    db.collection(COLLECTIONS.USERS).where('email', '==', INITIAL_SUPER_ADMIN_DEFAULTS.EMAIL).limit(1).get(),
  ]);

  const hit =
    roleSnapUpper.docs[0] ||
    roleSnapLower.docs[0] ||
    loginIdSnap.docs[0] ||
    identifierSnap.docs[0] ||
    emailSnap.docs[0];

  if (hit) {
    const data = hit.data() as Partial<UserAccount>;
    return { uid: data.uid || hit.id, email: data.email || INITIAL_SUPER_ADMIN_DEFAULTS.EMAIL };
  }

  try {
    const authUser = await auth.getUserByEmail(INITIAL_SUPER_ADMIN_DEFAULTS.EMAIL);
    return { uid: authUser.uid, email: authUser.email || INITIAL_SUPER_ADMIN_DEFAULTS.EMAIL };
  } catch {
    return null;
  }
}

/**
 * Secure one-time initial Super Admin provisioning.
 * - Prevents duplicate Super Admin accounts.
 * - Generates a strong temporary password dynamically (never stored in Firestore or audit logs).
 * - Assigns server-side Custom Claims and writes full Firestore profile + permissions + audit log.
 * - Rolls back Auth user if Firestore persistence fails.
 */
export async function provisionInitialSuperAdmin(actorLabel = 'One-Time Setup Process'): Promise<ProvisionSuperAdminResult> {
  const existing = await findExistingSuperAdmin();
  if (existing) {
    throw Errors.conflict(
      'Initial Super Admin account already exists. Duplicate provisioning is blocked.',
      'SUPER_ADMIN_ALREADY_EXISTS'
    );
  }

  const temporaryPassword = generateStrongTemporaryPassword(20);
  const auth = getAdminAuth();
  const db = getDb();

  const authUser = await auth.createUser({
    email: INITIAL_SUPER_ADMIN_DEFAULTS.EMAIL,
    password: temporaryPassword,
    displayName: INITIAL_SUPER_ADMIN_DEFAULTS.FULL_NAME,
    emailVerified: true,
    disabled: false,
  });

  const uid = authUser.uid;
  const now = new Date().toISOString();

  try {
    // Set authoritative Custom Claims (keep 'superadmin' for existing rules & include roleCode + mustChangePassword)
    await auth.setCustomUserClaims(uid, {
      role: INITIAL_SUPER_ADMIN_DEFAULTS.ROLE_CLAIM,
      roleCode: INITIAL_SUPER_ADMIN_DEFAULTS.ROLE_DISPLAY,
      mustChangePassword: true,
    });

    const superAdminDoc: UserAccount = {
      id: uid,
      uid,
      fullName: INITIAL_SUPER_ADMIN_DEFAULTS.FULL_NAME,
      email: INITIAL_SUPER_ADMIN_DEFAULTS.EMAIL,
      loginId: INITIAL_SUPER_ADMIN_DEFAULTS.LOGIN_ID,
      identifier: INITIAL_SUPER_ADMIN_DEFAULTS.LOGIN_ID,
      role: INITIAL_SUPER_ADMIN_DEFAULTS.ROLE_DISPLAY,
      accountStatus: INITIAL_SUPER_ADMIN_DEFAULTS.ACCOUNT_STATUS,
      active: true,
      verified: true,
      emailVerified: true,
      department: INITIAL_SUPER_ADMIN_DEFAULTS.DEPARTMENT,
      mustChangePassword: true,
      permissions: [...SUPER_ADMIN_PERMISSIONS],
      designation: 'Chief System Administrator',
      createdAt: now,
      updatedAt: now,
      lastLoginAt: null,
    };

    await Promise.all([
      db.collection(COLLECTIONS.USERS).doc(uid).set(superAdminDoc),
      db.collection(COLLECTIONS.PERMISSIONS).doc('superadmin').set({
        ...SUPER_ADMIN_ROLE_PERMISSION_DOC,
        updatedAt: now,
        updatedBy: actorLabel,
      }),
    ]);

    // Audit log NEVER contains passwords or secrets
    await appendAuditLog({
      actorId: 'system-setup',
      actorName: actorLabel,
      actorRole: 'superadmin',
      action: 'INITIAL_SUPER_ADMIN_PROVISIONED',
      target: `${superAdminDoc.fullName} (${superAdminDoc.loginId})`,
      affectedCollection: COLLECTIONS.USERS,
      affectedDocumentId: uid,
      details: 'Provisioned initial platform Super Admin account with full permissions and first-login password change enforced.',
      updatedValues: {
        uid,
        email: superAdminDoc.email,
        loginId: superAdminDoc.loginId,
        role: superAdminDoc.role,
        accountStatus: superAdminDoc.accountStatus,
        emailVerified: true,
        department: superAdminDoc.department,
        mustChangePassword: true,
        permissionCount: SUPER_ADMIN_PERMISSIONS.length,
      },
    });

    return {
      uid,
      fullName: superAdminDoc.fullName,
      email: superAdminDoc.email,
      loginId: superAdminDoc.loginId!,
      role: 'SUPER_ADMIN',
      accountStatus: 'ACTIVE',
      emailVerified: true,
      department: superAdminDoc.department,
      mustChangePassword: true,
      permissions: [...SUPER_ADMIN_PERMISSIONS],
      firestorePath: `${COLLECTIONS.USERS}/${uid}`,
      temporaryPassword,
      createdAt: now,
    };
  } catch (err) {
    // Roll back Auth user if Firestore write fails so no orphaned privileged account remains
    await auth.deleteUser(uid).catch(() => undefined);
    throw err;
  }
}
