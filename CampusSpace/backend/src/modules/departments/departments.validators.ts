import { z } from 'zod';
import { emailSchema, idSchema } from '../../shared/validators/schemas';

export const createDepartmentSchema = z.object({
  name: z.string().trim().min(2, 'Department name is required.').max(120),
  code: z.string().trim().min(2, 'Department code is required.').max(20),
  hodName: z.string().trim().min(2).max(120).default('TBA'),
  hodUserId: z.string().trim().max(128).optional(),
  email: emailSchema,
  activeVenues: z.number().int().min(0).default(0),
});

export const updateDepartmentSchema = z.object({
  departmentId: idSchema,
  name: z.string().trim().min(2).max(120).optional(),
  hodName: z.string().trim().min(2).max(120).optional(),
  hodUserId: z.string().trim().max(128).optional(),
  email: emailSchema.optional(),
  active: z.boolean().optional(),
});

export const createBuildingSchema = z.object({
  name: z.string().trim().min(2, 'Building name is required.').max(120),
  code: z.string().trim().min(2, 'Building code is required.').max(20),
  floors: z.number().int().min(1).max(100),
  totalVenues: z.number().int().min(0).default(0),
  accessibilityReady: z.boolean().default(true),
});

export const updateBuildingSchema = z.object({
  buildingId: idSchema,
  name: z.string().trim().min(2).max(120).optional(),
  floors: z.number().int().min(1).max(100).optional(),
  accessibilityReady: z.boolean().optional(),
  active: z.boolean().optional(),
});
