export type UserRole =
  | 'student'
  | 'faculty'
  | 'coordinator'
  | 'maintenance'
  | 'admin'
  | 'superadmin';

export type BookingStatus =
  | 'Pending'
  | 'Under Review'
  | 'Approved'
  | 'Rejected'
  | 'Cancelled'
  | 'Completed';

export type VenueCategory =
  | 'Seminar Hall'
  | 'Auditorium'
  | 'Conference Room'
  | 'Meeting Room'
  | 'Laboratory'
  | 'Sports Facility';

export type VenueStatus =
  | 'Available'
  | 'Occupied'
  | 'Partially Available'
  | 'Maintenance'
  | 'Inactive';

export type MaintenanceStatus =
  | 'Reported'
  | 'Assigned'
  | 'In Progress'
  | 'Resolved'
  | 'Closed';

export type InfrastructureCategory =
  | 'Electrical'
  | 'Furniture'
  | 'Projector and Display'
  | 'Audio Systems'
  | 'Network and Internet'
  | 'Air Conditioning'
  | 'Safety Equipment'
  | 'Other Infrastructure';

export type NotificationType =
  | 'REGISTRATION'
  | 'BOOKING_SUBMITTED'
  | 'BOOKING_APPROVED'
  | 'BOOKING_REJECTED'
  | 'BOOKING_CANCELLED'
  | 'BOOKING_RESCHEDULED'
  | 'FACULTY_REVIEW'
  | 'INFRASTRUCTURE_REPORTED'
  | 'MAINTENANCE_UPDATED'
  | 'VENUE_AVAILABILITY_CHANGED'
  | 'ANNOUNCEMENT'
  | 'ACCOUNT_STATUS_CHANGED';

export interface UserAccount {
  id: string;
  uid?: string;
  role: UserRole | 'SUPER_ADMIN';
  fullName: string;
  email: string;
  identifier: string;
  loginId?: string;
  accountStatus?: 'ACTIVE' | 'INACTIVE' | 'SUSPENDED';
  department: string;
  departmentId?: string;
  verified: boolean;
  active: boolean;
  emailVerified?: boolean;
  mustChangePassword?: boolean;
  permissions?: string[];
  phone?: string;
  designation?: string;
  photoUrl?: string;
  createdAt: string;
  updatedAt: string;
  lastLoginAt?: string | null;
}

export interface Department {
  id: string;
  name: string;
  code: string;
  hodName: string;
  hodUserId?: string;
  email: string;
  activeVenues: number;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CampusBuilding {
  id: string;
  name: string;
  code: string;
  floors: number;
  totalVenues: number;
  accessibilityReady: boolean;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Venue {
  id: string;
  code: string;
  name: string;
  category: VenueCategory;
  building: string;
  buildingId?: string;
  floor: string;
  location: string;
  capacity: number;
  status: VenueStatus;
  operatingHours: string;
  description?: string;
  facilities: string[];
  equipment: string[];
  rules: string[];
  departmentOwner: string;
  departmentId?: string;
  maintenanceNote?: string;
  imageUrl?: string;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface BookingHistoryEntry {
  action: string;
  actorId: string;
  actorName: string;
  actorRole: UserRole;
  status: BookingStatus;
  note?: string;
  timestamp: string;
}

export interface Booking {
  id: string;
  venueId: string;
  venueName: string;
  eventName: string;
  eventType: string;
  department: string;
  date: string;
  startTime: string;
  endTime: string;
  expectedParticipants: number;
  purpose: string;
  description?: string;
  requiredEquipment: string[];
  facultyCoordinator?: string;
  additionalRequirements?: string;
  requesterId: string;
  requesterName: string;
  requesterRole: UserRole;
  status: BookingStatus;
  facultyReviewed?: boolean;
  facultyReviewerId?: string;
  facultyReviewerName?: string;
  facultyRecommendation?: string;
  decidedById?: string;
  decidedByName?: string;
  decidedAt?: string;
  rejectionReason?: string;
  rescheduleNote?: string;
  overrideReason?: string;
  history: BookingHistoryEntry[];
  createdAt: string;
  updatedAt: string;
}

export interface EquipmentHistoryEntry {
  condition: EquipmentItem['condition'];
  note: string;
  actorId: string;
  actorName: string;
  timestamp: string;
}

export interface EquipmentItem {
  id: string;
  name: string;
  category: string;
  venueId: string;
  venueName: string;
  condition: 'Operational' | 'Needs Service' | 'Out of Order' | 'Under Maintenance';
  quantity: number;
  lastChecked: string;
  maintenanceHistory: string;
  history: EquipmentHistoryEntry[];
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface MaintenanceHistoryEntry {
  status: MaintenanceStatus;
  actorId: string;
  actorName: string;
  actorRole: UserRole;
  note?: string;
  timestamp: string;
}

export interface MaintenanceTicket {
  id: string;
  venueId: string;
  venueName: string;
  category: InfrastructureCategory;
  equipmentId?: string;
  equipmentName: string;
  issueTitle: string;
  description: string;
  priority: 'Low' | 'Medium' | 'High' | 'Critical';
  status: MaintenanceStatus;
  reportedById: string;
  reportedBy: string;
  reportedRole: UserRole;
  assignedTo?: string;
  assignedToId?: string;
  resolutionNotes?: string;
  attachmentName?: string;
  attachmentUrls: string[];
  blocksVenue: boolean;
  history: MaintenanceHistoryEntry[];
  escalatedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Announcement {
  id: string;
  title: string;
  content: string;
  audience: 'All Users' | 'Students & Faculty' | 'Admins Only';
  targetRoles: UserRole[];
  targetDepartments?: string[];
  authorId: string;
  authorName: string;
  scheduledAt?: string;
  expiresAt?: string;
  published: boolean;
  notificationDispatched: boolean;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AppNotification {
  id: string;
  userId?: string;
  targetRoles: UserRole[];
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  notificationType: NotificationType;
  relatedEntityId?: string;
  read: boolean;
  readBy: string[];
  dedupeKey?: string;
  createdAt: string;
  createdAtMs: number;
}

export interface ContactInquiry {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: 'New' | 'In Progress' | 'Resolved';
  handledBy?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AuditLog {
  id: string;
  timestamp: string;
  timestampMs: number;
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

export interface BackupSnapshot {
  id: string;
  createdAt: string;
  createdById: string;
  createdBy: string;
  scope: string;
  storagePath: string;
  sizeBytes: number;
  sizeLabel: string;
  collections: Record<string, number>;
  status: 'Completed' | 'Failed';
}

export interface SystemSettings {
  requireFacultyReviewForStudents: boolean;
  maxAdvanceBookingDays: number;
  noShowGraceMinutes: number;
  allowWeekendBookings: boolean;
  institutionName: string;
  institutionCode: string;
  updatedAt?: string;
  updatedBy?: string;
}

export interface RolePermission {
  role: UserRole;
  label: string;
  canBookVenues: boolean;
  canRecommendStudentRequests: boolean;
  canApproveBookings: boolean;
  canManageVenues: boolean;
  canVerifyUsers: boolean;
  canManageAdmins: boolean;
  canOverrideBookings: boolean;
  canConfigureSystem: boolean;
  grantedPermissions?: string[];
  updatedAt?: string;
  updatedBy?: string;
}

export interface AuthContextUser {
  uid: string;
  email: string;
  role: UserRole;
  fullName: string;
  identifier: string;
  department: string;
  active: boolean;
  verified: boolean;
  mustChangePassword?: boolean;
}
