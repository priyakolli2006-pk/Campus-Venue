import { COLLECTIONS } from '../../config/constants';
import { getDb } from '../../config/firebase';
import { Errors } from '../../shared/errors/AppError';
import type {
  AuthContextUser,
  Booking,
  BookingStatus,
  SystemSettings,
  Venue,
} from '../../shared/types/models';
import { buildShortId, cleanString } from '../../shared/utils/sanitize';
import { daysBetween, getTodayDateString, isWeekend, timesOverlap } from '../../shared/utils/time';
import { appendAuditLog } from '../auditLogs/auditLogs.service';
import { createNotification } from '../notifications/notifications.service';

const DEFAULT_SETTINGS: SystemSettings = {
  requireFacultyReviewForStudents: true,
  maxAdvanceBookingDays: 45,
  noShowGraceMinutes: 15,
  allowWeekendBookings: false,
  institutionName: 'CampusSpace',
  institutionCode: 'CS-2026',
};

function lockRefFor(venueId: string, date: string) {
  return getDb().collection(COLLECTIONS.BOOKING_LOCKS).doc(`${venueId}_${date}`);
}

async function getSettingsTx(tx: FirebaseFirestore.Transaction): Promise<SystemSettings> {
  const ref = getDb().collection(COLLECTIONS.SETTINGS).doc('global');
  const snap = await tx.get(ref);
  if (!snap.exists) return DEFAULT_SETTINGS;
  return { ...DEFAULT_SETTINGS, ...(snap.data() as Partial<SystemSettings>) };
}

function findOverlappingApproved(
  existingDocs: FirebaseFirestore.QueryDocumentSnapshot[],
  startTime: string,
  endTime: string,
  excludeBookingId?: string
): Booking | undefined {
  for (const doc of existingDocs) {
    const b = doc.data() as Booking;
    if (
      b.id !== excludeBookingId &&
      b.status === 'Approved' &&
      timesOverlap(startTime, endTime, b.startTime, b.endTime)
    ) {
      return b;
    }
  }
  return undefined;
}

export async function checkAvailability(params: {
  venueId?: string;
  date: string;
  startTime: string;
  endTime: string;
  excludeBookingId?: string;
}): Promise<{ available: boolean; conflicts: { bookingId: string; venueId: string; venueName: string; startTime: string; endTime: string; eventName: string }[] }> {
  if (params.startTime >= params.endTime) {
    throw Errors.invalidInput('End time must be later than start time.');
  }

  let query: FirebaseFirestore.Query = getDb()
    .collection(COLLECTIONS.BOOKINGS)
    .where('date', '==', params.date)
    .where('status', '==', 'Approved');
  if (params.venueId) {
    query = query.where('venueId', '==', params.venueId);
  }

  const snap = await query.get();
  const conflicts = snap.docs
    .map((d) => d.data() as Booking)
    .filter(
      (b) =>
        b.id !== params.excludeBookingId &&
        timesOverlap(params.startTime, params.endTime, b.startTime, b.endTime)
    )
    .map((b) => ({
      bookingId: b.id,
      venueId: b.venueId,
      venueName: b.venueName,
      startTime: b.startTime,
      endTime: b.endTime,
      eventName: b.eventName,
    }));

  return { available: conflicts.length === 0, conflicts };
}

