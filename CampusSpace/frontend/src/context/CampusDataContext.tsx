import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  collection,
  doc,
  onSnapshot,
  query,
  where,
  type Unsubscribe,
} from 'firebase/firestore';
import type {
  Announcement,
  AppNotification,
  AttendanceRecord,
  AttendanceStatus,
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
import { getFirebaseServices, shouldUseFirebase } from '@/services/firebase';
import { campusApi, extractCallableError } from '@/services/campusApi';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/components/common/ToastContext';

const DEMO_STORAGE_KEY = 'campusspace_demo_state_v3';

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
  targetYears?: string[];
  targetSections?: string[];
  expectedStudents?: number;
  additionalStaff?: number;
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
  attendanceRecords: AttendanceRecord[];
}

function getEmptyState(): PersistedState {
  return {
    venues: [],
    bookings: [],
    departments: [],
    buildings: [],
    users: [],
    equipment: [],
    maintenanceTickets: [],
    announcements: [],
    notifications: [],
    auditLogs: [],
    backups: [],
    settings: INITIAL_SETTINGS,
    permissions: INITIAL_PERMISSIONS,
  };
}

function getDefaultDemoState(): PersistedState {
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
    attendanceRecords: [],
  };
}

function loadDemoState(): PersistedState {
  if (shouldUseFirebase()) return getEmptyState();
  if (!import.meta.env.DEV) return getEmptyState();
  try {
    const raw = window.localStorage.getItem(DEMO_STORAGE_KEY);
    if (!raw) return getDefaultDemoState();
    return { ...getDefaultDemoState(), ...(JSON.parse(raw) as Partial<PersistedState>) };
  } catch {
    return getDefaultDemoState();
  }
}

interface CampusDataContextValue extends PersistedState {
  isDataLoading: boolean;
  dataError: string | null;
  hasTimeConflict: (
    venueId: string,
    date: string,
    startTime: string,
    endTime: string,
    excludeBookingId?: string
  ) => Booking | undefined;
  submitBookingRequest: (input: CreateBookingInput) => { ok: boolean; error?: string; booking?: Booking };
  submitBookingRequestAsync: (input: CreateBookingInput) => Promise<{ ok: boolean; error?: string; booking?: Booking }>;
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
  addOrImportStudents: (
    rows: Array<{
      fullName: string;
      email: string;
      identifier: string;
      department: string;
      academicYear?: string;
      section?: string;
    }>,
    actorName: string,
    actorRole: UserRole
  ) => { added: number; skipped: number };
  saveAttendanceBatch: (
    bookingId: string,
    entries: Array<{ studentId: string; status: AttendanceStatus }>,
    finalize: boolean,
    actorName: string,
    actorRole: UserRole
  ) => { ok: boolean; error?: string };
  resetDemoData: () => void;
}

const CampusDataContext = createContext<CampusDataContextValue | undefined>(undefined);

function timesOverlap(startA: string, endA: string, startB: string, endB: string): boolean {
  return startA < endB && startB < endA;
}

