import { onSchedule } from 'firebase-functions/v2/scheduler';
import { CAMPUS_DEFAULTS, COLLECTIONS } from '../config/constants';
import { getDb } from '../config/firebase';
import type { Booking } from '../shared/types/models';
import { logger } from '../shared/utils/logger';
import { getCurrentTimeString, getTodayDateString } from '../shared/utils/time';
import { createNotification } from '../modules/notifications/notifications.service';

/**
 * Periodically marks past Approved bookings as Completed and expires stale
 * Pending / Under Review bookings whose scheduled end time has already passed.
 */
export const processExpiredBookings = onSchedule(
  {
    schedule: 'every 30 minutes',
    region: CAMPUS_DEFAULTS.REGION,
    timeZone: CAMPUS_DEFAULTS.TIMEZONE,
  },
  async () => {
    const db = getDb();
    const today = getTodayDateString(CAMPUS_DEFAULTS.TIMEZONE);
    const nowTime = getCurrentTimeString(CAMPUS_DEFAULTS.TIMEZONE);
    const nowIso = new Date().toISOString();

    const snap = await db
      .collection(COLLECTIONS.BOOKINGS)
      .where('date', '<=', today)
      .limit(400)
      .get();

    let completedCount = 0;
    let expiredCount = 0;

    for (const doc of snap.docs) {
      const b = doc.data() as Booking;
      const isPast = b.date < today || (b.date === today && b.endTime <= nowTime);
      if (!isPast) continue;

      if (b.status === 'Approved') {
        await doc.ref.update({
          status: 'Completed',
          updatedAt: nowIso,
          history: [
            ...(b.history || []),
            {
              action: 'AUTO_COMPLETED',
              actorId: 'system',
              actorName: 'CampusSpace Scheduler',
              actorRole: 'superadmin',
              status: 'Completed',
              note: 'Automatically marked completed after scheduled end time.',
              timestamp: nowIso,
            },
          ],
        });
        completedCount++;
      } else if (b.status === 'Pending' || b.status === 'Under Review') {
        await doc.ref.update({
          status: 'Cancelled',
          rejectionReason: 'Request expired before approval.',
          updatedAt: nowIso,
          history: [
            ...(b.history || []),
            {
              action: 'AUTO_EXPIRED',
              actorId: 'system',
              actorName: 'CampusSpace Scheduler',
              actorRole: 'superadmin',
              status: 'Cancelled',
              note: 'Expired automatically as scheduled slot passed.',
              timestamp: nowIso,
            },
          ],
        });
        await createNotification({
          userId: b.requesterId,
          targetRoles: [b.requesterRole],
          title: 'Booking Request Expired',
          message: `Your pending request "${b.eventName}" for ${b.date} expired before review.`,
          type: 'warning',
          notificationType: 'BOOKING_CANCELLED',
          relatedEntityId: b.id,
          dedupeKey: `bk_expired_${b.id}`,
        });
        expiredCount++;
      }
    }

    logger.info('processExpiredBookings finished', { completedCount, expiredCount });
  }
);