export async function createBookingRequest(
  input: {
    venueId: string;
    eventName: string;
    eventType: string;
    department: string;
    date: string;
    startTime: string;
    endTime: string;
    expectedParticipants: number;
    purpose: string;
    description?: string;
    requiredEquipment: string[];
    facultyCoordinator?: string;
    additionalRequirements?: string;
  },
  actor: AuthContextUser
): Promise<Booking> {
  if (actor.role === 'student') {
    throw Errors.forbidden('Student accounts are view-only and cannot create bookings.');
  }
  if (input.startTime >= input.endTime) {
    throw Errors.invalidInput('End time must be later than start time.');
  }

  const today = getTodayDateString();
  if (input.date < today) {
    throw Errors.invalidInput('Booking date cannot be in the past.');
  }

  const db = getDb();
  const venueRef = db.collection(COLLECTIONS.VENUES).doc(input.venueId);
  const lockRef = lockRefFor(input.venueId, input.date);
  const bookingId = buildShortId('BK');
  const bookingRef = db.collection(COLLECTIONS.BOOKINGS).doc(bookingId);
  const now = new Date().toISOString();

  // Check if any critical blocking maintenance tickets exist for this venue
  const createdBooking = await db.runTransaction(async (tx) => {
    const [venueSnap, lockSnap, settings, sameDaySnap, blockingTicketSnap] = await Promise.all([
      tx.get(venueRef),
      tx.get(lockRef),
      getSettingsTx(tx),
      tx.get(
        db
          .collection(COLLECTIONS.BOOKINGS)
          .where('venueId', '==', input.venueId)
          .where('date', '==', input.date)
          .where('status', '==', 'Approved')
      ),
      tx.get(
        db
          .collection(COLLECTIONS.MAINTENANCE_TICKETS)
          .where('venueId', '==', input.venueId)
          .where('blocksVenue', '==', true)
      ),
    ]);

    if (!venueSnap.exists) throw Errors.notFound('Selected venue');
    const venue = venueSnap.data() as Venue;

    if (venue.active === false || venue.status === 'Inactive') {
      throw Errors.venueUnavailable(`${venue.name} is currently inactive.`);
    }
    if (venue.status === 'Maintenance') {
      throw Errors.venueUnavailable(
        `${venue.name} is under maintenance (${venue.maintenanceNote || 'unavailable'}).`
      );
    }

    const hasActiveBlocker = blockingTicketSnap.docs.some((d) => {
      const s = (d.data() as { status?: string }).status;
      return s !== 'Resolved' && s !== 'Closed';
    });
    if (hasActiveBlocker) {
      throw Errors.venueUnavailable(
        `${venue.name} is temporarily blocked due to a critical infrastructure failure.`
      );
    }

    const daysAhead = daysBetween(today, input.date);
    if (daysAhead > settings.maxAdvanceBookingDays) {
      throw Errors.invalidInput(
        `Bookings can only be requested up to ${settings.maxAdvanceBookingDays} days in advance.`
      );
    }
    if (!settings.allowWeekendBookings && isWeekend(input.date)) {
      throw Errors.invalidInput('Weekend bookings are currently disabled by institutional policy.');
    }

    if (input.expectedParticipants > venue.capacity) {
      throw Errors.invalidInput(
        `Participants (${input.expectedParticipants}) exceed ${venue.name} capacity (${venue.capacity}).`
      );
    }

    const conflict = findOverlappingApproved(sameDaySnap.docs, input.startTime, input.endTime);
    if (conflict) {
      throw Errors.bookingConflict(
        `This venue is already booked for the selected time ("${conflict.eventName}", ${conflict.startTime}–${conflict.endTime}).`
      );
    }

    const initialStatus: BookingStatus =
      actor.role === 'student' && settings.requireFacultyReviewForStudents
        ? 'Pending'
        : 'Under Review';

    const booking: Booking = {
      id: bookingId,
      venueId: venue.id,
      venueName: venue.name,
      eventName: cleanString(input.eventName),
      eventType: cleanString(input.eventType),
      department: cleanString(input.department),
      date: input.date,
      startTime: input.startTime,
      endTime: input.endTime,
      expectedParticipants: input.expectedParticipants,
      purpose: cleanString(input.purpose),
      description: input.description ? cleanString(input.description) : undefined,
      requiredEquipment: input.requiredEquipment,
      facultyCoordinator: input.facultyCoordinator ? cleanString(input.facultyCoordinator) : undefined,
      additionalRequirements: input.additionalRequirements
        ? cleanString(input.additionalRequirements)
        : undefined,
      requesterId: actor.uid,
      requesterName: actor.fullName,
      requesterRole: actor.role,
      status: initialStatus,
      facultyReviewed: actor.role !== 'student' || !settings.requireFacultyReviewForStudents,
      history: [
        {
          action: 'SUBMITTED',
          actorId: actor.uid,
          actorName: actor.fullName,
          actorRole: actor.role,
          status: initialStatus,
          note: 'Booking request submitted.',
          timestamp: now,
        },
      ],
      createdAt: now,
      updatedAt: now,
    };

    const nextVersion = lockSnap.exists ? ((lockSnap.data() as { version?: number }).version || 0) + 1 : 1;
    tx.set(lockRef, { venueId: venue.id, date: input.date, version: nextVersion, updatedAt: now });
    tx.set(bookingRef, booking);

    return booking;
  });

  await Promise.all([
    createNotification({
      targetRoles: createdBooking.status === 'Pending' ? ['faculty', 'admin'] : ['admin', 'superadmin'],
      title: 'New Booking Request Submitted',
      message: `${actor.fullName} requested ${createdBooking.venueName} on ${createdBooking.date} (${createdBooking.startTime}–${createdBooking.endTime}).`,
      type: 'info',
      notificationType: 'BOOKING_SUBMITTED',
      relatedEntityId: createdBooking.id,
      dedupeKey: `bk_submit_${createdBooking.id}`,
    }),
    appendAuditLog({
      actorId: actor.uid,
      actorName: actor.fullName,
      actorRole: actor.role,
      action: 'SUBMITTED_BOOKING',
      target: `${createdBooking.id} (${createdBooking.venueName})`,
      affectedCollection: COLLECTIONS.BOOKINGS,
      affectedDocumentId: createdBooking.id,
      details: `${createdBooking.eventName} on ${createdBooking.date} ${createdBooking.startTime}-${createdBooking.endTime}`,
      updatedValues: { status: createdBooking.status, venueId: createdBooking.venueId },
    }),
  ]);

  return createdBooking;
}

