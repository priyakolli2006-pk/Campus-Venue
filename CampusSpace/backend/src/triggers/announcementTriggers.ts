import { onSchedule } from 'firebase-functions/v2/scheduler';
import { CAMPUS_DEFAULTS, COLLECTIONS } from '../config/constants';
import { getDb } from '../config/firebase';
import type { Announcement } from '../shared/types/models';
import { logger } from '../shared/utils/logger';
import { createNotification } from '../modules/notifications/notifications.service';

/**
 * Publishes scheduled announcements whose scheduledAt timestamp has passed
 * and dispatches deduplicated notifications once.
 */
export const publishScheduledAnnouncements = onSchedule(
  {
    schedule: 'every 15 minutes',
    region: CAMPUS_DEFAULTS.REGION,
    timeZone: CAMPUS_DEFAULTS.TIMEZONE,
  },
  async () => {
    const db = getDb();
    const nowIso = new Date().toISOString();

    const snap = await db
      .collection(COLLECTIONS.ANNOUNCEMENTS)
      .where('published', '==', false)
      .where('active', '==', true)
      .limit(100)
      .get();

    let publishedCount = 0;
    for (const doc of snap.docs) {
      const ann = doc.data() as Announcement;
      if (!ann.scheduledAt || ann.scheduledAt > nowIso) continue;

      await doc.ref.update({
        published: true,
        notificationDispatched: true,
        updatedAt: nowIso,
      });

      if (!ann.notificationDispatched) {
        await createNotification({
          targetRoles: ann.targetRoles,
          title: 'New Campus Announcement',
          message: ann.title,
          type: 'info',
          notificationType: 'ANNOUNCEMENT',
          relatedEntityId: ann.id,
          dedupeKey: `ann_pub_${ann.id}`,
        });
      }
      publishedCount++;
    }

    logger.info('publishScheduledAnnouncements finished', { publishedCount });
  }
);
