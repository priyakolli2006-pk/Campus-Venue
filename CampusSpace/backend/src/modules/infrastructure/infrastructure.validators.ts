import { z } from 'zod';
import {
  idSchema,
  infrastructureCategorySchema,
  maintenanceStatusSchema,
  safeImageUrlSchema,
} from '../../shared/validators/schemas';

export const createMaintenanceTicketSchema = z.object({
  venueId: idSchema,
  category: infrastructureCategorySchema.default('Other Infrastructure'),
  equipmentId: z.string().trim().max(128).optional(),
  equipmentName: z.string().trim().min(2).max(120).default('General Facility'),
  issueTitle: z.string().trim().min(3, 'Issue summary is required.').max(160),
  description: z.string().trim().max(2000).default(''),
  priority: z.enum(['Low', 'Medium', 'High', 'Critical']).default('Medium'),
  attachmentName: z.string().trim().max(200).optional(),
  attachmentUrls: z.array(safeImageUrlSchema).max(5).default([]),
  blocksVenue: z.boolean().optional(),
});

export const updateMaintenanceStatusSchema = z.object({
  ticketId: idSchema,
  status: maintenanceStatusSchema,
  assignedTo: z.string().trim().max(120).optional(),
  assignedToId: z.string().trim().max(128).optional(),
  resolutionNotes: z.string().trim().max(1000).optional(),
  blocksVenue: z.boolean().optional(),
  reopenVenue: z.boolean().optional(),
});