export async function cancelBooking(
  bookingId: string,
  actor: AuthContextUser,
  reason?: string
): Promise<Booking> {
  const db = getDb();
  const ref = db.collection(COLLECTIONS.BOOKINGS).doc(bookingId);
  const now = new Date().toISOString();

  const updated = await db.runTransaction(async (tx) => {
    const snap = await tx.get(ref);
    if (!snap.exists) throw Errors.notFound('Booking');
    const b = snap.data() as Booking;

    const isOwner = b.requesterId === actor.uid;
    const isElevated = actor.role === 'admin' || actor.role === 'superadmin';
    const isDeptFaculty = actor.role === 'faculty' && b.department === actor.department;

    if (!isOwner && !isElevated && !isDeptFaculty) {
      throw Errors.forbidden('You can only cancel your own bookings.');
    }
    if (b.status === 'Cancelled' || b.status === 'Completed' || b.status === 'Rejected') {
      throw Errors.invalidInput(`Booking with status "${b.status}" cannot be cancelled.`);
    }

    const nextHistory = [
      ...(b.history || []),
      {
        action: 'CANCELLED',
        actorId: actor.uid,
        actorName: actor.fullName,
        actorRole: actor.role,
        status: 'Cancelled' as BookingStatus,
        note: reason ? cleanString(reason) : 'Booking cancelled.',
        timestamp: now,
      },
    ];

    const lockRef = lockRefFor(b.venueId, b.date);
    const lockSnap = await tx.get(lockRef);
    const nextVersion = lockSnap.exists ? ((lockSnap.data() as { version?: number }).version || 0) + 1 : 1;
    tx.set(lockRef, { venueId: b.venueId, date: b.date, version: nextVersion, updatedAt: now });

    tx.update(ref, {
      status: 'Cancelled',
      history: nextHistory,
      updatedAt: now,
    });

    return { ...b, status: 'Cancelled' as BookingStatus, history: nextHistory, updatedAt: now };
  });

  await Promise.all([
    createNotification({
      userId: updated.requesterId !== actor.uid ? updated.requesterId : undefined,
      targetRoles: updated.requesterId === actor.uid ? ['admin'] : [updated.requesterRole, 'admin'],
      title: 'Booking Cancelled',
      message: `${updated.eventName} (${updated.venueName}, ${updated.date}) was cancelled by ${actor.fullName}.`,
      type: 'warning',
      notificationType: 'BOOKING_CANCELLED',
      relatedEntityId: updated.id,
    }),
    appendAuditLog({
      actorId: actor.uid,
      actorName: actor.fullName,
      actorRole: actor.role,
      action: 'CANCELLED_BOOKING',
      target: `${updated.id} (${updated.venueName})`,
      affectedCollection: COLLECTIONS.BOOKINGS,
      affectedDocumentId: updated.id,
      details: reason || 'Booking cancelled.',
      updatedValues: { status: 'Cancelled' },
    }),
  ]);

  return updated;
}

