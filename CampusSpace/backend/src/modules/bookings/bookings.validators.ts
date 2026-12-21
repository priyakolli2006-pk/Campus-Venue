import { z } from 'zod';
import {
  bookingStatusSchema,
  idSchema,
  isoDateSchema,
  paginationSchema,
  time24Schema,
} from '../../shared/validators/schemas';

export const checkAvailabilitySchema = z.object({
  venueId: idSchema.optional(),
  date: isoDateSchema,
  startTime: time24Schema,
  endTime: time24Schema,
  excludeBookingId: idSchema.optional(),
});

export const createBookingSchema = z.object({
  venueId: idSchema,
  eventName: z.string().trim().min(2, 'Event name is required.').max(160),
  eventType: z.string().trim().min(2, 'Event type is required.').max(80),
  department: z.string().trim().min(2, 'Department is required.').max(120),
  date: isoDateSchema,
  startTime: time24Schema,
  endTime: time24Schema,
  expectedParticipants: z.number().int().min(1, 'At least 1 participant is required.').max(50000),
  purpose: z.string().trim().min(5, 'Purpose of booking is required.').max(1000),
  description: z.string().trim().max(2000).optional(),
  requiredEquipment: z.array(z.string().trim().min(1).max(100)).default([]),
  facultyCoordinator: z.string().trim().max(120).optional(),
  additionalRequirements: z.string().trim().max(500).optional(),
});

export const cancelBookingSchema = z.object({
  bookingId: idSchema,
  reason: z.string().trim().max(400).optional(),
});

export const rescheduleBookingSchema = z.object({
  bookingId: idSchema,
  date: isoDateSchema,
  startTime: time24Schema,
  endTime: time24Schema,
  note: z.string().trim().max(400).optional(),
});

export const facultyReviewSchema = z.object({
  bookingId: idSchema,
  recommend: z.boolean(),
  note: z.string().trim().max(500).default(''),
});

export const adminDecideBookingSchema = z.object({
  bookingId: idSchema,
  approve: z.boolean(),
  reason: z.string().trim().max(500).optional(),
});

export const superAdminOverrideSchema = z.object({
  bookingId: idSchema,
  newStatus: bookingStatusSchema,
  reason: z.string().trim().min(3, 'A mandatory reason is required for Super Admin override.').max(500),
});

export const listBookingsSchema = paginationSchema.extend({
  search: z.string().trim().max(120).optional(),
  status: bookingStatusSchema.optional(),
  venueId: idSchema.optional(),
  department: z.string().trim().max(120).optional(),
  fromDate: isoDateSchema.optional(),
  toDate: isoDateSchema.optional(),
});
