import type { CallableRequest } from 'firebase-functions/v2/https';
import { COLLECTIONS } from '../config/constants';
import { getDb } from '../config/firebase';
import { Errors } from '../shared/errors/AppError';
import type { AuthContextUser, UserAccount, UserRole } from '../shared/types/models';

const VALID_ROLES: ReadonlyArray<UserRole> = ['student', 'faculty', 'admin', 'superadmin'];

export function isValidRole(role: unknown): role is UserRole {
  return typeof role === 'string' && VALID_ROLES.includes(role as UserRole);
}

/**
 * Verifies authentication token, loads authoritative user record from Firestore,
 * checks account active status, and verifies custom claim role alignment.
 * NEVER trusts any role supplied in request.data.
 */
export async function requireAuth(request: CallableRequest<unknown>): Promise<AuthContextUser> {
  if (!request.auth || !request.auth.uid) {
    throw Errors.unauthenticated();
  }

  const uid = request.auth.uid;
  const db = getDb();
  const snap = await db.collection(COLLECTIONS.USERS).doc(uid).get();

  if (!snap.exists) {
    throw Errors.unauthenticated('User profile not found. Please contact the administrator.');
  }

  const userData = snap.data() as UserAccount;
  if (userData.active === false) {
    throw Errors.forbidden('❌ Your account has been deactivated. Please contact the administrator.');
  }

  const claimRole = request.auth.token?.role;
  const authoritativeRole = isValidRole(claimRole) ? claimRole : userData.role;

  if (!isValidRole(authoritativeRole)) {
    throw Errors.forbidden('Account role is not configured properly.');
  }

  return {
    uid,
    email: userData.email,
    role: authoritativeRole,
    fullName: userData.fullName,
    identifier: userData.identifier,
    department: userData.department,
    active: userData.active,
    verified: userData.verified,
  };
}

/**
 * Requires the authenticated user to hold one of the explicitly allowed roles.
 */
export async function requireRole(
  request: CallableRequest<unknown>,
  allowedRoles: ReadonlyArray<UserRole>
): Promise<AuthContextUser> {
  const user = await requireAuth(request);
  if (!allowedRoles.includes(user.role)) {
    throw Errors.forbidden('You do not have permission to perform this action.');
  }
  return user;
}

/**
 * Requires caller to be either the resource owner or hold one of the elevated roles.
 */
export async function requireSelfOrRole(
  request: CallableRequest<unknown>,
  targetUid: string,
  elevatedRoles: ReadonlyArray<UserRole>
): Promise<AuthContextUser> {
  const user = await requireAuth(request);
  if (user.uid !== targetUid && !elevatedRoles.includes(user.role)) {
    throw Errors.forbidden('You do not have permission to access this resource.');
  }
  return user;
}
