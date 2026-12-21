import { z } from 'zod';
import { userRoleSchema } from '../../shared/validators/schemas';

export const updateSettingsSchema = z.object({
  requireFacultyReviewForStudents: z.boolean().optional(),
  maxAdvanceBookingDays: z.number().int().min(1).max(365).optional(),
  noShowGraceMinutes: z.number().int().min(5).max(120).optional(),
  allowWeekendBookings: z.boolean().optional(),
  institutionName: z.string().trim().min(2).max(160).optional(),
  institutionCode: z.string().trim().min(2).max(32).optional(),
});

export const updateRolePermissionSchema = z.object({
  role: userRoleSchema,
  canBookVenues: z.boolean().optional(),
  canRecommendStudentRequests: z.boolean().optional(),
  canApproveBookings: z.boolean().optional(),
  canManageVenues: z.boolean().optional(),
  canVerifyUsers: z.boolean().optional(),
  canManageAdmins: z.boolean().optional(),
  canOverrideBookings: z.boolean().optional(),
  canConfigureSystem: z.boolean().optional(),
});
