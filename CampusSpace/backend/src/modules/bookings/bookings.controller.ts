import { z } from 'zod';
import { COLLECTIONS } from '../../config/constants';
import { getDb } from '../../config/firebase';
import { requireAuth, requireRole } from '../../middleware/auth';
import type { Booking } from '../../shared/types/models';
import { createCallable, ok } from '../../shared/utils/response';
import { idSchema } from '../../shared/validators/schemas';
import {
  adminDecideBooking,
  cancelBooking,
  checkAvailability,
  createBookingRequest,
  facultyReviewBooking,
  listBookingConflicts,
  listBookingsForUser,
  rescheduleBooking,
  superAdminOverrideBooking,
} from './bookings.service';
import {
  adminDecideBookingSchema,
  cancelBookingSchema,
  checkAvailabilitySchema,
  createBookingSchema,
  facultyReviewSchema,
  listBookingsSchema,
  rescheduleBookingSchema,
  superAdminOverrideSchema,
} from './bookings.validators';

export const checkVenueAvailability = createCallable('checkVenueAvailability', async (request) => {
  const input = checkAvailabilitySchema.parse(request.data);
  const result = await checkAvailability(input);
  // Mask requester PII for unauthenticated callers
  if (!request.auth) {
    return ok({
      available: result.available,
      conflicts: result.conflicts.map((c) => ({
        venueId: c.venueId,
        venueName: c.venueName,
        startTime: c.startTime,
        endTime: c.endTime,
        eventName: 'Reserved Slot',
      })),
    });
  }
  return ok(result);
});

export const getVenuePublicSchedule = createCallable('getVenuePublicSchedule', async (request) => {
  const { venueId } = z.object({ venueId: idSchema }).parse(request.data);
  const snap = await getDb()
    .collection(COLLECTIONS.BOOKINGS)
    .where('venueId', '==', venueId)
    .limit(300)
    .get();
  const events = snap.docs
    .map((d) => d.data() as Booking)
    .filter((b) => b.status !== 'Cancelled' && b.status !== 'Rejected')
    .map((b) => ({
      id: b.id,
      venueId: b.venueId,
      venueName: b.venueName,
      eventName: request.auth ? b.eventName : b.status === 'Approved' ? 'Reserved Event' : 'Pending Request',
      date: b.date,
      startTime: b.startTime,
      endTime: b.endTime,
      status: b.status,
    }));
  return ok(events);
});

export const getBookings = createCallable('getBookings', async (request) => {
  const actor = await requireAuth(request);
  const params = listBookingsSchema.parse(request.data || {});
  const result = await listBookingsForUser(actor, params);
  return ok(result);
});

export const createBooking = createCallable('createBooking', async (request) => {
<<<<<<< Updated upstream
  const actor = await requireRole(request, ['faculty', 'coordinator', 'admin', 'superadmin']);
=======
  const actor = await requireRole(request, ['faculty', 'admin', 'superadmin']);
>>>>>>> Stashed changes
  const input = createBookingSchema.parse(request.data);
  const booking = await createBookingRequest(input, actor);
  return ok(booking, 'Booking request submitted successfully.');
});

export const cancelBookingRequest = createCallable('cancelBookingRequest', async (request) => {
<<<<<<< Updated upstream
  const actor = await requireRole(request, ['faculty', 'coordinator', 'admin', 'superadmin']);
=======
  const actor = await requireRole(request, ['faculty', 'admin', 'superadmin']);
>>>>>>> Stashed changes
  const { bookingId, reason } = cancelBookingSchema.parse(request.data);
  const booking = await cancelBooking(bookingId, actor, reason);
  return ok(booking, 'Booking cancelled.');
});

export const rescheduleBookingRequest = createCallable(
  'rescheduleBookingRequest',
  async (request) => {
<<<<<<< Updated upstream
    const actor = await requireRole(request, ['faculty', 'coordinator', 'admin', 'superadmin']);
=======
    const actor = await requireRole(request, ['faculty', 'admin', 'superadmin']);
>>>>>>> Stashed changes
    const { bookingId, date, startTime, endTime, note } = rescheduleBookingSchema.parse(request.data);
    const booking = await rescheduleBooking(bookingId, date, startTime, endTime, actor, note);
    return ok(booking, 'Booking rescheduled successfully.');
  }
);

export const reviewStudentBooking = createCallable('reviewStudentBooking', async (request) => {
  const actor = await requireRole(request, ['faculty', 'coordinator', 'admin', 'superadmin']);
  const { bookingId, recommend, note } = facultyReviewSchema.parse(request.data);
  const booking = await facultyReviewBooking(bookingId, recommend, note, actor);
  return ok(booking);
});

export const decideBooking = createCallable('decideBooking', async (request) => {
  const actor = await requireRole(request, ['admin', 'superadmin']);
  const { bookingId, approve, reason } = adminDecideBookingSchema.parse(request.data);
  const booking = await adminDecideBooking(bookingId, approve, actor, reason);
  return ok(booking, approve ? 'Booking approved.' : 'Booking rejected.');
});

export const overrideBooking = createCallable('overrideBooking', async (request) => {
  const actor = await requireRole(request, ['superadmin']);
  const { bookingId, newStatus, reason } = superAdminOverrideSchema.parse(request.data);
  const booking = await superAdminOverrideBooking(bookingId, newStatus, reason, actor);
  return ok(booking, `Booking overridden to ${newStatus}.`);
});

export const getBookingConflicts = createCallable('getBookingConflicts', async (request) => {
  await requireRole(request, ['admin', 'superadmin']);
  const pairs = await listBookingConflicts();
  return ok(pairs);
});
