import React, { createContext, useContext, useEffect, useState } from 'react';
import type {
  Announcement,
  AppNotification,
  AuditLog,
  BackupSnapshot,
  Booking,
  CampusBuilding,
  Department,
  EquipmentItem,
  MaintenanceStatus,
  MaintenanceTicket,
  RolePermission,
  SystemSettings,
  UserAccount,
  UserRole,
  Venue,
} from '@/types';
import {
  INITIAL_ANNOUNCEMENTS,
  INITIAL_AUDIT_LOGS,
  INITIAL_BACKUPS,
  INITIAL_BOOKINGS,
  INITIAL_BUILDINGS,
  INITIAL_DEPARTMENTS,
  INITIAL_EQUIPMENT,
  INITIAL_MAINTENANCE,
  INITIAL_NOTIFICATIONS,
  INITIAL_PERMISSIONS,
  INITIAL_SETTINGS,
  INITIAL_USERS,
  INITIAL_VENUES,
} from '@/services/mockData';

const DEMO_STORAGE_KEY = 'campusspace_demo_state_v2';

export interface CreateBookingInput {
  venueId: string;
  eventName: string;
  eventType: string;
  department: string;
  date: string;
  startTime: string;
  endTime: string;
  expectedParticipants: number;
  purpose: string;
  requiredEquipment: string[];
  facultyCoordinator?: string;
  additionalRequirements?: string;
  requesterId: string;
  requesterName: string;
  requesterRole: 'student' | 'faculty';
}

interface PersistedState {
  venues: Venue[];
  bookings: Booking[];
  departments: Department[];
  buildings: CampusBuilding[];
  users: UserAccount[];
  equipment: EquipmentItem[];
  maintenanceTickets: MaintenanceTicket[];
  announcements: Announcement[];
  notifications: AppNotification[];
  auditLogs: AuditLog[];
  backups: BackupSnapshot[];
  settings: SystemSettings;
  permissions: RolePermission[];
}

function getDefaultState(): PersistedState {
  return {
    venues: INITIAL_VENUES,
    bookings: INITIAL_BOOKINGS,
    departments: INITIAL_DEPARTMENTS,
    buildings: INITIAL_BUILDINGS,
    users: INITIAL_USERS,
    equipment: INITIAL_EQUIPMENT,
    maintenanceTickets: INITIAL_MAINTENANCE,
    announcements: INITIAL_ANNOUNCEMENTS,
    notifications: INITIAL_NOTIFICATIONS,
    auditLogs: INITIAL_AUDIT_LOGS,
    backups: INITIAL_BACKUPS,
    settings: INITIAL_SETTINGS,
    permissions: INITIAL_PERMISSIONS,
  };
}

function loadDemoState(): PersistedState {
  try {
    const raw = window.localStorage.getItem(DEMO_STORAGE_KEY);
    if (!raw) return getDefaultState();
    return { ...getDefaultState(), ...(JSON.parse(raw) as Partial<PersistedState>) };
  } catch {
    return getDefaultState();
  }
}