export async function rescheduleBooking(
  bookingId: string,
  date: string,
  startTime: string,
  endTime: string,
  actor: AuthContextUser,
  note?: string
): Promise<Booking> {
  if (startTime >= endTime) {
    throw Errors.invalidInput('End time must be later than start time.');
  }
  const today = getTodayDateString();
  if (date < today) {
    throw Errors.invalidInput('New booking date cannot be in the past.');
  }

  const db = getDb();
  const ref = db.collection(COLLECTIONS.BOOKINGS).doc(bookingId);
  const now = new Date().toISOString();

  const updated = await db.runTransaction(async (tx) => {
    const snap = await tx.get(ref);
    if (!snap.exists) throw Errors.notFound('Booking');
    const b = snap.data() as Booking;

    const isOwner = b.requesterId === actor.uid;
    const isElevated = actor.role === 'admin' || actor.role === 'superadmin';
    if (!isOwner && !isElevated) {
      throw Errors.forbidden('You do not have permission to reschedule this booking.');
    }
    if (!isElevated && b.status !== 'Pending' && b.status !== 'Under Review') {
      throw Errors.invalidInput('Only Pending or Under Review bookings can be rescheduled.');
    }

    const venueRef = db.collection(COLLECTIONS.VENUES).doc(b.venueId);
    const lockRef = lockRefFor(b.venueId, date);
    const [venueSnap, lockSnap, sameDaySnap] = await Promise.all([
      tx.get(venueRef),
      tx.get(lockRef),
      tx.get(
        db
          .collection(COLLECTIONS.BOOKINGS)
          .where('venueId', '==', b.venueId)
          .where('date', '==', date)
          .where('status', '==', 'Approved')
      ),
    ]);

    if (!venueSnap.exists) throw Errors.notFound('Venue');
    const venue = venueSnap.data() as Venue;
    if (venue.status === 'Maintenance' || venue.status === 'Inactive' || venue.active === false) {
      throw Errors.venueUnavailable(`${venue.name} is currently unavailable.`);
    }

    const conflict = findOverlappingApproved(sameDaySnap.docs, startTime, endTime, b.id);
    if (conflict) {
      throw Errors.bookingConflict(
        `New slot conflicts with "${conflict.eventName}" (${conflict.startTime}–${conflict.endTime}).`
      );
    }

    const rescheduleNote =
      note || `Rescheduled by ${actor.fullName} to ${date} (${startTime}–${endTime}).`;
    const nextHistory = [
      ...(b.history || []),
      {
        action: 'RESCHEDULED',
        actorId: actor.uid,
        actorName: actor.fullName,
        actorRole: actor.role,
        status: b.status,
        note: rescheduleNote,
        timestamp: now,
      },
    ];

    const nextVersion = lockSnap.exists ? ((lockSnap.data() as { version?: number }).version || 0) + 1 : 1;
    tx.set(lockRef, { venueId: b.venueId, date, version: nextVersion, updatedAt: now });
    tx.update(ref, {
      date,
      startTime,
      endTime,
      rescheduleNote,
      history: nextHistory,
      updatedAt: now,
    });

    return {
      ...b,
      date,
      startTime,
      endTime,
      rescheduleNote,
      history: nextHistory,
      updatedAt: now,
    };
  });

  await Promise.all([
    createNotification({
      targetRoles: ['faculty', 'admin'],
      title: 'Booking Rescheduled',
      message: `${updated.eventName} moved to ${date} (${startTime}–${endTime}).`,
      type: 'info',
      notificationType: 'BOOKING_RESCHEDULED',
      relatedEntityId: updated.id,
    }),
    appendAuditLog({
      actorId: actor.uid,
      actorName: actor.fullName,
      actorRole: actor.role,
      action: 'RESCHEDULED_BOOKING',
      target: updated.id,
      affectedCollection: COLLECTIONS.BOOKINGS,
      affectedDocumentId: updated.id,
      details: `Moved to ${date} ${startTime}-${endTime}.`,
    }),
  ]);

  return updated;
}

