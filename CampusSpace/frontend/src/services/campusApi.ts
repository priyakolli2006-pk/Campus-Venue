import { httpsCallable } from 'firebase/functions';
import { getFirebaseServices } from '@/services/firebase';
import type {
  Announcement,
  AppNotification,
  AuditLog,
  BackupSnapshot,
  Booking,
  CampusBuilding,
  Department,
  EquipmentItem,
  MaintenanceTicket,
  RolePermission,
  SystemSettings,
  UserAccount,
  UserRole,
  Venue,
} from '@/types';

export interface ApiSuccess<T> {
  success: true;
  data: T;
  message?: string;
}

async function call<TInput, TOutput>(name: string, payload?: TInput): Promise<ApiSuccess<TOutput>> {
  const { functions } = getFirebaseServices();
  const fn = httpsCallable<TInput, ApiSuccess<TOutput>>(functions, name);
  const res = await fn(payload as TInput);
  return res.data;
}

export function extractCallableError(err: unknown): string {
  if (typeof err === 'object' && err !== null) {
    const details = (err as { details?: { message?: string } }).details;
    if (details?.message) return details.message;
    const message = (err as { message?: string }).message;
    if (message) return message.replace(/^Firebase:\s*/i, '').trim();
  }
  return 'Request failed. Please try again.';
}