interface CampusDataContextValue extends PersistedState {
  hasTimeConflict: (
    venueId: string,
    date: string,
    startTime: string,
    endTime: string,
    excludeBookingId?: string
  ) => Booking | undefined;
  submitBookingRequest: (input: CreateBookingInput) => { ok: boolean; error?: string; booking?: Booking };
  cancelBooking: (bookingId: string, actorName: string, actorRole: UserRole) => void;
  rescheduleBooking: (
    bookingId: string,
    date: string,
    startTime: string,
    endTime: string,
    actorName: string,
    actorRole: UserRole
  ) => { ok: boolean; error?: string };
  facultyReviewBooking: (
    bookingId: string,
    recommend: boolean,
    note: string,
    facultyName: string
  ) => void;
  adminDecideBooking: (
    bookingId: string,
    approve: boolean,
    actorName: string,
    actorRole: UserRole,
    reason?: string
  ) => { ok: boolean; error?: string };
  superAdminOverrideBooking: (
    bookingId: string,
    newStatus: Booking['status'],
    reason: string,
    actorName: string
  ) => { ok: boolean; error?: string };
  addVenue: (venue: Omit<Venue, 'id'>, actorName: string, actorRole: UserRole) => void;
  updateVenue: (venueId: string, updates: Partial<Venue>, actorName: string, actorRole: UserRole) => void;
  addEquipment: (item: Omit<EquipmentItem, 'id'>) => void;
  updateEquipmentCondition: (id: string, condition: EquipmentItem['condition']) => void;
  reportMaintenance: (ticket: Omit<MaintenanceTicket, 'id' | 'status' | 'createdAt'>) => void;
  updateMaintenanceStatus: (
    id: string,
    status: MaintenanceStatus,
    assignedTo?: string,
    resolutionNotes?: string
  ) => void;
  verifyUserAccount: (userId: string, verified: boolean, actorName: string, actorRole: UserRole) => void;
  toggleUserActive: (userId: string, actorName: string, actorRole: UserRole) => void;
  createAdminAccount: (
    data: { fullName: string; email: string; identifier: string; department: string },
    actorName: string
  ) => void;
  addDepartment: (dept: Omit<Department, 'id' | 'active'>, actorName: string) => void;
  toggleDepartmentActive: (id: string, actorName: string) => void;
  addBuilding: (building: Omit<CampusBuilding, 'id'>, actorName: string) => void;
  addAnnouncement: (ann: Omit<Announcement, 'id' | 'createdAt' | 'active'>) => void;
  toggleAnnouncement: (id: string) => void;
  createSimulatedBackup: (actorName: string) => void;
  togglePermission: (role: UserRole, key: keyof Omit<RolePermission, 'role' | 'label'>) => void;
  updateSettings: (updates: Partial<SystemSettings>, actorName: string) => void;
  markNotificationRead: (id: string) => void;
  resetDemoData: () => void;
}

const CampusDataContext = createContext<CampusDataContextValue | undefined>(undefined);

function timesOverlap(startA: string, endA: string, startB: string, endB: string): boolean {
  return startA < endB && startB < endA;
}