export async function facultyReviewBooking(
  bookingId: string,
  recommend: boolean,
  note: string,
  actor: AuthContextUser
): Promise<Booking> {
  const db = getDb();
  const ref = db.collection(COLLECTIONS.BOOKINGS).doc(bookingId);
  const now = new Date().toISOString();

  const updated = await db.runTransaction(async (tx) => {
    const snap = await tx.get(ref);
    if (!snap.exists) throw Errors.notFound('Booking');
    const b = snap.data() as Booking;

    if (b.status !== 'Pending') {
      throw Errors.invalidInput('Only Pending student requests can be reviewed by faculty.');
    }
    if (b.requesterRole !== 'student') {
      throw Errors.invalidInput('Faculty review applies only to student requests.');
    }

    const nextStatus: BookingStatus = recommend ? 'Under Review' : 'Rejected';
    const reviewNote =
      cleanString(note) || (recommend ? 'Recommended by faculty.' : 'Returned by faculty.');
    const nextHistory = [
      ...(b.history || []),
      {
        action: recommend ? 'FACULTY_RECOMMENDED' : 'FACULTY_DECLINED',
        actorId: actor.uid,
        actorName: actor.fullName,
        actorRole: actor.role,
        status: nextStatus,
        note: reviewNote,
        timestamp: now,
      },
    ];

    const patch: Partial<Booking> = {
      facultyReviewed: true,
      facultyReviewerId: actor.uid,
      facultyReviewerName: actor.fullName,
      facultyRecommendation: reviewNote,
      status: nextStatus,
      rejectionReason: recommend ? undefined : reviewNote,
      history: nextHistory,
      updatedAt: now,
    };

    tx.update(ref, patch);
    return { ...b, ...patch };
  });

  await Promise.all([
    createNotification({
      userId: updated.requesterId,
      targetRoles: ['student'],
      title: recommend ? 'Faculty Forwarded Request' : 'Booking Returned by Faculty',
      message: `${actor.fullName} ${recommend ? 'forwarded' : 'declined'} "${updated.eventName}" (${updated.id}).`,
      type: recommend ? 'info' : 'warning',
      notificationType: 'FACULTY_REVIEW',
      relatedEntityId: updated.id,
      dedupeKey: `bk_fac_${updated.id}_${updated.status}`,
    }),
    ...(recommend
      ? [
          createNotification({
            targetRoles: ['admin', 'superadmin'],
            title: 'Faculty-Reviewed Request Ready',
            message: `${updated.eventName} (${updated.venueName}) was forwarded by ${actor.fullName}.`,
            type: 'info',
            notificationType: 'FACULTY_REVIEW',
            relatedEntityId: updated.id,
            dedupeKey: `bk_fac_admin_${updated.id}`,
          }),
        ]
      : []),
    appendAuditLog({
      actorId: actor.uid,
      actorName: actor.fullName,
      actorRole: actor.role,
      action: recommend ? 'FACULTY_RECOMMENDED' : 'FACULTY_DECLINED',
      target: `${updated.id} (${updated.venueName})`,
      affectedCollection: COLLECTIONS.BOOKINGS,
      affectedDocumentId: updated.id,
      details: updated.facultyRecommendation || 'Faculty review completed.',
      previousValues: { status: 'Pending' },
      updatedValues: { status: updated.status },
    }),
  ]);

  return updated;
}

