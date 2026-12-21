import { COLLECTIONS } from '../../config/constants';
import { getDb } from '../../config/firebase';
import { requireRole } from '../../middleware/auth';
import type { RolePermission } from '../../shared/types/models';
import { createCallable, ok } from '../../shared/utils/response';
import {
  createFirestoreBackup,
  getSystemSettings,
  listBackups,
  updateRolePermissions,
  updateSystemSettings,
} from './systemSettings.service';
import { updateRolePermissionSchema, updateSettingsSchema } from './systemSettings.validators';

export const getSettings = createCallable('getSettings', async (request) => {
  await requireRole(request, ['admin', 'superadmin']);
  const settings = await getSystemSettings();
  return ok(settings);
});

export const editSettings = createCallable('editSettings', async (request) => {
  const actor = await requireRole(request, ['superadmin']);
  const updates = updateSettingsSchema.parse(request.data || {});
  const settings = await updateSystemSettings(updates, actor);
  return ok(settings, 'System settings updated successfully.');
});

export const getPermissions = createCallable('getPermissions', async (request) => {
  await requireRole(request, ['admin', 'superadmin']);
  const snap = await getDb().collection(COLLECTIONS.PERMISSIONS).get();
  return ok(snap.docs.map((d) => d.data() as RolePermission));
});

export const editRolePermissions = createCallable('editRolePermissions', async (request) => {
  const actor = await requireRole(request, ['superadmin']);
  const { role, ...updates } = updateRolePermissionSchema.parse(request.data);
  const perm = await updateRolePermissions(role, updates, actor);
  return ok(perm, `Permissions updated for ${role}.`);
});

export const createBackupSnapshot = createCallable('createBackupSnapshot', async (request) => {
  const actor = await requireRole(request, ['superadmin']);
  const snapshot = await createFirestoreBackup(actor);
  return ok(snapshot, 'Backup snapshot exported to secure storage.');
});

export const getBackupSnapshots = createCallable('getBackupSnapshots', async (request) => {
  await requireRole(request, ['superadmin']);
  const items = await listBackups();
  return ok(items);
});
