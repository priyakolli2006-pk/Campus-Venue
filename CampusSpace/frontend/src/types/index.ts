export type UserRole = 'student' | 'faculty' | 'admin' | 'superadmin';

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

export type VenueStatus = 'Available' | 'Occupied' | 'Maintenance';

export type MaintenanceStatus =
  | 'Reported'
  | 'Assigned'
  | 'In Progress'
  | 'Resolved'
  | 'Closed';

export interface UserAccount {
  id: string;
  role: UserRole;
  fullName: string;
  email: string;
  identifier: string;
  department: string;
  academicYear?: string;
  section?: string;
  verified: boolean;
  active: boolean;
  phone?: string;
  designation?: string;
}

export type AttendanceStatus = 'Present' | 'Absent' | 'Not Marked';

export interface AttendanceRecord {
  id: string;
  bookingId: string;
  venueId: string;
  eventName: string;
  department: string;
  date: string;
  studentId: string;
  studentIdentifier: string;
  studentName: string;
  status: AttendanceStatus;
  markedBy: string;
  updatedAt: string;
  finalized: boolean;
}

export interface Department {
  id: string;
  name: string;
  code: string;
  hodName: string;
  email: string;
  activeVenues: number;
  active: boolean;
}

export interface CampusBuilding {
  id: string;
  name: string;
  code: string;
  floors: number;
  totalVenues: number;
  accessibilityReady: boolean;
}

export interface Venue {
  id: string;
  code: string;
  name: string;
  category: VenueCategory;
  building: string;
  floor: string;
  location: string;
  capacity: number;
  status: VenueStatus;
  operatingHours: string;
  facilities: string[];
  equipment: string[];
  rules: string[];
  departmentOwner: string;
  maintenanceNote?: string;
  imageUrl?: string;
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
  status: BookingStatus;
  facultyReviewed?: boolean;
  facultyRecommendation?: string;
  rejectionReason?: string;
  rescheduleNote?: string;
  overrideReason?: string;
  createdAt: string;
}

export interface EquipmentItem {
  id: string;
  name: string;
  category: string;
  venueId: string;
  venueName: string;
  condition: 'Operational' | 'Needs Service' | 'Out of Order';
  quantity: number;
  lastChecked: string;
  maintenanceHistory: string;
}

export interface MaintenanceTicket {
  id: string;
  venueId: string;
  venueName: string;
  bookingId?: string;
  category?: string;
  equipmentName: string;
  issueTitle: string;
  description: string;
  priority: 'Low' | 'Medium' | 'High' | 'Critical';
  status: MaintenanceStatus;
  reportedBy: string;
  reportedRole: UserRole;
  assignedTo?: string;
  resolutionNotes?: string;
  attachmentName?: string;
  imageUrl?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface Announcement {
  id: string;
  title: string;
  content: string;
  audience: 'All Users' | 'Students & Faculty' | 'Admins Only';
  authorName: string;
  createdAt: string;
  active: boolean;
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  targetRoles: UserRole[];
  targetDepartment?: string;
  targetYears?: string[];
  targetSections?: string[];
  dedupeKey?: string;
  eventTitle?: string;
  venueName?: string;
  buildingFloor?: string;
  eventDate?: string;
  eventTime?: string;
  facultyName?: string;
  instructions?: string;
  read: boolean;
  createdAt: string;
}

export interface AuditLog {
  id: string;
  timestamp: string;
  actorName: string;
  actorRole: UserRole;
  action: string;
  target: string;
  details: string;
}

export interface BackupSnapshot {
  id: string;
  createdAt: string;
  createdBy: string;
  scope: string;
  sizeLabel: string;
  status: 'Simulated Snapshot';
}

export interface SystemSettings {
  requireFacultyReviewForStudents: boolean;
  maxAdvanceBookingDays: number;
  noShowGraceMinutes: number;
  allowWeekendBookings: boolean;
  institutionName: string;
  institutionCode: string;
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
}
