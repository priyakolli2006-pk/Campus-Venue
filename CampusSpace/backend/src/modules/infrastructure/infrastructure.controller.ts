import { requireAuth, requireRole } from '../../middleware/auth';
import { createCallable, ok } from '../../shared/utils/response';
import {
  createMaintenanceTicket,
  listMaintenanceTickets,
  updateMaintenanceTicketStatus,
} from './infrastructure.service';
import {
  createMaintenanceTicketSchema,
  updateMaintenanceStatusSchema,
} from './infrastructure.validators';

export const getMaintenanceTickets = createCallable('getMaintenanceTickets', async (request) => {
  const actor = await requireAuth(request);
  const items = await listMaintenanceTickets(actor);
  return ok(items);
});

export const reportMaintenanceIssue = createCallable('reportMaintenanceIssue', async (request) => {
  const actor = await requireRole(request, ['faculty', 'coordinator', 'maintenance', 'admin', 'superadmin']);
  const input = createMaintenanceTicketSchema.parse(request.data);
  const ticket = await createMaintenanceTicket(input, actor);
  return ok(ticket, 'Infrastructure issue ticket submitted.');
});

export const updateMaintenanceTicket = createCallable('updateMaintenanceTicket', async (request) => {
  const actor = await requireRole(request, ['maintenance', 'admin', 'superadmin']);
  const { ticketId, ...updates } = updateMaintenanceStatusSchema.parse(request.data);
  const ticket = await updateMaintenanceTicketStatus(ticketId, updates, actor);
  return ok(ticket, `Ticket updated to ${updates.status}.`);
});