export async function adminDecideBooking(
  bookingId: string,
  approve: boolean,
  actor: AuthContextUser,
  reason?: string
): Promise<Booking> {
  if (!approve && (!reason || !reason.trim())) {
    throw Errors.invalidInput('Please enter a rejection reason before rejecting a booking.');
  }

  const db = getDb();
  const ref = db.collection(COLLECTIONS.BOOKINGS).doc(bookingId);
  const now = new Date().toISOString();

  const updated = await db.runTransaction(async (tx) => {
    const snap = await tx.get(ref);
    if (!snap.exists) throw Errors.notFound('Booking');
    const b = snap.data() as Booking;

    if (b.status !== 'Pending' && b.status !== 'Under Review') {
      throw Errors.invalidInput(`Booking with status "${b.status}" cannot be decided again.`);
    }

    const lockRef = lockRefFor(b.venueId, b.date);
    const lockSnap = await tx.get(lockRef);

    if (approve) {
      const [venueSnap, sameDaySnap, blockerSnap] = await Promise.all([
        tx.get(db.collection(COLLECTIONS.VENUES).doc(b.venueId)),
        tx.get(
          db
            .collection(COLLECTIONS.BOOKINGS)
            .where('venueId', '==', b.venueId)
            .where('date', '==', b.date)
            .where('status', '==', 'Approved')
        ),
        tx.get(
          db
            .collection(COLLECTIONS.MAINTENANCE_TICKETS)
            .where('venueId', '==', b.venueId)
            .where('blocksVenue', '==', true)
        ),
      ]);

      if (!venueSnap.exists) throw Errors.notFound('Venue');
      const venue = venueSnap.data() as Venue;
      if (venue.status === 'Maintenance' || venue.status === 'Inactive' || venue.active === false) {
        throw Errors.venueUnavailable(`${venue.name} is currently unavailable.`);
      }
      const hasBlocker = blockerSnap.docs.some((d) => {
        const s = (d.data() as { status?: string }).status;
        return s !== 'Resolved' && s !== 'Closed';
      });
      if (hasBlocker) {
        throw Errors.venueUnavailable(`${venue.name} is blocked by a critical infrastructure issue.`);
      }

      const conflict = findOverlappingApproved(sameDaySnap.docs, b.startTime, b.endTime, b.id);
      if (conflict) {
        throw Errors.bookingConflict(
          `Cannot approve: overlaps with "${conflict.eventName}" (${conflict.startTime}–${conflict.endTime}).`
        );
      }
    }

    const nextStatus: BookingStatus = approve ? 'Approved' : 'Rejected';
    const cleanReason = reason ? cleanString(reason) : undefined;
    const nextHistory = [
      ...(b.history || []),
      {
        action: approve ? 'APPROVED' : 'REJECTED',
        actorId: actor.uid,
        actorName: actor.fullName,
        actorRole: actor.role,
        status: nextStatus,
        note: cleanReason || (approve ? 'Booking confirmed.' : 'Rejected by administration.'),
        timestamp: now,
      },
    ];

    const nextVersion = lockSnap.exists ? ((lockSnap.data() as { version?: number }).version || 0) + 1 : 1;
    tx.set(lockRef, { venueId: b.venueId, date: b.date, version: nextVersion, updatedAt: now });

    const patch: Partial<Booking> = {
      status: nextStatus,
      decidedById: actor.uid,
      decidedByName: actor.fullName,
      decidedAt: now,
      rejectionReason: approve ? undefined : cleanReason || 'Rejected by administration.',
      history: nextHistory,
      updatedAt: now,
    };

    tx.update(ref, patch);
    return { ...b, ...patch };
  });

  await Promise.all([
    createNotification({
      userId: updated.requesterId,
      targetRoles: [updated.requesterRole],
      title: approve ? 'Booking Approved' : 'Booking Rejected',
      message: `${updated.eventName} (${updated.venueName}, ${updated.date}) was ${
        approve ? 'approved' : `rejected${updated.rejectionReason ? `: ${updated.rejectionReason}` : ''}`
      }.`,
      type: approve ? 'success' : 'error',
      notificationType: approve ? 'BOOKING_APPROVED' : 'BOOKING_REJECTED',
      relatedEntityId: updated.id,
      dedupeKey: `bk_decision_${updated.id}_${updated.status}`,
    }),
    appendAuditLog({
      actorId: actor.uid,
      actorName: actor.fullName,
      actorRole: actor.role,
      action: approve ? 'APPROVED_BOOKING' : 'REJECTED_BOOKING',
      target: `${updated.id} (${updated.venueName})`,
      affectedCollection: COLLECTIONS.BOOKINGS,
      affectedDocumentId: updated.id,
      details: reason || (approve ? 'Booking confirmed.' : 'Booking rejected.'),
      updatedValues: { status: updated.status },
    }),
  ]);

  return updated;
}

