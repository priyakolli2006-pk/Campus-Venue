import { onSchedule } from 'firebase-functions/v2/scheduler';
import { CAMPUS_DEFAULTS, COLLECTIONS } from '../config/constants';
import { getDb } from '../config/firebase';
import { logger } from '../shared/utils/logger';
import { getTodayDateString } from '../shared/utils/time';
import { computeAnalyticsReport, refreshPublicSummary } from '../modules/analytics/analytics.service';

/**
 * Aggregates safe public counts and daily analytics snapshot, and cleans up
 * expired rate-limit documents.
 */
export const aggregateDailyAnalytics = onSchedule(
  {
    schedule: 'every 60 minutes',
    region: CAMPUS_DEFAULTS.REGION,
    timeZone: CAMPUS_DEFAULTS.TIMEZONE,
  },
  async () => {
    const db = getDb();
    const today = getTodayDateString(CAMPUS_DEFAULTS.TIMEZONE);

    const [publicSummary, report] = await Promise.all([
      refreshPublicSummary(),
      computeAnalyticsReport(),
    ]);

    await db
      .collection(COLLECTIONS.ANALYTICS_DAILY)
      .doc(today)
      .set({
        date: today,
        publicSummary,
        bookings: report.bookings,
        infrastructure: {
          total: report.infrastructure.total,
          open: report.infrastructure.open,
          resolved: report.infrastructure.resolved,
        },
        updatedAt: new Date().toISOString(),
      });

    // Clean expired rate-limit buckets
    const now = Date.now();
    const expiredLimits = await db
      .collection(COLLECTIONS.RATE_LIMITS)
      .where('resetAtMs', '<', now)
      .limit(200)
      .get();
    if (!expiredLimits.empty) {
      const batch = db.batch();
      expiredLimits.docs.forEach((d) => batch.delete(d.ref));
      await batch.commit();
    }

    logger.info('aggregateDailyAnalytics finished', {
      today,
      cleanedRateLimits: expiredLimits.size,
    });
  }
);
