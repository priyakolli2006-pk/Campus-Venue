import { z } from 'zod';
import { requireRole } from '../../middleware/auth';
import { createCallable, ok } from '../../shared/utils/response';
import { idSchema } from '../../shared/validators/schemas';
import {
  createBuilding,
  createDepartment,
  deleteDepartment,
  updateBuilding,
  updateDepartment,
} from './departments.service';
import {
  createBuildingSchema,
  createDepartmentSchema,
  updateBuildingSchema,
  updateDepartmentSchema,
} from './departments.validators';

export const addDepartment = createCallable('addDepartment', async (request) => {
  const actor = await requireRole(request, ['superadmin']);
  const input = createDepartmentSchema.parse(request.data);
  const dept = await createDepartment(input, actor);
  return ok(dept, 'Department created successfully.');
});

export const editDepartment = createCallable('editDepartment', async (request) => {
  const actor = await requireRole(request, ['superadmin']);
  const { departmentId, ...updates } = updateDepartmentSchema.parse(request.data);
  const dept = await updateDepartment(departmentId, updates, actor);
  return ok(dept, 'Department updated successfully.');
});

export const removeDepartment = createCallable('removeDepartment', async (request) => {
  const actor = await requireRole(request, ['superadmin']);
  const { departmentId } = z.object({ departmentId: idSchema }).parse(request.data);
  await deleteDepartment(departmentId, actor);
  return ok({ departmentId, deleted: true });
});

export const addBuilding = createCallable('addBuilding', async (request) => {
  const actor = await requireRole(request, ['superadmin']);
  const input = createBuildingSchema.parse(request.data);
  const building = await createBuilding(input, actor);
  return ok(building, 'Building added successfully.');
});

export const editBuilding = createCallable('editBuilding', async (request) => {
  const actor = await requireRole(request, ['superadmin']);
  const { buildingId, ...updates } = updateBuildingSchema.parse(request.data);
  const building = await updateBuilding(buildingId, updates, actor);
  return ok(building, 'Building updated successfully.');
});