export async function superAdminOverrideBooking(
  bookingId: string,
  newStatus: BookingStatus,
  reason: string,
  actor: AuthContextUser
): Promise<Booking> {
  const cleanReason = cleanString(reason);
  if (!cleanReason) {
    throw Errors.invalidInput('A mandatory reason is required for Super Admin override.');
  }

  const db = getDb();
  const ref = db.collection(COLLECTIONS.BOOKINGS).doc(bookingId);
  const now = new Date().toISOString();

  const updated = await db.runTransaction(async (tx) => {
    const snap = await tx.get(ref);
    if (!snap.exists) throw Errors.notFound('Booking');
    const b = snap.data() as Booking;

    const lockRef = lockRefFor(b.venueId, b.date);
    const lockSnap = await tx.get(lockRef);

    if (newStatus === 'Approved') {
      const sameDaySnap = await tx.get(
        db
          .collection(COLLECTIONS.BOOKINGS)
          .where('venueId', '==', b.venueId)
          .where('date', '==', b.date)
          .where('status', '==', 'Approved')
      );
      const conflict = findOverlappingApproved(sameDaySnap.docs, b.startTime, b.endTime, b.id);
      if (conflict) {
        throw Errors.bookingConflict(
          `Double-booking protection: overlaps with "${conflict.eventName}" (${conflict.startTime}–${conflict.endTime}).`
        );
      }
    }

    const nextHistory = [
      ...(b.history || []),
      {
        action: 'SUPERADMIN_OVERRIDE',
        actorId: actor.uid,
        actorName: actor.fullName,
        actorRole: actor.role,
        status: newStatus,
        note: cleanReason,
        timestamp: now,
      },
    ];

    const nextVersion = lockSnap.exists ? ((lockSnap.data() as { version?: number }).version || 0) + 1 : 1;
    tx.set(lockRef, { venueId: b.venueId, date: b.date, version: nextVersion, updatedAt: now });

    tx.update(ref, {
      status: newStatus,
      overrideReason: cleanReason,
      decidedById: actor.uid,
      decidedByName: actor.fullName,
      decidedAt: now,
      history: nextHistory,
      updatedAt: now,
    });

    return { ...b, prevStatus: b.status, status: newStatus, overrideReason: cleanReason, history: nextHistory, updatedAt: now };
  });

  await Promise.all([
    createNotification({
      userId: updated.requesterId,
      targetRoles: [updated.requesterRole, 'admin'],
      title: 'Booking Status Overridden',
      message: `${updated.eventName} updated to ${newStatus} by Super Admin. Reason: ${cleanReason}`,
      type: 'warning',
      notificationType: 'BOOKING_APPROVED',
      relatedEntityId: updated.id,
    }),
    appendAuditLog({
      actorId: actor.uid,
      actorName: actor.fullName,
      actorRole: actor.role,
      action: 'SUPERADMIN_OVERRIDE',
      target: `${updated.id} -> ${newStatus}`,
      affectedCollection: COLLECTIONS.BOOKINGS,
      affectedDocumentId: updated.id,
      details: cleanReason,
      previousValues: { status: updated.prevStatus },
      updatedValues: { status: newStatus },
    }),
  ]);

  const { prevStatus: _ignored, ...cleanBooking } = updated;
  return cleanBooking;
}

