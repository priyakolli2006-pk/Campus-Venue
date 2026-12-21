import { COLLECTIONS } from '../../config/constants';
import { getDb } from '../../config/firebase';
import { Errors } from '../../shared/errors/AppError';
import type { AuthContextUser, Booking, Venue, VenueCategory, VenueStatus } from '../../shared/types/models';
import { buildShortId, cleanString, normalizeCode } from '../../shared/utils/sanitize';
import { getTodayDateString } from '../../shared/utils/time';
import { appendAuditLog } from '../auditLogs/auditLogs.service';
import { createNotification } from '../notifications/notifications.service';

export async function listVenues(params: {
  search?: string;
  category?: VenueCategory;
  status?: VenueStatus;
  minCapacity?: number;
  department?: string;
  includeInactive?: boolean;
}): Promise<Venue[]> {
  let query: FirebaseFirestore.Query = getDb().collection(COLLECTIONS.VENUES);
  if (params.category) query = query.where('category', '==', params.category);
  if (params.status) query = query.where('status', '==', params.status);

  const snap = await query.get();
  let venues = snap.docs.map((d) => d.data() as Venue);

  if (!params.includeInactive) {
    venues = venues.filter((v) => v.active !== false);
  }
  if (params.department) {
    venues = venues.filter((v) => v.departmentOwner === params.department);
  }
  if (params.minCapacity && params.minCapacity > 0) {
    venues = venues.filter((v) => v.capacity >= params.minCapacity!);
  }
  if (params.search) {
    const q = params.search.toLowerCase();
    venues = venues.filter(
      (v) =>
        v.name.toLowerCase().includes(q) ||
        v.code.toLowerCase().includes(q) ||
        v.building.toLowerCase().includes(q) ||
        v.location.toLowerCase().includes(q) ||
        v.equipment.some((eq) => eq.toLowerCase().includes(q))
    );
  }

  venues.sort((a, b) => a.name.localeCompare(b.name));
  return venues;
}

export async function createVenue(
  data: Omit<Venue, 'id' | 'active' | 'createdAt' | 'updatedAt'>,
  actor: AuthContextUser
): Promise<Venue> {
  const db = getDb();
  const code = normalizeCode(data.code);

  const dup = await db.collection(COLLECTIONS.VENUES).where('code', '==', code).limit(1).get();
  if (!dup.empty) {
    throw Errors.conflict(`Venue code ${code} is already registered.`, 'VENUE_CODE_EXISTS');
  }

  const id = buildShortId('ven').toLowerCase();
  const now = new Date().toISOString();
  const venue: Venue = {
    ...data,
    id,
    code,
    name: cleanString(data.name),
    building: cleanString(data.building),
    floor: cleanString(data.floor),
    location: cleanString(data.location),
    departmentOwner: cleanString(data.departmentOwner),
    active: true,
    createdAt: now,
    updatedAt: now,
  };

  await db.collection(COLLECTIONS.VENUES).doc(id).set(venue);
  await appendAuditLog({
    actorId: actor.uid,
    actorName: actor.fullName,
    actorRole: actor.role,
    action: 'CREATED_VENUE',
    target: `${venue.name} (${venue.code})`,
    affectedCollection: COLLECTIONS.VENUES,
    affectedDocumentId: id,
    details: `Added ${venue.category} with capacity ${venue.capacity}.`,
    updatedValues: { name: venue.name, code: venue.code, capacity: venue.capacity, status: venue.status },
  });
  return venue;
}

