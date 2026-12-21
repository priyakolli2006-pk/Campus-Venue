import { COLLECTIONS } from '../../config/constants';
import { getDb } from '../../config/firebase';
import { Errors } from '../../shared/errors/AppError';
import type {
  AuthContextUser,
  InfrastructureCategory,
  MaintenanceStatus,
  MaintenanceTicket,
  Venue,
} from '../../shared/types/models';
import { buildShortId, cleanString } from '../../shared/utils/sanitize';
import { appendAuditLog } from '../auditLogs/auditLogs.service';
import { createNotification } from '../notifications/notifications.service';

export async function createMaintenanceTicket(
  data: {
    venueId: string;
    category: InfrastructureCategory;
    equipmentId?: string;
    equipmentName: string;
    issueTitle: string;
    description: string;
    priority: MaintenanceTicket['priority'];
    attachmentName?: string;
    attachmentUrls: string[];
    blocksVenue?: boolean;
  },
  actor: AuthContextUser
): Promise<MaintenanceTicket> {
  const db = getDb();
  const venueRef = db.collection(COLLECTIONS.VENUES).doc(data.venueId);
  const venueSnap = await venueRef.get();
  if (!venueSnap.exists) throw Errors.notFound('Venue');
  const venue = venueSnap.data() as Venue;

  const id = buildShortId('MT');
  const now = new Date().toISOString();
  const shouldBlock = data.blocksVenue ?? data.priority === 'Critical';

  const ticket: MaintenanceTicket = {
    id,
    venueId: venue.id,
    venueName: venue.name,
    category: data.category,
    equipmentId: data.equipmentId,
    equipmentName: cleanString(data.equipmentName),
    issueTitle: cleanString(data.issueTitle),
    description: cleanString(data.description),
    priority: data.priority,
    status: 'Reported',
    reportedById: actor.uid,
    reportedBy: actor.fullName,
    reportedRole: actor.role,
    attachmentName: data.attachmentName,
    attachmentUrls: data.attachmentUrls,
    blocksVenue: shouldBlock,
    history: [
      {
        status: 'Reported',
        actorId: actor.uid,
        actorName: actor.fullName,
        actorRole: actor.role,
        note: `Reported ${data.priority} priority ${data.category} issue.`,
        timestamp: now,
      },
    ],
    createdAt: now,
    updatedAt: now,
  };

  await db.collection(COLLECTIONS.MAINTENANCE_TICKETS).doc(id).set(ticket);

  if (shouldBlock) {
    await venueRef.update({
      status: 'Maintenance',
      maintenanceNote: `Blocked due to critical ticket ${id}: ${ticket.issueTitle}`,
      updatedAt: now,
    });
  }

  await Promise.all([
    createNotification({
      targetRoles: ['admin', 'superadmin'],
      title: 'Infrastructure Issue Reported',
      message: `${ticket.issueTitle} at ${venue.name} (${ticket.priority} priority, ${ticket.category}).`,
      type: ticket.priority === 'Critical' ? 'error' : 'warning',
      notificationType: 'INFRASTRUCTURE_REPORTED',
      relatedEntityId: id,
      dedupeKey: `mt_reported_${id}`,
    }),
    appendAuditLog({
      actorId: actor.uid,
      actorName: actor.fullName,
      actorRole: actor.role,
      action: 'REPORTED_INFRASTRUCTURE_ISSUE',
      target: `${id} (${venue.name})`,
      affectedCollection: COLLECTIONS.MAINTENANCE_TICKETS,
      affectedDocumentId: id,
      details: `${ticket.issueTitle} [${ticket.priority}]${shouldBlock ? ' — venue blocked' : ''}.`,
      updatedValues: { status: 'Reported', priority: ticket.priority, blocksVenue: shouldBlock },
    }),
  ]);

  return ticket;
}