export async function listBookingsForUser(
  actor: AuthContextUser,
  params: {
    search?: string;
    status?: BookingStatus;
    venueId?: string;
    department?: string;
    fromDate?: string;
    toDate?: string;
    page?: number;
    pageSize?: number;
  }
): Promise<{ items: Booking[]; total: number; totalPages: number }> {
  let query: FirebaseFirestore.Query = getDb().collection(COLLECTIONS.BOOKINGS);

  if (actor.role === 'student') {
    query = query.where('requesterId', '==', actor.uid);
  } else if (params.venueId) {
    query = query.where('venueId', '==', params.venueId);
  }

  const snap = await query.limit(500).get();
  let items = snap.docs.map((d) => d.data() as Booking);

  if (actor.role === 'faculty') {
    items = items.filter(
      (b) =>
        b.requesterId === actor.uid ||
        b.department === actor.department ||
        (b.requesterRole === 'student' && b.status === 'Pending')
    );
  }

  if (params.status) items = items.filter((b) => b.status === params.status);
  if (params.venueId) items = items.filter((b) => b.venueId === params.venueId);
  if (params.department) items = items.filter((b) => b.department === params.department);
  if (params.fromDate) items = items.filter((b) => b.date >= params.fromDate!);
  if (params.toDate) items = items.filter((b) => b.date <= params.toDate!);
  if (params.search) {
    const q = params.search.toLowerCase();
    items = items.filter(
      (b) =>
        b.id.toLowerCase().includes(q) ||
        b.eventName.toLowerCase().includes(q) ||
        b.venueName.toLowerCase().includes(q) ||
        b.requesterName.toLowerCase().includes(q)
    );
  }

  items.sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  const page = Math.max(1, params.page || 1);
  const pageSize = Math.min(100, Math.max(1, params.pageSize || 20));
  const total = items.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  return {
    items: items.slice((page - 1) * pageSize, page * pageSize),
    total,
    totalPages,
  };
}

export async function listBookingConflicts(): Promise<{ pending: Booking; conflict: Booking }[]> {
  const snap = await getDb().collection(COLLECTIONS.BOOKINGS).limit(500).get();
  const all = snap.docs.map((d) => d.data() as Booking);
  const approved = all.filter((b) => b.status === 'Approved');
  const waiting = all.filter((b) => b.status === 'Pending' || b.status === 'Under Review');

  const pairs: { pending: Booking; conflict: Booking }[] = [];
  for (const p of waiting) {
    const hit = approved.find(
      (a) =>
        a.id !== p.id &&
        a.venueId === p.venueId &&
        a.date === p.date &&
        timesOverlap(p.startTime, p.endTime, a.startTime, a.endTime)
    );
    if (hit) pairs.push({ pending: p, conflict: hit });
  }
  return pairs;
}
