import { z } from 'zod';
import {
  emailSchema,
  idSchema,
  paginationSchema,
  safeImageUrlSchema,
  userRoleSchema,
} from '../../shared/validators/schemas';

export const listUsersSchema = paginationSchema.extend({
  search: z.string().trim().max(120).optional(),
  role: userRoleSchema.optional(),
  department: z.string().trim().max(120).optional(),
  active: z.boolean().optional(),
  verified: z.boolean().optional(),
});

export const updateProfileSchema = z.object({
  fullName: z.string().trim().min(2).max(120).optional(),
  phone: z.string().trim().max(30).optional(),
  designation: z.string().trim().max(120).optional(),
  photoUrl: safeImageUrlSchema.optional(),
});

export const verifyUserSchema = z.object({
  userId: idSchema,
  verified: z.boolean(),
});

export const setUserActiveSchema = z.object({
  userId: idSchema,
  active: z.boolean(),
  reason: z.string().trim().max(300).optional(),
});

export const assignRoleSchema = z.object({
  userId: idSchema,
  role: userRoleSchema,
});

export const assignDepartmentSchema = z.object({
  userId: idSchema,
  department: z.string().trim().min(2).max(120),
});

export const createAdminAccountSchema = z.object({
  fullName: z.string().trim().min(2, 'Full name is required.').max(120),
  email: emailSchema,
  identifier: z.string().trim().min(2, 'Employee ID is required.').max(64),
  department: z.string().trim().min(2).max(120).default('Central Campus Administration'),
  phone: z.string().trim().max(30).optional(),
  designation: z.string().trim().max(120).default('Campus Venue Administrator'),
  temporaryPassword: z.string().min(8).optional(),
});

export const deleteUserSchema = z.object({
  userId: idSchema,
});
