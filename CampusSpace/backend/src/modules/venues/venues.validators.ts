import { z } from 'zod';
import {
  idSchema,
  safeImageUrlSchema,
  venueCategorySchema,
  venueStatusSchema,
} from '../../shared/validators/schemas';

export const createVenueSchema = z.object({
  code: z.string().trim().min(2, 'Venue code is required.').max(24),
  name: z.string().trim().min(2, 'Venue name is required.').max(120),
  category: venueCategorySchema,
  building: z.string().trim().min(2, 'Building is required.').max(120),
  buildingId: z.string().trim().max(128).optional(),
  floor: z.string().trim().min(1).max(40),
  location: z.string().trim().min(2).max(160),
  capacity: z.number().int().min(1, 'Capacity must be at least 1.').max(50000),
  status: venueStatusSchema.default('Available'),
  operatingHours: z.string().trim().min(3).max(60).default('08:00 – 20:00'),
  description: z.string().trim().max(1000).optional(),
  facilities: z.array(z.string().trim().min(1).max(80)).default([]),
  equipment: z.array(z.string().trim().min(1).max(80)).default([]),
  rules: z.array(z.string().trim().min(1).max(200)).default([]),
  departmentOwner: z.string().trim().min(2).max(120),
  departmentId: z.string().trim().max(128).optional(),
  maintenanceNote: z.string().trim().max(400).optional(),
  imageUrl: safeImageUrlSchema.optional(),
});

export const updateVenueSchema = z.object({
  venueId: idSchema,
  name: z.string().trim().min(2).max(120).optional(),
  category: venueCategorySchema.optional(),
  building: z.string().trim().min(2).max(120).optional(),
  floor: z.string().trim().min(1).max(40).optional(),
  location: z.string().trim().min(2).max(160).optional(),
  capacity: z.number().int().min(1).max(50000).optional(),
  status: venueStatusSchema.optional(),
  operatingHours: z.string().trim().min(3).max(60).optional(),
  description: z.string().trim().max(1000).optional(),
  facilities: z.array(z.string().trim().min(1).max(80)).optional(),
  equipment: z.array(z.string().trim().min(1).max(80)).optional(),
  rules: z.array(z.string().trim().min(1).max(200)).optional(),
  departmentOwner: z.string().trim().min(2).max(120).optional(),
  maintenanceNote: z.string().trim().max(400).nullable().optional(),
  imageUrl: safeImageUrlSchema.optional(),
  active: z.boolean().optional(),
});

export const listVenuesSchema = z.object({
  search: z.string().trim().max(120).optional(),
  category: venueCategorySchema.optional(),
  status: venueStatusSchema.optional(),
  minCapacity: z.number().int().min(0).optional(),
  department: z.string().trim().max(120).optional(),
  includeInactive: z.boolean().optional(),
});
