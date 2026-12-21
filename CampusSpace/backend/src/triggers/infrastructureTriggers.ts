import { onSchedule } from 'firebase-functions/v2/scheduler';
import { CAMPUS_DEFAULTS, COLLECTIONS } from '../config/constants';
import { getDb } from '../config/firebase';
import type { MaintenanceTicket } from '../shared/types/models';
import { logger } from '../shared/utils/logger';
import { createNotification } from '../modules/notifications/notifications.service';

/**
 * Sends escalation reminders for Critical infrastructure failures that remain
 * Reported/unassigned past the escalation threshold.
 */
export const escalateCriticalInfrastructureIssues = onSchedule(
  {
    schedule: 'every 15 minutes',
    region: CAMPUS_DEFAULTS.REGION,
    timeZone: CAMPUS_DEFAULTS.TIMEZONE,
  },
  async () => {
    const db = getDb();
    const now = Date.now();
    const thresholdMs = CAMPUS_DEFAULTS.SIR_ESCALATION_ADMIN_SECONDS * 1000;

    const snap = await db
      .collection(COLLECTIONS.MAINTENANCE_TICKETS)
      .where('priority', '==', 'Critical')
      .limit(100)
      .get();

    let escalatedCount = 0;
    for (const doc of snap.docs) {
      const t = doc.data() as MaintenanceTicket;
      if (t.status !== 'Reported' || t.escalatedAt) continue;

      const ageMs = now - new Date(t.createdAt).getTime();
      if (ageMs < thresholdMs) continue;

      const nowIso = new Date(now).toISOString();
      await doc.ref.update({ escalatedAt: nowIso, updatedAt: nowIso });
      await createNotification({
        targetRoles: ['admin', 'superadmin'],
        title: 'Critical Issue Escalation',
        message: `Unassigned critical issue "${t.issueTitle}" at ${t.venueName} requires immediate attention.`,
        type: 'error',
        notificationType: 'INFRASTRUCTURE_REPORTED',
        relatedEntityId: t.id,
        dedupeKey: `mt_escalated_${t.id}`,
      });
      escalatedCount++;
    }

    logger.info('escalateCriticalInfrastructureIssues finished', { escalatedCount });
  }
);
