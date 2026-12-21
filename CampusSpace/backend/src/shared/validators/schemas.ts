import { z } from 'zod';
import { AUTH_MESSAGES } from '../../config/authMessages';
import { CAMPUS_DEFAULTS } from '../../config/constants';
import { isValidIsoDate, isValidTime24 } from '../utils/time';

export const userRoleSchema = z.enum([
  'student',
  'faculty',
  'coordinator',
  'maintenance',
  'admin',
  'superadmin',
]);
export const selfRegisterRoleSchema = z.enum(['faculty']);

export const bookingStatusSchema = z.enum([
  'Pending',
  'Under Review',
  'Approved',
  'Rejected',
  'Cancelled',
  'Completed',
]);

export const venueCategorySchema = z.enum([
  'Seminar Hall',
  'Auditorium',
  'Conference Room',
  'Meeting Room',
  'Laboratory',
  'Sports Facility',
]);

export const venueStatusSchema = z.enum([
  'Available',
  'Occupied',
  'Partially Available',
  'Maintenance',
  'Inactive',
]);

export const maintenanceStatusSchema = z.enum([
  'Reported',
  'Assigned',
  'In Progress',
  'Resolved',
  'Closed',
]);

export const infrastructureCategorySchema = z.enum([
  'Electrical',
  'Furniture',
  'Projector and Display',
  'Audio Systems',
  'Network and Internet',
  'Air Conditioning',
  'Safety Equipment',
  'Other Infrastructure',
]);

export const emailSchema = z
  .string({ required_error: AUTH_MESSAGES.EMPTY_EMAIL })
  .trim()
  .min(1, AUTH_MESSAGES.EMPTY_EMAIL)
  .email(AUTH_MESSAGES.INVALID_EMAIL);

export const passwordSchema = z
  .string({ required_error: AUTH_MESSAGES.EMPTY_PASSWORD })
  .min(1, AUTH_MESSAGES.EMPTY_PASSWORD)
  .min(CAMPUS_DEFAULTS.MIN_PASSWORD_LENGTH, AUTH_MESSAGES.PASSWORD_TOO_SHORT);

export const idSchema = z.string().trim().min(1, 'Valid ID is required.').max(128);

export const isoDateSchema = z
  .string()
  .trim()
  .refine(isValidIsoDate, 'Date must be a valid YYYY-MM-DD value.');

export const time24Schema = z
  .string()
  .trim()
  .refine(isValidTime24, 'Time must be in valid 24-hour HH:mm format.');

export const paginationSchema = z.object({
  page: z.number().int().min(1).default(1),
  pageSize: z
    .number()
    .int()
    .min(1)
    .max(CAMPUS_DEFAULTS.MAX_PAGE_SIZE)
    .default(CAMPUS_DEFAULTS.DEFAULT_PAGE_SIZE),
});

export const safeImageUrlSchema = z
  .string()
  .trim()
  .refine(
    (val) =>
      val === '' ||
      val.startsWith('https://') ||
      val.startsWith('/images/') ||
      val.startsWith('/campus/'),
    'Image URL must be a valid HTTPS URL or campus asset path.'
  );
