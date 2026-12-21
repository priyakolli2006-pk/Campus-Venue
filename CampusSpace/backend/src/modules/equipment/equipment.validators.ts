import { z } from 'zod';
import { idSchema } from '../../shared/validators/schemas';

export const equipmentConditionSchema = z.enum([
  'Operational',
  'Needs Service',
  'Out of Order',
  'Under Maintenance',
]);

export const createEquipmentSchema = z.object({
  name: z.string().trim().min(2, 'Equipment name is required.').max(120),
  category: z.string().trim().min(2).max(80),
  venueId: idSchema,
  condition: equipmentConditionSchema.default('Operational'),
  quantity: z.number().int().min(1).max(1000).default(1),
  maintenanceHistory: z.string().trim().max(500).default('Initial inventory check passed.'),
});

export const updateEquipmentSchema = z.object({
  equipmentId: idSchema,
  name: z.string().trim().min(2).max(120).optional(),
  category: z.string().trim().min(2).max(80).optional(),
  venueId: idSchema.optional(),
  quantity: z.number().int().min(1).max(1000).optional(),
  condition: equipmentConditionSchema.optional(),
  note: z.string().trim().max(400).optional(),
});

export const updateEquipmentConditionSchema = z.object({
  equipmentId: idSchema,
  condition: equipmentConditionSchema,
  note: z.string().trim().max(400).optional(),
});
