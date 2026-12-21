import { z } from 'zod';
import { idSchema, userRoleSchema } from '../../shared/validators/schemas';

export const audienceSchema = z.enum(['All Users', 'Students & Faculty', 'Admins Only']);

export const createAnnouncementSchema = z.object({
  title: z.string().trim().min(3, 'Title is required.').max(160),
  content: z.string().trim().min(5, 'Content is required.').max(3000),
  audience: audienceSchema.default('All Users'),
  targetRoles: z.array(userRoleSchema).optional(),
  targetDepartments: z.array(z.string().trim().max(120)).optional(),
  scheduledAt: z.string().trim().optional(),
  expiresAt: z.string().trim().optional(),
});

export const updateAnnouncementSchema = z.object({
  announcementId: idSchema,
  title: z.string().trim().min(3).max(160).optional(),
  content: z.string().trim().min(5).max(3000).optional(),
  audience: audienceSchema.optional(),
  targetRoles: z.array(userRoleSchema).optional(),
  expiresAt: z.string().trim().nullable().optional(),
  active: z.boolean().optional(),
});