export const CampusDataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const usingFirebase = shouldUseFirebase();
  const { currentUser } = useAuth();
  const { showToast } = useToast();
  const [state, setState] = useState<PersistedState>(loadDemoState);
  const [isDataLoading, setIsDataLoading] = useState<boolean>(usingFirebase);
  const [dataError, setDataError] = useState<string | null>(null);

  // Real-time Firestore listeners scoped strictly to match firestore.rules
  useEffect(() => {
    if (!usingFirebase) return;

    const { db } = getFirebaseServices();
    const unsubs: Unsubscribe[] = [];
    const onError = (label: string) => (err: Error) => {
      console.error(`[Firestore:${label}] listener error:`, err.message);
      setDataError(`Unable to sync ${label} from database: ${err.message}`);
    };

    const isElevated =
      currentUser?.role === 'admin' || currentUser?.role === 'superadmin';

    // Public read collections (filter active == true for non-admins to satisfy rules)
    const venuesQuery = isElevated
      ? collection(db, 'venues')
      : query(collection(db, 'venues'), where('active', '==', true));

    unsubs.push(
      onSnapshot(
        venuesQuery,
        (snap) => {
          setState((p) => ({
            ...p,
            venues: snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Venue, 'id'>) })),
          }));
          setIsDataLoading(false);
        },
        onError('venues')
      )
    );
    unsubs.push(
      onSnapshot(
        collection(db, 'departments'),
        (snap) => {
          setState((p) => ({
            ...p,
            departments: snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Department, 'id'>) })),
          }));
        },
        onError('departments')
      )
    );

    if (currentUser) {
      unsubs.push(
        onSnapshot(
          collection(db, 'buildings'),
          (snap) => {
            setState((p) => ({
              ...p,
              buildings: snap.docs.map((d) => ({
                id: d.id,
                ...(d.data() as Omit<CampusBuilding, 'id'>),
              })),
            }));
          },
          onError('buildings')
        )
      );

      // Bookings: merge role-permitted queries instead of illegal unfiltered collection read
      if (isElevated) {
        unsubs.push(
          onSnapshot(
            collection(db, 'bookings'),
            (snap) => {
              setState((p) => ({
                ...p,
                bookings: snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Booking, 'id'>) })),
              }));
            },
            onError('bookings')
          )
        );
      } else {
        const bookingMap = new Map<string, Booking>();
        const flushBookings = () => {
          setState((p) => ({
            ...p,
            bookings: Array.from(bookingMap.values()).sort((a, b) =>
              b.createdAt.localeCompare(a.createdAt)
            ),
          }));
        };
        const registerBookingQuery = (q: ReturnType<typeof query>, label: string) => {
          unsubs.push(
            onSnapshot(
              q,
              (snap) => {
                snap.docs.forEach((d) => {
                  bookingMap.set(d.id, { id: d.id, ...(d.data() as Omit<Booking, 'id'>) });
                });
                flushBookings();
              },
              onError(label)
            )
          );
        };
        registerBookingQuery(
          query(collection(db, 'bookings'), where('status', '==', 'Approved')),
          'bookings:approved'
        );
        registerBookingQuery(
          query(collection(db, 'bookings'), where('requesterId', '==', currentUser.id)),
          'bookings:own'
        );
        if (currentUser.role === 'faculty' && currentUser.department) {
          registerBookingQuery(
            query(collection(db, 'bookings'), where('department', '==', currentUser.department)),
            'bookings:department'
          );
        }
      }

      unsubs.push(
        onSnapshot(
          collection(db, 'equipment'),
          (snap) => {
            setState((p) => ({
              ...p,
              equipment: snap.docs.map((d) => ({
                id: d.id,
                ...(d.data() as Omit<EquipmentItem, 'id'>),
              })),
            }));
          },
          onError('equipment')
        )
      );

      // Maintenance tickets: authorized staff only (students are view-only per rules)
      if (currentUser.role !== 'student') {
        unsubs.push(
          onSnapshot(
            collection(db, 'maintenanceTickets'),
            (snap) => {
              setState((p) => ({
                ...p,
                maintenanceTickets: snap.docs.map((d) => ({
                  id: d.id,
                  ...(d.data() as Omit<MaintenanceTicket, 'id'>),
                })),
              }));
            },
            onError('maintenanceTickets')
          )
        );
      } else {
        setState((p) => ({ ...p, maintenanceTickets: [] }));
      }

      // Announcements: filter active, published, role-targeted for non-admins
      const annQuery = isElevated
        ? collection(db, 'announcements')
        : query(
            collection(db, 'announcements'),
            where('active', '==', true),
            where('published', '==', true),
            where('targetRoles', 'array-contains', currentUser.role)
          );
      unsubs.push(
        onSnapshot(
          annQuery,
          (snap) => {
            setState((p) => ({
              ...p,
              announcements: snap.docs.map((d) => ({
                id: d.id,
                ...(d.data() as Omit<Announcement, 'id'>),
              })),
            }));
          },
          onError('announcements')
        )
      );

      // Notifications: merge direct userId and role-targeted queries for non-superadmins
      if (currentUser.role === 'superadmin') {
        unsubs.push(
          onSnapshot(
            collection(db, 'notifications'),
            (snap) => {
              setState((p) => ({
                ...p,
                notifications: snap.docs.map((d) => ({
                  id: d.id,
                  ...(d.data() as Omit<AppNotification, 'id'>),
                })),
              }));
            },
            onError('notifications')
          )
        );
      } else {
        const notifMap = new Map<string, AppNotification>();
        const flushNotifs = () => {
          setState((p) => ({
            ...p,
            notifications: Array.from(notifMap.values()).sort((a, b) =>
              b.createdAt.localeCompare(a.createdAt)
            ),
          }));
        };
        unsubs.push(
          onSnapshot(
            query(collection(db, 'notifications'), where('userId', '==', currentUser.id)),
            (snap) => {
              snap.docs.forEach((d) => {
                notifMap.set(d.id, { id: d.id, ...(d.data() as Omit<AppNotification, 'id'>) });
              });
              flushNotifs();
            },
            onError('notifications:direct')
          )
        );
        unsubs.push(
          onSnapshot(
            query(
              collection(db, 'notifications'),
              where('targetRoles', 'array-contains', currentUser.role)
            ),
            (snap) => {
              snap.docs.forEach((d) => {
                const n = d.data() as Omit<AppNotification, 'id'> & { userId?: string | null };
                if (n.userId && n.userId !== currentUser.id) return;
                notifMap.set(d.id, { id: d.id, ...n });
              });
              flushNotifs();
            },
            onError('notifications:role')
          )
        );
      }

      if (currentUser.role === 'admin' || currentUser.role === 'superadmin') {
        unsubs.push(
          onSnapshot(
            collection(db, 'users'),
            (snap) => {
              setState((p) => ({
                ...p,
                users: snap.docs.map((d) => ({
                  id: d.id,
                  ...(d.data() as Omit<UserAccount, 'id'>),
                })),
              }));
            },
            onError('users')
          )
        );
        unsubs.push(
          onSnapshot(
            doc(db, 'settings', 'global'),
            (snap) => {
              if (snap.exists()) {
                setState((p) => ({
                  ...p,
                  settings: { ...INITIAL_SETTINGS, ...(snap.data() as Partial<SystemSettings>) },
                }));
              }
            },
            onError('settings')
          )
        );
        unsubs.push(
          onSnapshot(
            collection(db, 'permissions'),
            (snap) => {
              if (!snap.empty) {
                setState((p) => ({
                  ...p,
                  permissions: snap.docs.map((d) => d.data() as RolePermission),
                }));
              }
            },
            onError('permissions')
          )
        );
      }

      if (currentUser.role === 'superadmin') {
        unsubs.push(
          onSnapshot(
            collection(db, 'auditLogs'),
            (snap) => {
              setState((p) => ({
                ...p,
                auditLogs: snap.docs
                  .map((d) => ({ id: d.id, ...(d.data() as Omit<AuditLog, 'id'>) }))
                  .sort((a, b) => b.timestamp.localeCompare(a.timestamp)),
              }));
            },
            onError('auditLogs')
          )
        );
        unsubs.push(
          onSnapshot(
            collection(db, 'backups'),
            (snap) => {
              setState((p) => ({
                ...p,
                backups: snap.docs.map((d) => ({
                  id: d.id,
                  ...(d.data() as Omit<BackupSnapshot, 'id'>),
                })),
              }));
            },
            onError('backups')
          )
        );
      }
    }

    return () => {
      unsubs.forEach((u) => u());
    };
  }, [usingFirebase, currentUser?.id, currentUser?.role]);

  // Persist demo state to localStorage ONLY in explicitly enabled local dev demo mode
  useEffect(() => {
    if (usingFirebase || !import.meta.env.DEV) return;
    try {
      window.localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors in demo mode
    }
  }, [state, usingFirebase]);

  const reportError = (label: string, err: unknown) => {
    const msg = extractCallableError(err);
    console.error(`[CampusSpace:${label}]`, msg);
    setDataError(msg);
    showToast(msg, 'error');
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
    if (currentUser?.role === 'student') {
      return { ok: false, error: 'Student accounts are view-only and cannot create bookings.' };
    }
    if (usingFirebase) {
      void campusApi
        .createBooking({
          venueId: input.venueId,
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
        })
        .catch((err) => reportError('createBooking', err));
      return { ok: true };
    }

    const venue = state.venues.find((v) => v.id === input.venueId);
    if (!venue) return { ok: false, error: 'Selected venue not found.' };
    if (venue.status === 'Maintenance') {
      return { ok: false, error: `${venue.name} is under maintenance.` };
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
<<<<<<< Updated upstream
      status: 'Under Review',
      facultyReviewed: true,
=======
      targetYears: input.targetYears,
      targetSections: input.targetSections,
      expectedStudents: input.expectedStudents,
      additionalStaff: input.additionalStaff,
      status: initialStatus,
      facultyReviewed: input.requesterRole === 'faculty',
>>>>>>> Stashed changes
      createdAt: new Date().toISOString().split('T')[0],
    };
    setState((prev) => ({ ...prev, bookings: [created, ...prev.bookings] }));
    return { ok: true, booking: created };
  };

  const submitBookingRequestAsync = async (
    input: CreateBookingInput
  ): Promise<{ ok: boolean; error?: string; booking?: Booking }> => {
    if (currentUser?.role === 'student') {
      return { ok: false, error: 'Student accounts are view-only and cannot create bookings.' };
    }
    if (usingFirebase) {
      try {
        const res = await campusApi.createBooking({
          venueId: input.venueId,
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
        });
        return { ok: true, booking: res.data };
      } catch (err) {
        const msg = extractCallableError(err);
        reportError('createBooking', err);
        return { ok: false, error: msg };
      }
    }
    return submitBookingRequest(input);
  };

  const cancelBooking = (bookingId: string, _actorName: string, _actorRole: UserRole) => {
    if (usingFirebase) {
      void campusApi.cancelBookingRequest(bookingId).catch((err) => reportError('cancelBooking', err));
      return;
    }
    setState((prev) => ({
      ...prev,
      bookings: prev.bookings.map((b) => (b.id === bookingId ? { ...b, status: 'Cancelled' } : b)),
    }));
  };

  const rescheduleBooking = (
    bookingId: string,
    date: string,
    startTime: string,
    endTime: string,
    actorName: string,
    _actorRole: UserRole
  ) => {
    if (startTime >= endTime) return { ok: false, error: 'End time must be after start time.' };
    if (usingFirebase) {
      void campusApi
        .rescheduleBookingRequest(bookingId, date, startTime, endTime)
        .catch((err) => reportError('rescheduleBooking', err));
      return { ok: true };
    }
    const target = state.bookings.find((b) => b.id === bookingId);
    if (!target) return { ok: false, error: 'Booking not found.' };
    const conflict = hasTimeConflict(target.venueId, date, startTime, endTime, target.id);
    if (conflict) return { ok: false, error: `Conflicts with "${conflict.eventName}".` };
    setState((prev) => ({
      ...prev,
      bookings: prev.bookings.map((b) =>
        b.id === bookingId
          ? { ...b, date, startTime, endTime, rescheduleNote: `Rescheduled by ${actorName}.` }
          : b
      ),
    }));
    return { ok: true };
  };

  const facultyReviewBooking = (
    bookingId: string,
    recommend: boolean,
    note: string,
    _facultyName: string
  ) => {
    if (usingFirebase) {
      void campusApi
        .reviewStudentBooking(bookingId, recommend, note)
        .catch((err) => reportError('facultyReviewBooking', err));
      return;
    }
    setState((prev) => ({
      ...prev,
      bookings: prev.bookings.map((b) =>
        b.id === bookingId
          ? {
              ...b,
              facultyReviewed: true,
              facultyRecommendation: note,
              status: recommend ? 'Under Review' : 'Rejected',
            }
          : b
      ),
    }));
  };

  const adminDecideBooking = (
    bookingId: string,
    approve: boolean,
    _actorName: string,
    _actorRole: UserRole,
    reason?: string
  ) => {
    if (usingFirebase) {
      void campusApi
        .decideBooking(bookingId, approve, reason)
        .catch((err) => reportError('adminDecideBooking', err));
      return { ok: true };
    }
    setState((prev) => ({
      ...prev,
      bookings: prev.bookings.map((b) =>
        b.id === bookingId
          ? { ...b, status: approve ? 'Approved' : 'Rejected', rejectionReason: approve ? undefined : reason }
          : b
      ),
    }));
    return { ok: true };
  };

  const superAdminOverrideBooking = (
    bookingId: string,
    newStatus: Booking['status'],
    reason: string,
    _actorName: string
  ) => {
    if (!reason.trim()) return { ok: false, error: 'A mandatory reason is required for override.' };
    if (usingFirebase) {
      void campusApi
        .overrideBooking(bookingId, newStatus, reason.trim())
        .catch((err) => reportError('superAdminOverrideBooking', err));
      return { ok: true };
    }
    setState((prev) => ({
      ...prev,
      bookings: prev.bookings.map((b) =>
        b.id === bookingId ? { ...b, status: newStatus, overrideReason: reason.trim() } : b
      ),
    }));
    return { ok: true };
  };

  const addVenue = (venue: Omit<Venue, 'id'>, _actorName: string, _actorRole: UserRole) => {
    if (usingFirebase) {
      void campusApi.addVenue(venue).catch((err) => reportError('addVenue', err));
      return;
    }
    setState((prev) => ({ ...prev, venues: [{ ...venue, id: `ven-${Date.now()}` }, ...prev.venues] }));
  };

  const updateVenue = (
    venueId: string,
    updates: Partial<Venue>,
    _actorName: string,
    _actorRole: UserRole
  ) => {
    if (usingFirebase) {
      void campusApi.editVenue(venueId, updates).catch((err) => reportError('updateVenue', err));
      return;
    }
    setState((prev) => ({
      ...prev,
      venues: prev.venues.map((v) => (v.id === venueId ? { ...v, ...updates } : v)),
    }));
  };

  const addEquipment = (item: Omit<EquipmentItem, 'id'>) => {
    if (usingFirebase) {
      void campusApi
        .addEquipment({
          name: item.name,
          category: item.category,
          venueId: item.venueId,
          condition: item.condition,
          quantity: item.quantity,
          maintenanceHistory: item.maintenanceHistory,
        })
        .catch((err) => reportError('addEquipment', err));
      return;
    }
    setState((prev) => ({
      ...prev,
      equipment: [{ ...item, id: `EQ-${Date.now()}` }, ...prev.equipment],
    }));
  };

  const updateEquipmentCondition = (id: string, condition: EquipmentItem['condition']) => {
    if (usingFirebase) {
      void campusApi
        .setEquipmentCondition(id, condition)
        .catch((err) => reportError('updateEquipmentCondition', err));
      return;
    }
    setState((prev) => ({
      ...prev,
      equipment: prev.equipment.map((e) => (e.id === id ? { ...e, condition } : e)),
    }));
  };

  const reportMaintenance = (ticket: Omit<MaintenanceTicket, 'id' | 'status' | 'createdAt'>) => {
<<<<<<< Updated upstream
    if (usingFirebase) {
      void campusApi
        .reportMaintenanceIssue({
          venueId: ticket.venueId,
          equipmentName: ticket.equipmentName,
          issueTitle: ticket.issueTitle,
          description: ticket.description,
          priority: ticket.priority,
          attachmentName: ticket.attachmentName,
        })
        .catch((err) => reportError('reportMaintenance', err));
      return;
    }
    const created: MaintenanceTicket = {
      ...ticket,
      id: `MT-${Date.now()}`,
=======
    const uniqueSuffix = `${Date.now().toString().slice(-4)}${Math.floor(10 + Math.random() * 89)}`;
    const nowDate = new Date().toISOString().split('T')[0];
    const created: MaintenanceTicket = {
      ...ticket,
      id: `CMP-${uniqueSuffix}`,
>>>>>>> Stashed changes
      status: 'Reported',
      createdAt: nowDate,
      updatedAt: nowDate,
    };
    setState((prev) => ({ ...prev, maintenanceTickets: [created, ...prev.maintenanceTickets] }));
<<<<<<< Updated upstream
=======
    pushNotification(
      `Technical Complaint ${created.id}`,
      `${ticket.issueTitle} at ${ticket.venueName} (${ticket.priority} priority) reported by ${ticket.reportedBy}.`,
      'warning',
      ['admin', 'superadmin']
    );
>>>>>>> Stashed changes
  };

  const updateMaintenanceStatus = (
    id: string,
    status: MaintenanceStatus,
    assignedTo?: string,
    resolutionNotes?: string
  ) => {
    if (usingFirebase) {
      void campusApi
        .updateMaintenanceTicket({
          ticketId: id,
          status,
          assignedTo,
          resolutionNotes,
        })
        .catch((err) => reportError('updateMaintenanceStatus', err));
      return;
    }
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
  };

  const verifyUserAccount = (
    userId: string,
    verified: boolean,
    _actorName: string,
    _actorRole: UserRole
  ) => {
    if (usingFirebase) {
      void campusApi.verifyUser(userId, verified).catch((err) => reportError('verifyUser', err));
      return;
    }
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) => (u.id === userId ? { ...u, verified } : u)),
    }));
  };

  const toggleUserActive = (userId: string, _actorName: string, _actorRole: UserRole) => {
    const target = state.users.find((u) => u.id === userId);
    if (usingFirebase && target) {
      void campusApi
        .setUserActive(userId, !target.active)
        .catch((err) => reportError('toggleUserActive', err));
      return;
    }
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) => (u.id === userId ? { ...u, active: !u.active } : u)),
    }));
  };

  const createAdminAccount = (
    data: { fullName: string; email: string; identifier: string; department: string },
    _actorName: string
  ) => {
    if (usingFirebase) {
      void campusApi.provisionAdminAccount(data).catch((err) => reportError('createAdminAccount', err));
      return;
    }
    setState((prev) => ({
      ...prev,
      users: [
        { ...data, id: `usr-adm-${Date.now()}`, role: 'admin', verified: true, active: true },
        ...prev.users,
      ],
    }));
  };

  const addDepartment = (dept: Omit<Department, 'id' | 'active'>, _actorName: string) => {
    if (usingFirebase) {
      void campusApi.addDepartment(dept).catch((err) => reportError('addDepartment', err));
      return;
    }
    setState((prev) => ({
      ...prev,
      departments: [...prev.departments, { ...dept, id: `dept-${Date.now()}`, active: true }],
    }));
  };

  const toggleDepartmentActive = (id: string, _actorName: string) => {
    const target = state.departments.find((d) => d.id === id);
    if (usingFirebase && target) {
      void campusApi
        .editDepartment(id, { active: !target.active })
        .catch((err) => reportError('toggleDepartmentActive', err));
      return;
    }
    setState((prev) => ({
      ...prev,
      departments: prev.departments.map((d) => (d.id === id ? { ...d, active: !d.active } : d)),
    }));
  };

  const addBuilding = (building: Omit<CampusBuilding, 'id'>, _actorName: string) => {
    if (usingFirebase) {
      void campusApi.addBuilding(building).catch((err) => reportError('addBuilding', err));
      return;
    }
    setState((prev) => ({
      ...prev,
      buildings: [...prev.buildings, { ...building, id: `bld-${Date.now()}` }],
    }));
  };

  const addAnnouncement = (ann: Omit<Announcement, 'id' | 'createdAt' | 'active'>) => {
    if (usingFirebase) {
      void campusApi
        .addAnnouncement({ title: ann.title, content: ann.content, audience: ann.audience })
        .catch((err) => reportError('addAnnouncement', err));
      return;
    }
    setState((prev) => ({
      ...prev,
      announcements: [
        { ...ann, id: `ANN-${Date.now()}`, createdAt: new Date().toISOString().split('T')[0], active: true },
        ...prev.announcements,
      ],
    }));
  };

  const toggleAnnouncement = (id: string) => {
    const target = state.announcements.find((a) => a.id === id);
    if (usingFirebase && target) {
      void campusApi
        .editAnnouncement(id, { active: !target.active })
        .catch((err) => reportError('toggleAnnouncement', err));
      return;
    }
    setState((prev) => ({
      ...prev,
      announcements: prev.announcements.map((a) => (a.id === id ? { ...a, active: !a.active } : a)),
    }));
  };

  const createSimulatedBackup = (_actorName: string) => {
    if (usingFirebase) {
      void campusApi.createBackupSnapshot().catch((err) => reportError('createBackupSnapshot', err));
      return;
    }
    setState((prev) => ({
      ...prev,
      backups: [
        {
          id: `BKP-${Date.now().toString().slice(-6)}`,
          createdAt: 'Just now',
          createdBy: 'Demo',
          scope: 'Demo State',
          sizeLabel: '1.9 MB',
          status: 'Simulated Snapshot',
        },
        ...prev.backups,
      ],
    }));
  };

  const togglePermission = (
    role: UserRole,
    key: keyof Omit<RolePermission, 'role' | 'label'>
  ) => {
    const current = state.permissions.find((p) => p.role === role);
    if (usingFirebase && current) {
      void campusApi
        .editRolePermissions(role, { [key]: !current[key] })
        .catch((err) => reportError('togglePermission', err));
      return;
    }
    setState((prev) => ({
      ...prev,
      permissions: prev.permissions.map((p) => (p.role === role ? { ...p, [key]: !p[key] } : p)),
    }));
  };

  const updateSettings = (updates: Partial<SystemSettings>, _actorName: string) => {
    if (usingFirebase) {
      void campusApi.editSettings(updates).catch((err) => reportError('updateSettings', err));
      return;
    }
    setState((prev) => ({ ...prev, settings: { ...prev.settings, ...updates } }));
  };

  const markNotificationRead = (id: string) => {
    if (usingFirebase) {
      void campusApi
        .markNotificationAsRead(id)
        .catch((err) => reportError('markNotificationRead', err));
      return;
    }
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
    }));
  };

  const addOrImportStudents = (
    rows: Array<{
      fullName: string;
      email: string;
      identifier: string;
      department: string;
      academicYear?: string;
      section?: string;
    }>,
    actorName: string,
    actorRole: UserRole
  ) => {
    if (actorRole !== 'admin' && actorRole !== 'superadmin') {
      return { added: 0, skipped: rows.length };
    }
    const existingIds = new Set(state.users.map((u) => u.identifier.toUpperCase()));
    const newUsers: UserAccount[] = [];
    let skipped = 0;

    for (const r of rows) {
      const id = r.identifier.trim().toUpperCase();
      if (!id || !r.fullName.trim() || !r.department.trim() || existingIds.has(id)) {
        skipped++;
        continue;
      }
      existingIds.add(id);
      newUsers.push({
        id: `usr-stu-${Date.now()}-${newUsers.length}`,
        role: 'student',
        fullName: r.fullName.trim(),
        email: r.email.trim() || `${id.toLowerCase()}@campusspace.edu`,
        identifier: id,
        department: r.department.trim(),
        academicYear: r.academicYear?.trim() || '3rd Year',
        section: r.section?.trim() || 'A',
        verified: true,
        active: true,
      });
    }

    if (newUsers.length > 0) {
      setState((prev) => ({ ...prev, users: [...newUsers, ...prev.users] }));
      appendAudit(
        actorName,
        actorRole,
        'IMPORTED_STUDENTS',
        `${newUsers.length} student record(s)`,
        `Added ${newUsers.length}, skipped ${skipped} duplicate/invalid rows.`
      );
    }
    return { added: newUsers.length, skipped };
  };

  const saveAttendanceBatch = (
    bookingId: string,
    entries: Array<{ studentId: string; status: AttendanceStatus }>,
    finalize: boolean,
    actorName: string,
    actorRole: UserRole
  ) => {
    if (actorRole === 'student') {
      return { ok: false, error: 'Students are not authorized to record attendance.' };
    }
    const booking = state.bookings.find((b) => b.id === bookingId);
    if (!booking || booking.status !== 'Approved') {
      return { ok: false, error: 'Attendance can only be recorded for approved events.' };
    }
    const now = new Date().toISOString();
    setState((prev) => {
      const byKey = new Map(
        prev.attendanceRecords.map((rec) => [`${rec.bookingId}_${rec.studentId}`, rec])
      );
      for (const entry of entries) {
        const student = prev.users.find((u) => u.id === entry.studentId);
        if (!student) continue;
        const key = `${bookingId}_${entry.studentId}`;
        byKey.set(key, {
          id: byKey.get(key)?.id || `ATT-${bookingId}-${entry.studentId}`,
          bookingId,
          venueId: booking.venueId,
          eventName: booking.eventName,
          department: booking.department,
          date: booking.date,
          studentId: student.id,
          studentIdentifier: student.identifier,
          studentName: student.fullName,
          status: entry.status,
          markedBy: actorName,
          updatedAt: now,
          finalized: finalize || Boolean(byKey.get(key)?.finalized),
        });
      }
      return { ...prev, attendanceRecords: Array.from(byKey.values()) };
    });
    appendAudit(
      actorName,
      actorRole,
      finalize ? 'FINALIZED_ATTENDANCE' : 'SAVED_ATTENDANCE',
      bookingId,
      `${entries.length} student attendance record(s) updated.`
    );
    return { ok: true };
  };

  const resetDemoData = () => {
    if (usingFirebase) return;
    window.localStorage.removeItem(DEMO_STORAGE_KEY);
    setState(getDefaultDemoState());
  };

  return (
    <CampusDataContext.Provider
      value={{
        ...state,
        isDataLoading,
        dataError,
        hasTimeConflict,
        submitBookingRequest,
        submitBookingRequestAsync,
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
        addOrImportStudents,
        saveAttendanceBatch,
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
