import { z } from 'zod';
import { requireRole } from '../../middleware/auth';
import { createCallable, ok } from '../../shared/utils/response';
import { paginationSchema, userRoleSchema, isoDateSchema } from '../../shared/validators/schemas';
import { listAuditLogs } from './auditLogs.service';

const listAuditLogsSchema = paginationSchema.extend({
  search: z.string().trim().max(120).optional(),
  action: z.string().trim().max(80).optional(),
  actorRole: userRoleSchema.optional(),
  fromDate: isoDateSchema.optional(),
  toDate: isoDateSchema.optional(),
});

export const getAuditLogs = createCallable('getAuditLogs', async (request) => {
  await requireRole(request, ['superadmin']);
  const params = listAuditLogsSchema.parse(request.data || {});
  const result = await listAuditLogs(params);
  return ok(result);
});