export async function updateMaintenanceTicketStatus(
  ticketId: string,
  updates: {
    status: MaintenanceStatus;
    assignedTo?: string;
    assignedToId?: string;
    resolutionNotes?: string;
    blocksVenue?: boolean;
    reopenVenue?: boolean;
  },
  actor: AuthContextUser
): Promise<MaintenanceTicket> {
  const db = getDb();
  const ref = db.collection(COLLECTIONS.MAINTENANCE_TICKETS).doc(ticketId);
  const snap = await ref.get();
  if (!snap.exists) throw Errors.notFound('Maintenance ticket');
  const prev = snap.data() as MaintenanceTicket;

  const now = new Date().toISOString();
  const isResolving = updates.status === 'Resolved' || updates.status === 'Closed';
  const nextBlocksVenue = isResolving
    ? false
    : updates.blocksVenue !== undefined
    ? updates.blocksVenue
    : prev.blocksVenue;

  const note =
    updates.resolutionNotes ||
    (updates.assignedTo ? `Assigned to ${updates.assignedTo}.` : `Status changed to ${updates.status}.`);

  const nextHistory = [
    ...(prev.history || []),
    {
      status: updates.status,
      actorId: actor.uid,
      actorName: actor.fullName,
      actorRole: actor.role,
      note,
      timestamp: now,
    },
  ];

  const patch: Partial<MaintenanceTicket> = {
    status: updates.status,
    assignedTo: updates.assignedTo !== undefined ? cleanString(updates.assignedTo) : prev.assignedTo,
    assignedToId: updates.assignedToId !== undefined ? updates.assignedToId : prev.assignedToId,
    resolutionNotes:
      updates.resolutionNotes !== undefined
        ? cleanString(updates.resolutionNotes)
        : prev.resolutionNotes,
    blocksVenue: nextBlocksVenue,
    history: nextHistory,
    updatedAt: now,
  };

  await ref.update(patch);

  // Sync venue blocking state cleanly
  const venueRef = db.collection(COLLECTIONS.VENUES).doc(prev.venueId);
  if (nextBlocksVenue && !prev.blocksVenue) {
    await venueRef.update({
      status: 'Maintenance',
      maintenanceNote: `Blocked due to ticket ${ticketId}: ${prev.issueTitle}`,
      updatedAt: now,
    });
  } else if (isResolving && updates.reopenVenue) {
    // Only reopen if no other unresolved blocking tickets exist for the venue
    const otherBlockers = await db
      .collection(COLLECTIONS.MAINTENANCE_TICKETS)
      .where('venueId', '==', prev.venueId)
      .where('blocksVenue', '==', true)
      .get();
    const stillBlocked = otherBlockers.docs.some((d) => {
      const t = d.data() as MaintenanceTicket;
      return t.id !== ticketId && t.status !== 'Resolved' && t.status !== 'Closed';
    });
    if (!stillBlocked) {
      await venueRef.update({
        status: 'Available',
        maintenanceNote: '',
        updatedAt: now,
      });
    }
  }

  await Promise.all([
    createNotification({
      userId: prev.reportedById,
      targetRoles: [prev.reportedRole, 'admin'],
      title: isResolving ? 'Maintenance Issue Resolved' : 'Maintenance Status Updated',
      message: `${prev.issueTitle} at ${prev.venueName} is now ${updates.status}.${
        patch.assignedTo ? ` Assigned: ${patch.assignedTo}.` : ''
      }`,
      type: isResolving ? 'success' : 'info',
      notificationType: 'MAINTENANCE_UPDATED',
      relatedEntityId: ticketId,
    }),
    appendAuditLog({
      actorId: actor.uid,
      actorName: actor.fullName,
      actorRole: actor.role,
      action: 'UPDATED_MAINTENANCE_STATUS',
      target: `${ticketId} (${prev.venueName})`,
      affectedCollection: COLLECTIONS.MAINTENANCE_TICKETS,
      affectedDocumentId: ticketId,
      details: `${prev.status} → ${updates.status}. ${note}`,
      previousValues: { status: prev.status, blocksVenue: prev.blocksVenue },
      updatedValues: { status: updates.status, blocksVenue: nextBlocksVenue },
    }),
  ]);

  return { ...prev, ...patch };
}

export async function listMaintenanceTickets(actor: AuthContextUser): Promise<MaintenanceTicket[]> {
  const snap = await getDb()
    .collection(COLLECTIONS.MAINTENANCE_TICKETS)
    .orderBy('createdAt', 'desc')
    .limit(300)
    .get();
  const all = snap.docs.map((d) => d.data() as MaintenanceTicket);
  if (actor.role === 'student') {
    return all.filter((t) => t.reportedById === actor.uid);
  }
  return all;
}