export const campusApi = {
  // Auth
  resolveLoginIdentifier: (identifier: string, role?: UserRole) =>
    call<{ identifier: string; role?: UserRole }, { email: string }>('resolveLoginIdentifier', {
      identifier,
      role,
    }),
  validateSession: () =>
    call<undefined, { user: UserAccount; mustChangePassword: boolean; redirectTo: string }>(
      'validateSession'
    ),
  changeInitialPassword: (newPassword: string, confirmPassword: string) =>
    call<{ newPassword: string; confirmPassword: string }, { mustChangePassword: false; updatedAt: string }>(
      'changeInitialPassword',
      { newPassword, confirmPassword }
    ),
  verifyPasswordResetEligibility: (email: string, identifier?: string) =>
    call<{ email: string; identifier?: string }, { eligible: boolean; email: string }>(
      'verifyPasswordResetEligibility',
      { email, identifier }
    ),

  // Users
  updateMyProfile: (updates: Partial<Pick<UserAccount, 'fullName' | 'phone' | 'designation'>>) =>
    call<typeof updates, UserAccount>('updateMyProfile', updates),
  verifyUser: (userId: string, verified: boolean) =>
    call<{ userId: string; verified: boolean }, UserAccount>('verifyUser', { userId, verified }),
  setUserActive: (userId: string, active: boolean, reason?: string) =>
    call<{ userId: string; active: boolean; reason?: string }, UserAccount>('setUserActive', {
      userId,
      active,
      reason,
    }),
  provisionAdminAccount: (data: {
    fullName: string;
    email: string;
    identifier: string;
    department: string;
  }) => call<typeof data, UserAccount>('provisionAdminAccount', data),

  // Departments & Buildings
  addDepartment: (data: {
    name: string;
    code: string;
    hodName: string;
    email: string;
    activeVenues: number;
  }) => call<typeof data, Department>('addDepartment', data),
  editDepartment: (departmentId: string, updates: Partial<Department>) =>
    call<{ departmentId: string } & Partial<Department>, Department>('editDepartment', {
      departmentId,
      ...updates,
    }),
  addBuilding: (data: {
    name: string;
    code: string;
    floors: number;
    totalVenues: number;
    accessibilityReady: boolean;
  }) => call<typeof data, CampusBuilding>('addBuilding', data),

  // Venues
  addVenue: (data: Omit<Venue, 'id'>) => call<Omit<Venue, 'id'>, Venue>('addVenue', data),
  editVenue: (venueId: string, updates: Partial<Venue>) =>
    call<{ venueId: string } & Partial<Venue>, Venue>('editVenue', { venueId, ...updates }),

  // Equipment
  addEquipment: (data: {
    name: string;
    category: string;
    venueId: string;
    condition: EquipmentItem['condition'];
    quantity: number;
    maintenanceHistory?: string;
  }) => call<typeof data, EquipmentItem>('addEquipment', data),
  setEquipmentCondition: (equipmentId: string, condition: EquipmentItem['condition'], note?: string) =>
    call<
      { equipmentId: string; condition: EquipmentItem['condition']; note?: string },
      EquipmentItem
    >('setEquipmentCondition', { equipmentId, condition, note }),

  // Bookings
  createBooking: (data: {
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
  }) => call<typeof data, Booking>('createBooking', data),
  cancelBookingRequest: (bookingId: string, reason?: string) =>
    call<{ bookingId: string; reason?: string }, Booking>('cancelBookingRequest', {
      bookingId,
      reason,
    }),
  rescheduleBookingRequest: (
    bookingId: string,
    date: string,
    startTime: string,
    endTime: string,
    note?: string
  ) =>
    call<
      { bookingId: string; date: string; startTime: string; endTime: string; note?: string },
      Booking
    >('rescheduleBookingRequest', { bookingId, date, startTime, endTime, note }),
  reviewStudentBooking: (bookingId: string, recommend: boolean, note: string) =>
    call<{ bookingId: string; recommend: boolean; note: string }, Booking>(
      'reviewStudentBooking',
      { bookingId, recommend, note }
    ),
  decideBooking: (bookingId: string, approve: boolean, reason?: string) =>
    call<{ bookingId: string; approve: boolean; reason?: string }, Booking>('decideBooking', {
      bookingId,
      approve,
      reason,
    }),
  overrideBooking: (bookingId: string, newStatus: Booking['status'], reason: string) =>
    call<{ bookingId: string; newStatus: Booking['status']; reason: string }, Booking>(
      'overrideBooking',
      { bookingId, newStatus, reason }
    ),

  // Infrastructure Recovery / Maintenance
  reportMaintenanceIssue: (data: {
    venueId: string;
    category?: string;
    equipmentName: string;
    issueTitle: string;
    description: string;
    priority: MaintenanceTicket['priority'];
    attachmentName?: string;
    attachmentUrls?: string[];
  }) => call<typeof data, MaintenanceTicket>('reportMaintenanceIssue', data),
  updateMaintenanceTicket: (data: {
    ticketId: string;
    status: MaintenanceTicket['status'];
    assignedTo?: string;
    resolutionNotes?: string;
    reopenVenue?: boolean;
  }) => call<typeof data, MaintenanceTicket>('updateMaintenanceTicket', data),

  // Announcements & Notifications
  addAnnouncement: (data: {
    title: string;
    content: string;
    audience: Announcement['audience'];
  }) => call<typeof data, Announcement>('addAnnouncement', data),
  editAnnouncement: (announcementId: string, updates: Partial<Announcement>) =>
    call<{ announcementId: string } & Partial<Announcement>, Announcement>('editAnnouncement', {
      announcementId,
      ...updates,
    }),
  markNotificationAsRead: (notificationId: string) =>
    call<{ notificationId: string }, { notificationId: string; read: boolean }>(
      'markNotificationAsRead',
      { notificationId }
    ),
  markAllNotificationsAsRead: () =>
    call<undefined, { updatedCount: number }>('markAllNotificationsAsRead'),

  // Contact Inquiries
  submitContactInquiry: (data: {
    name: string;
    email: string;
    subject: string;
    message: string;
  }) => call<typeof data, { id: string }>('submitContactInquiry', data),

  // Settings, Permissions & Backups
  editSettings: (updates: Partial<SystemSettings>) =>
    call<Partial<SystemSettings>, SystemSettings>('editSettings', updates),
  editRolePermissions: (
    role: UserRole,
    updates: Partial<Omit<RolePermission, 'role' | 'label'>>
  ) => call<{ role: UserRole } & typeof updates, RolePermission>('editRolePermissions', { role, ...updates }),
  createBackupSnapshot: () => call<undefined, BackupSnapshot>('createBackupSnapshot'),
  getAuditLogs: (params?: { search?: string; page?: number; pageSize?: number }) =>
    call<typeof params, { items: AuditLog[]; total: number; totalPages: number }>('getAuditLogs', params),
  getMyNotifications: () => call<undefined, AppNotification[]>('getMyNotifications'),
};
