import { COLLECTIONS } from '../../config/constants';
import { getDb } from '../../config/firebase';
import type { AuditLog, UserRole } from '../../shared/types/models';
import { logger } from '../../shared/utils/logger';

export interface AppendAuditInput {
  actorId: string;
  actorName: string;
  actorRole: UserRole;
  action: string;
  target: string;
  affectedCollection: string;
  affectedDocumentId: string;
  details: string;
  previousValues?: Record<string, unknown>;
  updatedValues?: Record<string, unknown>;
}

/**
 * Append-only audit log writer. Always executes via Admin SDK.
 * Never allows client mutations.
 */
export async function appendAuditLog(input: AppendAuditInput): Promise<AuditLog> {
  const db = getDb();
  const ref = db.collection(COLLECTIONS.AUDIT_LOGS).doc();
  const now = Date.now();
  const entry: AuditLog = {
    id: ref.id,
    timestamp: new Date(now).toISOString(),
    timestampMs: now,
    actorId: input.actorId,
    actorName: input.actorName,
    actorRole: input.actorRole,
    action: input.action,
    target: input.target,
    affectedCollection: input.affectedCollection,
    affectedDocumentId: input.affectedDocumentId,
    details: input.details,
    previousValues: input.previousValues,
    updatedValues: input.updatedValues,
  };

  await ref.set(entry);
  logger.info('Audit log recorded', {
    id: entry.id,
    action: entry.action,
    actorRole: entry.actorRole,
  });
  return entry;
}

export async function listAuditLogs(params: {
  search?: string;
  action?: string;
  actorRole?: UserRole;
  fromDate?: string;
  toDate?: string;
  page?: number;
  pageSize?: number;
}): Promise<{ items: AuditLog[]; total: number; totalPages: number }> {
  const db = getDb();
  let query: FirebaseFirestore.Query = db.collection(COLLECTIONS.AUDIT_LOGS);

  if (params.actorRole) {
    query = query.where('actorRole', '==', params.actorRole);
  }

  const snap = await query.orderBy('timestampMs', 'desc').limit(500).get();
  let items = snap.docs.map((d) => d.data() as AuditLog);

  if (params.action) {
    const a = params.action.toLowerCase();
    items = items.filter((l) => l.action.toLowerCase().includes(a));
  }
  if (params.search) {
    const q = params.search.toLowerCase();
    items = items.filter(
      (l) =>
        l.action.toLowerCase().includes(q) ||
        l.actorName.toLowerCase().includes(q) ||
        l.target.toLowerCase().includes(q) ||
        l.details.toLowerCase().includes(q)
    );
  }
  if (params.fromDate) {
    const fromMs = new Date(`${params.fromDate}T00:00:00Z`).getTime();
    items = items.filter((l) => l.timestampMs >= fromMs);
  }
  if (params.toDate) {
    const toMs = new Date(`${params.toDate}T23:59:59.999Z`).getTime();
    items = items.filter((l) => l.timestampMs <= toMs);
  }

  const page = Math.max(1, params.page || 1);
  const pageSize = Math.min(100, Math.max(1, params.pageSize || 20));
  const total = items.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const paginated = items.slice((page - 1) * pageSize, page * pageSize);

  return { items: paginated, total, totalPages };
}
