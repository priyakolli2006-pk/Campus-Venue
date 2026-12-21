import { requireAuth, requireRole } from '../../middleware/auth';
import { createCallable, ok } from '../../shared/utils/response';
import {
  assignUserDepartment,
  assignUserRole,
  createAdminAccount,
  deleteUserAccount,
  listUsers,
  setUserActiveStatus,
  setUserVerification,
  updateOwnProfile,
} from './users.service';
import {
  assignDepartmentSchema,
  assignRoleSchema,
  createAdminAccountSchema,
  deleteUserSchema,
  listUsersSchema,
  setUserActiveSchema,
  updateProfileSchema,
  verifyUserSchema,
} from './users.validators';

export const getUsers = createCallable('getUsers', async (request) => {
  const actor = await requireRole(request, ['admin', 'superadmin']);
  const params = listUsersSchema.parse(request.data || {});
  const result = await listUsers(params);
  if (actor.role === 'admin') {
    result.items = result.items.filter((u) => u.role === 'student' || u.role === 'faculty');
  }
  return ok(result);
});

export const updateMyProfile = createCallable('updateMyProfile', async (request) => {
  const actor = await requireAuth(request);
  const updates = updateProfileSchema.parse(request.data || {});
  const user = await updateOwnProfile(actor, updates);
  return ok(user, 'Profile updated successfully.');
});

export const verifyUser = createCallable('verifyUser', async (request) => {
  const actor = await requireRole(request, ['admin', 'superadmin']);
  const { userId, verified } = verifyUserSchema.parse(request.data);
  const user = await setUserVerification(userId, verified, actor);
  return ok(user);
});

export const setUserActive = createCallable('setUserActive', async (request) => {
  const actor = await requireRole(request, ['admin', 'superadmin']);
  const { userId, active, reason } = setUserActiveSchema.parse(request.data);
  const user = await setUserActiveStatus(userId, active, actor, reason);
  return ok(user);
});

export const updateUserRole = createCallable('updateUserRole', async (request) => {
  const actor = await requireRole(request, ['superadmin']);
  const { userId, role } = assignRoleSchema.parse(request.data);
  const user = await assignUserRole(userId, role, actor);
  return ok(user);
});

export const updateUserDepartment = createCallable('updateUserDepartment', async (request) => {
  const actor = await requireRole(request, ['superadmin']);
  const { userId, department } = assignDepartmentSchema.parse(request.data);
  const user = await assignUserDepartment(userId, department, actor);
  return ok(user);
});

export const provisionAdminAccount = createCallable('provisionAdminAccount', async (request) => {
  const actor = await requireRole(request, ['superadmin']);
  const input = createAdminAccountSchema.parse(request.data);
  const user = await createAdminAccount(input, actor);
  return ok(user, 'Admin account created successfully.');
});

export const removeUserAccount = createCallable('removeUserAccount', async (request) => {
  const actor = await requireRole(request, ['superadmin']);
  const { userId } = deleteUserSchema.parse(request.data);
  await deleteUserAccount(userId, actor);
  return ok({ userId, deleted: true });
});
