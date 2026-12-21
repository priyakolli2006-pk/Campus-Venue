import { z } from 'zod';
import { COLLECTIONS } from '../../config/constants';
import { getDb } from '../../config/firebase';
import { requireRole } from '../../middleware/auth';
import { Errors } from '../../shared/errors/AppError';
import { createCallable, ok } from '../../shared/utils/response';
import { isoDateSchema } from '../../shared/validators/schemas';
import { computeAnalyticsReport, refreshPublicSummary } from './analytics.service';

const dateRangeSchema = z.object({
  fromDate: isoDateSchema.optional(),
  toDate: isoDateSchema.optional(),
});

export const getPublicSummary = createCallable('getPublicSummary', async () => {
  const snap = await getDb().collection(COLLECTIONS.SYSTEM_STATS).doc('public').get();
  if (snap.exists) {
    return ok(snap.data());
  }
  const fresh = await refreshPublicSummary();
  return ok(fresh);
});

export const getAnalyticsReport = createCallable('getAnalyticsReport', async (request) => {
  await requireRole(request, ['admin', 'superadmin']);
  const { fromDate, toDate } = dateRangeSchema.parse(request.data || {});
  if (fromDate && toDate && fromDate > toDate) {
    throw Errors.invalidInput('Start date cannot be later than end date.');
  }
  const report = await computeAnalyticsReport({ fromDate, toDate });
  return ok(report);
});