export const CampusDataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<PersistedState>(loadDemoState);

  useEffect(() => {
    try {
      window.localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors in demo mode
    }
  }, [state]);

  const appendAudit = (
    actorName: string,
    actorRole: UserRole,
    action: string,
    target: string,
    details: string
  ) => {
    setState((prev) => ({
      ...prev,
      auditLogs: [
        {
          id: `AUD-${Math.floor(100 + Math.random() * 900)}`,
          timestamp: 'Just now',
          actorName,
          actorRole,
          action,
          target,
          details,
        },
        ...prev.auditLogs,
      ],
    }));
  };

  const pushNotification = (
    title: string,
    message: string,
    type: AppNotification['type'],
    targetRoles: UserRole[]
  ) => {
    setState((prev) => ({
      ...prev,
      notifications: [
        {
          id: `NOT-${Date.now()}-${Math.floor(Math.random() * 100)}`,
          title,
          message,
          type,
          targetRoles,
          read: false,
          createdAt: 'Just now',
        },
        ...prev.notifications,
      ],
    }));
  };

  const hasTimeConflict = (
    venueId: string,
    date: string,
    startTime: string,
    endTime: string,
    excludeBookingId?: string
  ) => {
    return state.bookings.find(
      (b) =>
        b.id !== excludeBookingId &&
        b.venueId === venueId &&
        b.date === date &&
        b.status === 'Approved' &&
        timesOverlap(startTime, endTime, b.startTime, b.endTime)
    );
  };

  const submitBookingRequest = (input: CreateBookingInput) => {
    const venue = state.venues.find((v) => v.id === input.venueId);
    if (!venue) return { ok: false, error: 'Selected venue not found.' };
    if (venue.status === 'Maintenance') {
      return {
        ok: false,
        error: `${venue.name} is under maintenance (${venue.maintenanceNote || 'unavailable'}).`,
      };
    }
    if (input.expectedParticipants > venue.capacity) {
      return {
        ok: false,
        error: `Participants (${input.expectedParticipants}) exceed ${venue.name} capacity (${venue.capacity}).`,
      };
    }
    if (input.startTime >= input.endTime) {
      return { ok: false, error: 'End time must be later than start time.' };
    }
    const conflict = hasTimeConflict(input.venueId, input.date, input.startTime, input.endTime);
    if (conflict) {
      return {
        ok: false,
        error: `Overlaps with approved booking "${conflict.eventName}" (${conflict.startTime}–${conflict.endTime}).`,
      };
    }

    const initialStatus: Booking['status'] =
      input.requesterRole === 'student' && state.settings.requireFacultyReviewForStudents
        ? 'Pending'
        : 'Under Review';

    const created: Booking = {
      id: `BK-${Math.floor(1100 + Math.random() * 8900)}`,
      venueId: venue.id,
      venueName: venue.name,
      eventName: input.eventName,
      eventType: input.eventType,
      department: input.department,
      date: input.date,
      startTime: input.startTime,
      endTime: input.endTime,
      expectedParticipants: input.expectedParticipants,
      purpose: input.purpose,
      requiredEquipment: input.requiredEquipment,
      facultyCoordinator: input.facultyCoordinator,
      additionalRequirements: input.additionalRequirements,
      requesterId: input.requesterId,
      requesterName: input.requesterName,
      requesterRole: input.requesterRole,
      status: initialStatus,
      facultyReviewed: input.requesterRole === 'faculty',
      createdAt: new Date().toISOString().split('T')[0],
    };

    setState((prev) => ({ ...prev, bookings: [created, ...prev.bookings] }));
    pushNotification(
      'New Booking Request Submitted',
      `${input.requesterName} requested ${venue.name} on ${input.date} (${input.startTime}–${input.endTime}).`,
      'info',
      initialStatus === 'Pending' ? ['faculty', 'admin'] : ['admin', 'superadmin']
    );
    return { ok: true, booking: created };
  };

  const cancelBooking = (bookingId: string, actorName: string, actorRole: UserRole) => {
    setState((prev) => ({
      ...prev,
      bookings: prev.bookings.map((b) =>
        b.id === bookingId ? { ...b, status: 'Cancelled' } : b
      ),
    }));
    appendAudit(actorName, actorRole, 'CANCELLED_BOOKING', bookingId, 'Booking cancelled.');
  };

  const rescheduleBooking = (
    bookingId: string,
    date: string,
    startTime: string,
    endTime: string,
    actorName: string,
    actorRole: UserRole
  ) => {
    const target = state.bookings.find((b) => b.id === bookingId);
    if (!target) return { ok: false, error: 'Booking not found.' };
    if (startTime >= endTime) return { ok: false, error: 'End time must be after start time.' };
    const conflict = hasTimeConflict(target.venueId, date, startTime, endTime, target.id);
    if (conflict) {
      return {
        ok: false,
        error: `New slot conflicts with "${conflict.eventName}" (${conflict.startTime}–${conflict.endTime}).`,
      };
    }
    setState((prev) => ({
      ...prev,
      bookings: prev.bookings.map((b) =>
        b.id === bookingId
          ? {
              ...b,
              date,
              startTime,
              endTime,
              rescheduleNote: `Rescheduled by ${actorName} to ${date} (${startTime}–${endTime}).`,
            }
          : b
      ),
    }));
    appendAudit(actorName, actorRole, 'RESCHEDULED_BOOKING', bookingId, `Moved to ${date} ${startTime}-${endTime}`);
    pushNotification(
      'Booking Rescheduled',
      `${target.eventName} moved to ${date} (${startTime}–${endTime}).`,
      'info',
      ['student', 'faculty', 'admin']
    );
    return { ok: true };
  };

  const facultyReviewBooking = (
    bookingId: string,
    recommend: boolean,
    note: string,
    facultyName: string
  ) => {
    setState((prev) => ({
      ...prev,
      bookings: prev.bookings.map((b) =>
        b.id === bookingId
          ? {
              ...b,
              facultyReviewed: true,
              facultyRecommendation: note || (recommend ? 'Recommended by faculty.' : 'Returned by faculty.'),
              status: recommend ? 'Under Review' : 'Rejected',
              rejectionReason: recommend ? undefined : note || 'Not recommended by faculty coordinator.',
            }
          : b
      ),
    }));
    pushNotification(
      recommend ? 'Faculty Forwarded Request' : 'Booking Returned by Faculty',
      `${facultyName} ${recommend ? 'forwarded' : 'declined'} booking ${bookingId}.`,
      recommend ? 'info' : 'warning',
      ['student', 'admin']
    );
    appendAudit(
      facultyName,
      'faculty',
      recommend ? 'FACULTY_RECOMMENDED' : 'FACULTY_DECLINED',
      bookingId,
      note || 'Faculty review completed.'
    );
  };

  const adminDecideBooking = (
    bookingId: string,
    approve: boolean,
    actorName: string,
    actorRole: UserRole,
    reason?: string
  ) => {
    const target = state.bookings.find((b) => b.id === bookingId);
    if (!target) return { ok: false, error: 'Booking not found.' };
    if (approve) {
      const conflict = hasTimeConflict(
        target.venueId,
        target.date,
        target.startTime,
        target.endTime,
        target.id
      );
      if (conflict) {
        return {
          ok: false,
          error: `Cannot approve: overlaps with "${conflict.eventName}" (${conflict.startTime}–${conflict.endTime}).`,
        };
      }
    }
    setState((prev) => ({
      ...prev,
      bookings: prev.bookings.map((b) =>
        b.id === bookingId
          ? {
              ...b,
              status: approve ? 'Approved' : 'Rejected',
              rejectionReason: approve ? undefined : reason || 'Rejected by administration.',
            }
          : b
      ),
    }));
    pushNotification(
      approve ? 'Booking Approved' : 'Booking Rejected',
      `${target.eventName} (${target.venueName}) was ${approve ? 'approved' : 'rejected'}.`,
      approve ? 'success' : 'error',
      ['student', 'faculty']
    );
    appendAudit(
      actorName,
      actorRole,
      approve ? 'APPROVED_BOOKING' : 'REJECTED_BOOKING',
      `${bookingId} (${target.venueName})`,
      reason || (approve ? 'Booking confirmed.' : 'Booking rejected.')
    );
    return { ok: true };
  };

  const superAdminOverrideBooking = (
    bookingId: string,
    newStatus: Booking['status'],
    reason: string,
    actorName: string
  ) => {
    if (!reason.trim()) {
      return { ok: false, error: 'A mandatory reason is required for Super Admin override.' };
    }
    const target = state.bookings.find((b) => b.id === bookingId);
    if (!target) return { ok: false, error: 'Booking not found.' };
    if (newStatus === 'Approved') {
      const conflict = hasTimeConflict(
        target.venueId,
        target.date,
        target.startTime,
        target.endTime,
        target.id
      );
      if (conflict) {
        return {
          ok: false,
          error: `Double-booking protection: overlaps with "${conflict.eventName}".`,
        };
      }
    }
    setState((prev) => ({
      ...prev,
      bookings: prev.bookings.map((b) =>
        b.id === bookingId ? { ...b, status: newStatus, overrideReason: reason.trim() } : b
      ),
    }));
    appendAudit(actorName, 'superadmin', 'SUPERADMIN_OVERRIDE', `${bookingId} -> ${newStatus}`, reason.trim());
    pushNotification(
      'Booking Status Overridden',
      `${target.eventName} updated to ${newStatus} by Super Admin.`,
      'warning',
      ['student', 'faculty', 'admin']
    );
    return { ok: true };
  };

  const addVenue = (venue: Omit<Venue, 'id'>, actorName: string, actorRole: UserRole) => {
    const newVenue: Venue = { ...venue, id: `ven-${Date.now()}` };
    setState((prev) => ({ ...prev, venues: [newVenue, ...prev.venues] }));
    appendAudit(actorName, actorRole, 'CREATED_VENUE', venue.name, `Added ${venue.category} (${venue.capacity} cap).`);
  };

  const updateVenue = (
    venueId: string,
    updates: Partial<Venue>,
    actorName: string,
    actorRole: UserRole
  ) => {
    setState((prev) => ({
      ...prev,
      venues: prev.venues.map((v) => (v.id === venueId ? { ...v, ...updates } : v)),
    }));
    appendAudit(actorName, actorRole, 'UPDATED_VENUE', venueId, JSON.stringify(updates));
  };

  const addEquipment = (item: Omit<EquipmentItem, 'id'>) => {
    setState((prev) => ({
      ...prev,
      equipment: [{ ...item, id: `EQ-${Math.floor(10 + Math.random() * 90)}` }, ...prev.equipment],
    }));
  };

  const updateEquipmentCondition = (id: string, condition: EquipmentItem['condition']) => {
    setState((prev) => ({
      ...prev,
      equipment: prev.equipment.map((e) =>
        e.id === id
          ? { ...e, condition, lastChecked: new Date().toISOString().split('T')[0] }
          : e
      ),
    }));
  };

  const reportMaintenance = (ticket: Omit<MaintenanceTicket, 'id' | 'status' | 'createdAt'>) => {
    const created: MaintenanceTicket = {
      ...ticket,
      id: `MT-${Math.floor(300 + Math.random() * 699)}`,
      status: 'Reported',
      createdAt: new Date().toISOString().split('T')[0],
    };
    setState((prev) => ({ ...prev, maintenanceTickets: [created, ...prev.maintenanceTickets] }));
    pushNotification(
      'Equipment Failure Reported',
      `${ticket.issueTitle} at ${ticket.venueName} (${ticket.priority} priority).`,
      'warning',
      ['admin', 'superadmin']
    );
  };

  const updateMaintenanceStatus = (
    id: string,
    status: MaintenanceStatus,
    assignedTo?: string,
    resolutionNotes?: string
  ) => {
    const target = state.maintenanceTickets.find((t) => t.id === id);
    setState((prev) => ({
      ...prev,
      maintenanceTickets: prev.maintenanceTickets.map((t) =>
        t.id === id
          ? {
              ...t,
              status,
              assignedTo: assignedTo ?? t.assignedTo,
              resolutionNotes: resolutionNotes ?? t.resolutionNotes,
            }
          : t
      ),
    }));
    if (target && (status === 'Resolved' || status === 'Closed')) {
      pushNotification(
        'Maintenance Issue Resolved',
        `${target.issueTitle} at ${target.venueName} is now ${status}.`,
        'success',
        [target.reportedRole, 'admin']
      );
    }
  };

  const verifyUserAccount = (
    userId: string,
    verified: boolean,
    actorName: string,
    actorRole: UserRole
  ) => {
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) => (u.id === userId ? { ...u, verified } : u)),
    }));
    appendAudit(actorName, actorRole, verified ? 'VERIFIED_USER' : 'UNVERIFIED_USER', userId, `Verified = ${verified}`);
  };

  const toggleUserActive = (userId: string, actorName: string, actorRole: UserRole) => {
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) => (u.id === userId ? { ...u, active: !u.active } : u)),
    }));
    appendAudit(actorName, actorRole, 'TOGGLED_USER_ACTIVE', userId, 'Updated account active status.');
  };

  const createAdminAccount = (
    data: { fullName: string; email: string; identifier: string; department: string },
    actorName: string
  ) => {
    const created: UserAccount = {
      id: `usr-adm-${Date.now()}`,
      role: 'admin',
      fullName: data.fullName,
      email: data.email,
      identifier: data.identifier,
      department: data.department,
      verified: true,
      active: true,
      designation: 'Campus Venue Administrator',
    };
    setState((prev) => ({ ...prev, users: [created, ...prev.users] }));
    appendAudit(actorName, 'superadmin', 'CREATED_ADMIN', data.fullName, `Assigned ID ${data.identifier}.`);
  };

  const addDepartment = (dept: Omit<Department, 'id' | 'active'>, actorName: string) => {
    setState((prev) => ({
      ...prev,
      departments: [...prev.departments, { ...dept, id: `dept-${Date.now()}`, active: true }],
    }));
    appendAudit(actorName, 'superadmin', 'ADDED_DEPARTMENT', dept.name, `Code ${dept.code}`);
  };

  const toggleDepartmentActive = (id: string, actorName: string) => {
    setState((prev) => ({
      ...prev,
      departments: prev.departments.map((d) => (d.id === id ? { ...d, active: !d.active } : d)),
    }));
    appendAudit(actorName, 'superadmin', 'TOGGLED_DEPARTMENT', id, 'Updated department active status.');
  };

  const addBuilding = (building: Omit<CampusBuilding, 'id'>, actorName: string) => {
    setState((prev) => ({
      ...prev,
      buildings: [...prev.buildings, { ...building, id: `bld-${Date.now()}` }],
    }));
    appendAudit(actorName, 'superadmin', 'ADDED_BUILDING', building.name, `Code ${building.code}`);
  };

  const addAnnouncement = (ann: Omit<Announcement, 'id' | 'createdAt' | 'active'>) => {
    const created: Announcement = {
      ...ann,
      id: `ANN-${Math.floor(10 + Math.random() * 90)}`,
      createdAt: new Date().toISOString().split('T')[0],
      active: true,
    };
    setState((prev) => ({ ...prev, announcements: [created, ...prev.announcements] }));
    pushNotification(
      'New Campus Announcement',
      ann.title,
      'info',
      ['student', 'faculty', 'admin', 'superadmin']
    );
  };

  const toggleAnnouncement = (id: string) => {
    setState((prev) => ({
      ...prev,
      announcements: prev.announcements.map((a) =>
        a.id === id ? { ...a, active: !a.active } : a
      ),
    }));
  };

  const createSimulatedBackup = (actorName: string) => {
    const snap: BackupSnapshot = {
      id: `BKP-${Date.now().toString().slice(-6)}`,
      createdAt: 'Just now',
      createdBy: actorName,
      scope: 'Full Demo State (Venues, Bookings, Users, Audit Logs)',
      sizeLabel: '1.9 MB (JSON)',
      status: 'Simulated Snapshot',
    };
    setState((prev) => ({ ...prev, backups: [snap, ...prev.backups] }));
    appendAudit(actorName, 'superadmin', 'SIMULATED_BACKUP_CREATED', snap.id, snap.scope);
  };

  const togglePermission = (
    role: UserRole,
    key: keyof Omit<RolePermission, 'role' | 'label'>
  ) => {
    setState((prev) => ({
      ...prev,
      permissions: prev.permissions.map((p) =>
        p.role === role ? { ...p, [key]: !p[key] } : p
      ),
    }));
  };

  const updateSettings = (updates: Partial<SystemSettings>, actorName: string) => {
    setState((prev) => ({ ...prev, settings: { ...prev.settings, ...updates } }));
    appendAudit(actorName, 'superadmin', 'UPDATED_SYSTEM_SETTINGS', 'Global Policy', 'Modified institutional rules.');
  };

  const markNotificationRead = (id: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
    }));
  };

  const resetDemoData = () => {
    window.localStorage.removeItem(DEMO_STORAGE_KEY);
    setState(getDefaultState());
  };

  return (
    <CampusDataContext.Provider
      value={{
        ...state,
        hasTimeConflict,
        submitBookingRequest,
        cancelBooking,
        rescheduleBooking,
        facultyReviewBooking,
        adminDecideBooking,
        superAdminOverrideBooking,
        addVenue,
        updateVenue,
        addEquipment,
        updateEquipmentCondition,
        reportMaintenance,
        updateMaintenanceStatus,
        verifyUserAccount,
        toggleUserActive,
        createAdminAccount,
        addDepartment,
        toggleDepartmentActive,
        addBuilding,
        addAnnouncement,
        toggleAnnouncement,
        createSimulatedBackup,
        togglePermission,
        updateSettings,
        markNotificationRead,
        resetDemoData,
      }}
    >
      {children}
    </CampusDataContext.Provider>
  );
};

export function useCampusData(): CampusDataContextValue {
  const ctx = useContext(CampusDataContext);
  if (!ctx) throw new Error('useCampusData must be used within CampusDataProvider');
  return ctx;
}
