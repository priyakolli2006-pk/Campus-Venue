import { COLLECTIONS } from '../config/constants';
import { getDb } from '../config/firebase';
import { Errors } from '../shared/errors/AppError';

/**
 * Lightweight Firestore-backed sliding-window rate limiter for sensitive public endpoints.
 */
export async function enforceRateLimit(
  bucketKey: string,
  maxRequests: number,
  windowMs: number
): Promise<void> {
  const safeKey = bucketKey.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 120);
  const ref = getDb().collection(COLLECTIONS.RATE_LIMITS).doc(safeKey);
  const now = Date.now();

  await getDb().runTransaction(async (tx) => {
    const snap = await tx.get(ref);
    if (!snap.exists) {
      tx.set(ref, {
        count: 1,
        resetAtMs: now + windowMs,
        updatedAt: new Date(now).toISOString(),
      });
      return;
    }

    const data = snap.data() as { count?: number; resetAtMs?: number };
    if (!data.resetAtMs || now >= data.resetAtMs) {
      tx.set(ref, {
        count: 1,
        resetAtMs: now + windowMs,
        updatedAt: new Date(now).toISOString(),
      });
      return;
    }

    const nextCount = (data.count || 0) + 1;
    if (nextCount > maxRequests) {
      throw Errors.rateLimited();
    }

    tx.update(ref, {
      count: nextCount,
      updatedAt: new Date(now).toISOString(),
    });
  });
}
