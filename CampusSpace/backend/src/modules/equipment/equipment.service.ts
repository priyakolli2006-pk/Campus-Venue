import { COLLECTIONS } from '../../config/constants';
import { getDb } from '../../config/firebase';
import { Errors } from '../../shared/errors/AppError';
import type { AuthContextUser, EquipmentItem, Venue } from '../../shared/types/models';
import { buildShortId, cleanString } from '../../shared/utils/sanitize';
import { getTodayDateString } from '../../shared/utils/time';
import { appendAuditLog } from '../auditLogs/auditLogs.service';
import { createNotification } from '../notifications/notifications.service';

export async function listEquipment(venueId?: string): Promise<EquipmentItem[]> {
  let query: FirebaseFirestore.Query = getDb().collection(COLLECTIONS.EQUIPMENT);
  if (venueId) query = query.where('venueId', '==', venueId);
  const snap = await query.get();
  return snap.docs
    .map((d) => d.data() as EquipmentItem)
    .filter((e) => e.active !== false)
    .sort((a, b) => a.name.localeCompare(b.name));
}

export async function createEquipment(
  data: {
    name: string;
    category: string;
    venueId: string;
    condition: EquipmentItem['condition'];
    quantity: number;
    maintenanceHistory: string;
  },
  actor: AuthContextUser
): Promise<EquipmentItem> {
  const db = getDb();
  const venueSnap = await db.collection(COLLECTIONS.VENUES).doc(data.venueId).get();
  if (!venueSnap.exists) throw Errors.notFound('Venue');
  const venue = venueSnap.data() as Venue;

  const id = buildShortId('EQ');
  const now = new Date().toISOString();
  const item: EquipmentItem = {
    id,
    name: cleanString(data.name),
    category: cleanString(data.category),
    venueId: venue.id,
    venueName: venue.name,
    condition: data.condition,
    quantity: data.quantity,
    lastChecked: getTodayDateString(),
    maintenanceHistory: cleanString(data.maintenanceHistory),
    history: [
      {
        condition: data.condition,
        note: cleanString(data.maintenanceHistory),
        actorId: actor.uid,
        actorName: actor.fullName,
        timestamp: now,
      },
    ],
    active: true,
    createdAt: now,
    updatedAt: now,
  };

  await db.collection(COLLECTIONS.EQUIPMENT).doc(id).set(item);
  await appendAuditLog({
    actorId: actor.uid,
    actorName: actor.fullName,
    actorRole: actor.role,
    action: 'ADDED_EQUIPMENT',
    target: `${item.name} (${venue.name})`,
    affectedCollection: COLLECTIONS.EQUIPMENT,
    affectedDocumentId: id,
    details: `Added ${item.quantity}x ${item.category}.`,
    updatedValues: { name: item.name, venueId: venue.id, condition: item.condition },
  });
  return item;
}

export async function updateEquipment(
  equipmentId: string,
  updates: {
    name?: string;
    category?: string;
    venueId?: string;
    quantity?: number;
    condition?: EquipmentItem['condition'];
    note?: string;
  },
  actor: AuthContextUser
): Promise<EquipmentItem> {
  const db = getDb();
  const ref = db.collection(COLLECTIONS.EQUIPMENT).doc(equipmentId);
  const snap = await ref.get();
  if (!snap.exists) throw Errors.notFound('Equipment');
  const prev = snap.data() as EquipmentItem;

  const now = new Date().toISOString();
  const patch: Partial<EquipmentItem> = { updatedAt: now };
  if (updates.name !== undefined) patch.name = cleanString(updates.name);
  if (updates.category !== undefined) patch.category = cleanString(updates.category);
  if (updates.quantity !== undefined) patch.quantity = updates.quantity;

  if (updates.venueId && updates.venueId !== prev.venueId) {
    const venueSnap = await db.collection(COLLECTIONS.VENUES).doc(updates.venueId).get();
    if (!venueSnap.exists) throw Errors.notFound('Target Venue');
    const venue = venueSnap.data() as Venue;
    patch.venueId = venue.id;
    patch.venueName = venue.name;
  }

  if (updates.condition) {
    patch.condition = updates.condition;
    patch.lastChecked = getTodayDateString();
    const note = cleanString(updates.note || `Condition changed to ${updates.condition}.`);
    patch.maintenanceHistory = note;
    patch.history = [
      {
        condition: updates.condition,
        note,
        actorId: actor.uid,
        actorName: actor.fullName,
        timestamp: now,
      },
      ...(prev.history || []),
    ].slice(0, 50);
  }

  await ref.update(patch);

  if (updates.condition === 'Out of Order' && prev.condition !== 'Out of Order') {
    await createNotification({
      targetRoles: ['admin', 'superadmin'],
      title: 'Equipment Out of Order',
      message: `${prev.name} at ${patch.venueName || prev.venueName} marked Out of Order by ${actor.fullName}.`,
      type: 'warning',
      notificationType: 'MAINTENANCE_UPDATED',
      relatedEntityId: equipmentId,
    });
  }

  await appendAuditLog({
    actorId: actor.uid,
    actorName: actor.fullName,
    actorRole: actor.role,
    action: 'UPDATED_EQUIPMENT',
    target: `${prev.name} (${prev.venueName})`,
    affectedCollection: COLLECTIONS.EQUIPMENT,
    affectedDocumentId: equipmentId,
    details: updates.note || `Updated equipment${updates.condition ? ` condition to ${updates.condition}` : ''}.`,
    previousValues: { condition: prev.condition, venueId: prev.venueId, quantity: prev.quantity },
    updatedValues: patch as Record<string, unknown>,
  });

  return { ...prev, ...patch };
}

export async function deleteEquipment(equipmentId: string, actor: AuthContextUser): Promise<void> {
  const ref = getDb().collection(COLLECTIONS.EQUIPMENT).doc(equipmentId);
  const snap = await ref.get();
  if (!snap.exists) throw Errors.notFound('Equipment');
  const prev = snap.data() as EquipmentItem;

  await ref.update({ active: false, updatedAt: new Date().toISOString() });
  await appendAuditLog({
    actorId: actor.uid,
    actorName: actor.fullName,
    actorRole: actor.role,
    action: 'DELETED_EQUIPMENT',
    target: `${prev.name} (${prev.venueName})`,
    affectedCollection: COLLECTIONS.EQUIPMENT,
    affectedDocumentId: equipmentId,
    details: 'Removed equipment item from active inventory.',
    previousValues: { active: prev.active },
    updatedValues: { active: false },
  });
}