export async function updateVenue(
  venueId: string,
  updates: Partial<Omit<Venue, 'id' | 'createdAt' | 'maintenanceNote'>> & {
    maintenanceNote?: string | null;
  },
  actor: AuthContextUser
): Promise<Venue> {
  const db = getDb();
  const ref = db.collection(COLLECTIONS.VENUES).doc(venueId);
  const snap = await ref.get();
  if (!snap.exists) throw Errors.notFound('Venue');

  const prev = snap.data() as Venue;
  const now = new Date().toISOString();
  const patch: Record<string, unknown> = { updatedAt: now };

  if (updates.name !== undefined) patch.name = cleanString(updates.name);
  if (updates.category !== undefined) patch.category = updates.category;
  if (updates.building !== undefined) patch.building = cleanString(updates.building);
  if (updates.floor !== undefined) patch.floor = cleanString(updates.floor);
  if (updates.location !== undefined) patch.location = cleanString(updates.location);
  if (updates.capacity !== undefined) patch.capacity = updates.capacity;
  if (updates.status !== undefined) patch.status = updates.status;
  if (updates.operatingHours !== undefined) patch.operatingHours = cleanString(updates.operatingHours);
  if (updates.description !== undefined) patch.description = cleanString(updates.description);
  if (updates.facilities !== undefined) patch.facilities = updates.facilities;
  if (updates.equipment !== undefined) patch.equipment = updates.equipment;
  if (updates.rules !== undefined) patch.rules = updates.rules;
  if (updates.departmentOwner !== undefined) patch.departmentOwner = cleanString(updates.departmentOwner);
  if (updates.imageUrl !== undefined) patch.imageUrl = updates.imageUrl;
  if (updates.active !== undefined) patch.active = updates.active;
  if (updates.maintenanceNote === null) {
    patch.maintenanceNote = '';
  } else if (updates.maintenanceNote !== undefined) {
    patch.maintenanceNote = cleanString(updates.maintenanceNote);
  }

  await ref.update(patch);

  // If venue status changed, notify owners of upcoming bookings for that venue
  if (updates.status && updates.status !== prev.status) {
    const today = getTodayDateString();
    const upcomingSnap = await db
      .collection(COLLECTIONS.BOOKINGS)
      .where('venueId', '==', venueId)
      .where('date', '>=', today)
      .get();

    const affected = upcomingSnap.docs
      .map((d) => d.data() as Booking)
      .filter((b) => b.status === 'Approved' || b.status === 'Pending' || b.status === 'Under Review');

    await Promise.all(
      affected.map((b) =>
        createNotification({
          userId: b.requesterId,
          targetRoles: [b.requesterRole],
          title: 'Venue Availability Changed',
          message: `${prev.name} status changed from ${prev.status} to ${updates.status}.${
            updates.maintenanceNote ? ` Note: ${updates.maintenanceNote}` : ''
          }`,
          type: updates.status === 'Maintenance' ? 'warning' : 'info',
          notificationType: 'VENUE_AVAILABILITY_CHANGED',
          relatedEntityId: venueId,
          dedupeKey: `venue_status_${venueId}_${updates.status}_${b.id}_${now.slice(0, 13)}`,
        })
      )
    );
  }

  await appendAuditLog({
    actorId: actor.uid,
    actorName: actor.fullName,
    actorRole: actor.role,
    action: 'UPDATED_VENUE',
    target: `${prev.name} (${prev.code})`,
    affectedCollection: COLLECTIONS.VENUES,
    affectedDocumentId: venueId,
    details: `Updated venue${updates.status ? ` (status: ${prev.status} → ${updates.status})` : ''}.`,
    previousValues: { status: prev.status, capacity: prev.capacity, active: prev.active },
    updatedValues: patch,
  });

  const merged = { ...prev, ...patch } as Venue;
  if (updates.maintenanceNote === null) merged.maintenanceNote = undefined;
  return merged;
}

export async function deleteVenue(venueId: string, actor: AuthContextUser): Promise<void> {
  const db = getDb();
  const ref = db.collection(COLLECTIONS.VENUES).doc(venueId);
  const snap = await ref.get();
  if (!snap.exists) throw Errors.notFound('Venue');
  const prev = snap.data() as Venue;

  const today = getTodayDateString();
  const activeBookings = await db
    .collection(COLLECTIONS.BOOKINGS)
    .where('venueId', '==', venueId)
    .where('date', '>=', today)
    .get();
  const hasActive = activeBookings.docs.some((d) => {
    const b = d.data() as Booking;
    return b.status === 'Approved' || b.status === 'Pending' || b.status === 'Under Review';
  });
  if (hasActive) {
    throw Errors.conflict(
      'Cannot deactivate/delete venue with upcoming active bookings.',
      'VENUE_HAS_BOOKINGS'
    );
  }

  await ref.update({ active: false, status: 'Inactive', updatedAt: new Date().toISOString() });
  await appendAuditLog({
    actorId: actor.uid,
    actorName: actor.fullName,
    actorRole: actor.role,
    action: 'DEACTIVATED_VENUE',
    target: `${prev.name} (${prev.code})`,
    affectedCollection: COLLECTIONS.VENUES,
    affectedDocumentId: venueId,
    details: 'Soft-deleted/deactivated venue.',
    previousValues: { active: prev.active, status: prev.status },
    updatedValues: { active: false, status: 'Inactive' },
  });
}
