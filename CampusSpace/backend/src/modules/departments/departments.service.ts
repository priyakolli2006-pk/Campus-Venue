import { COLLECTIONS } from '../../config/constants';
import { getDb } from '../../config/firebase';
import { Errors } from '../../shared/errors/AppError';
import type { AuthContextUser, CampusBuilding, Department } from '../../shared/types/models';
import { cleanString, normalizeCode, normalizeEmail } from '../../shared/utils/sanitize';
import { appendAuditLog } from '../auditLogs/auditLogs.service';

export async function createDepartment(
  data: {
    name: string;
    code: string;
    hodName: string;
    hodUserId?: string;
    email: string;
    activeVenues: number;
  },
  actor: AuthContextUser
): Promise<Department> {
  const db = getDb();
  const code = normalizeCode(data.code);

  const dup = await db.collection(COLLECTIONS.DEPARTMENTS).where('code', '==', code).limit(1).get();
  if (!dup.empty) {
    throw Errors.conflict(`Department code ${code} already exists.`, 'DEPARTMENT_EXISTS');
  }

  const ref = db.collection(COLLECTIONS.DEPARTMENTS).doc(`dept-${code.toLowerCase()}`);
  const now = new Date().toISOString();
  const dept: Department = {
    id: ref.id,
    name: cleanString(data.name),
    code,
    hodName: cleanString(data.hodName),
    hodUserId: data.hodUserId,
    email: normalizeEmail(data.email),
    activeVenues: data.activeVenues,
    active: true,
    createdAt: now,
    updatedAt: now,
  };

  await ref.set(dept);
  await appendAuditLog({
    actorId: actor.uid,
    actorName: actor.fullName,
    actorRole: actor.role,
    action: 'ADDED_DEPARTMENT',
    target: `${dept.name} (${dept.code})`,
    affectedCollection: COLLECTIONS.DEPARTMENTS,
    affectedDocumentId: ref.id,
    details: `Created department with HOD ${dept.hodName}.`,
    updatedValues: { name: dept.name, code: dept.code, hodName: dept.hodName },
  });
  return dept;
}

export async function updateDepartment(
  departmentId: string,
  updates: Partial<Pick<Department, 'name' | 'hodName' | 'hodUserId' | 'email' | 'active'>>,
  actor: AuthContextUser
): Promise<Department> {
  const ref = getDb().collection(COLLECTIONS.DEPARTMENTS).doc(departmentId);
  const snap = await ref.get();
  if (!snap.exists) throw Errors.notFound('Department');

  const prev = snap.data() as Department;
  const now = new Date().toISOString();
  const patch: Partial<Department> = { updatedAt: now };
  if (updates.name !== undefined) patch.name = cleanString(updates.name);
  if (updates.hodName !== undefined) patch.hodName = cleanString(updates.hodName);
  if (updates.hodUserId !== undefined) patch.hodUserId = updates.hodUserId;
  if (updates.email !== undefined) patch.email = normalizeEmail(updates.email);
  if (updates.active !== undefined) patch.active = updates.active;

  await ref.update(patch);
  await appendAuditLog({
    actorId: actor.uid,
    actorName: actor.fullName,
    actorRole: actor.role,
    action: 'UPDATED_DEPARTMENT',
    target: `${prev.name} (${prev.code})`,
    affectedCollection: COLLECTIONS.DEPARTMENTS,
    affectedDocumentId: departmentId,
    details: 'Updated department record.',
    previousValues: { active: prev.active, hodName: prev.hodName },
    updatedValues: patch as Record<string, unknown>,
  });

  return { ...prev, ...patch };
}

