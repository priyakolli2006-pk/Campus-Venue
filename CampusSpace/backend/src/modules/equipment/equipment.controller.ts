import { z } from 'zod';
import { requireAuth, requireRole } from '../../middleware/auth';
import { createCallable, ok } from '../../shared/utils/response';
import { idSchema } from '../../shared/validators/schemas';
import {
  createEquipment,
  deleteEquipment,
  listEquipment,
  updateEquipment,
} from './equipment.service';
import {
  createEquipmentSchema,
  updateEquipmentConditionSchema,
  updateEquipmentSchema,
} from './equipment.validators';

export const getEquipment = createCallable('getEquipment', async (request) => {
  await requireAuth(request);
  const venueId = (request.data as { venueId?: string } | undefined)?.venueId;
  const items = await listEquipment(venueId);
  return ok(items);
});

export const addEquipment = createCallable('addEquipment', async (request) => {
  const actor = await requireRole(request, ['admin', 'superadmin']);
  const input = createEquipmentSchema.parse(request.data);
  const item = await createEquipment(input, actor);
  return ok(item, 'Equipment added successfully.');
});

export const editEquipment = createCallable('editEquipment', async (request) => {
  const actor = await requireRole(request, ['admin', 'superadmin']);
  const { equipmentId, ...updates } = updateEquipmentSchema.parse(request.data);
  const item = await updateEquipment(equipmentId, updates, actor);
  return ok(item, 'Equipment updated successfully.');
});

export const setEquipmentCondition = createCallable('setEquipmentCondition', async (request) => {
  const actor = await requireRole(request, ['faculty', 'admin', 'superadmin']);
  const { equipmentId, condition, note } = updateEquipmentConditionSchema.parse(request.data);
  if (actor.role === 'faculty' && (condition === 'Operational' || condition === 'Under Maintenance')) {
    const { Errors } = await import('../../shared/errors/AppError');
    throw Errors.forbidden('Faculty can report equipment as Needs Service or Out of Order only.');
  }
  const item = await updateEquipment(equipmentId, { condition, note }, actor);
  return ok(item);
});

export const removeEquipment = createCallable('removeEquipment', async (request) => {
  const actor = await requireRole(request, ['admin', 'superadmin']);
  const { equipmentId } = z.object({ equipmentId: idSchema }).parse(request.data);
  await deleteEquipment(equipmentId, actor);
  return ok({ equipmentId, deleted: true });
});