export async function deleteDepartment(
  departmentId: string,
  actor: AuthContextUser
): Promise<void> {
  const db = getDb();
  const ref = db.collection(COLLECTIONS.DEPARTMENTS).doc(departmentId);
  const snap = await ref.get();
  if (!snap.exists) throw Errors.notFound('Department');
  const prev = snap.data() as Department;

  const linkedVenues = await db
    .collection(COLLECTIONS.VENUES)
    .where('departmentOwner', '==', prev.name)
    .where('active', '==', true)
    .limit(1)
    .get();
  if (!linkedVenues.empty) {
    throw Errors.conflict(
      'Cannot delete department with active venues. Deactivate it instead.',
      'DEPARTMENT_IN_USE'
    );
  }

  await ref.delete();
  await appendAuditLog({
    actorId: actor.uid,
    actorName: actor.fullName,
    actorRole: actor.role,
    action: 'DELETED_DEPARTMENT',
    target: `${prev.name} (${prev.code})`,
    affectedCollection: COLLECTIONS.DEPARTMENTS,
    affectedDocumentId: departmentId,
    details: 'Deleted unused department.',
    previousValues: { name: prev.name, code: prev.code },
  });
}

export async function createBuilding(
  data: {
    name: string;
    code: string;
    floors: number;
    totalVenues: number;
    accessibilityReady: boolean;
  },
  actor: AuthContextUser
): Promise<CampusBuilding> {
  const db = getDb();
  const code = normalizeCode(data.code);

  const dup = await db.collection(COLLECTIONS.BUILDINGS).where('code', '==', code).limit(1).get();
  if (!dup.empty) {
    throw Errors.conflict(`Building code ${code} already exists.`, 'BUILDING_EXISTS');
  }

  const ref = db.collection(COLLECTIONS.BUILDINGS).doc(`bld-${code.toLowerCase().replace(/[^a-z0-9]/g, '-')}`);
  const now = new Date().toISOString();
  const building: CampusBuilding = {
    id: ref.id,
    name: cleanString(data.name),
    code,
    floors: data.floors,
    totalVenues: data.totalVenues,
    accessibilityReady: data.accessibilityReady,
    active: true,
    createdAt: now,
    updatedAt: now,
  };

  await ref.set(building);
  await appendAuditLog({
    actorId: actor.uid,
    actorName: actor.fullName,
    actorRole: actor.role,
    action: 'ADDED_BUILDING',
    target: `${building.name} (${building.code})`,
    affectedCollection: COLLECTIONS.BUILDINGS,
    affectedDocumentId: ref.id,
    details: `Added building with ${building.floors} floors.`,
    updatedValues: { name: building.name, code: building.code, floors: building.floors },
  });
  return building;
}

export async function updateBuilding(
  buildingId: string,
  updates: Partial<Pick<CampusBuilding, 'name' | 'floors' | 'accessibilityReady' | 'active'>>,
  actor: AuthContextUser
): Promise<CampusBuilding> {
  const ref = getDb().collection(COLLECTIONS.BUILDINGS).doc(buildingId);
  const snap = await ref.get();
  if (!snap.exists) throw Errors.notFound('Building');
  const prev = snap.data() as CampusBuilding;

  const patch: Partial<CampusBuilding> = {
    updatedAt: new Date().toISOString(),
  };
  if (updates.name !== undefined) patch.name = cleanString(updates.name);
  if (updates.floors !== undefined) patch.floors = updates.floors;
  if (updates.accessibilityReady !== undefined) patch.accessibilityReady = updates.accessibilityReady;
  if (updates.active !== undefined) patch.active = updates.active;

  await ref.update(patch);
  await appendAuditLog({
    actorId: actor.uid,
    actorName: actor.fullName,
    actorRole: actor.role,
    action: 'UPDATED_BUILDING',
    target: `${prev.name} (${prev.code})`,
    affectedCollection: COLLECTIONS.BUILDINGS,
    affectedDocumentId: buildingId,
    details: 'Updated campus building.',
    previousValues: { active: prev.active, floors: prev.floors },
    updatedValues: patch as Record<string, unknown>,
  });
  return { ...prev, ...patch };
}
