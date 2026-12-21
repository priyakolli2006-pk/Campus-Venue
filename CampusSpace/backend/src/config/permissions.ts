export const SUPER_ADMIN_PERMISSIONS = [
  'user_management',
  'faculty_management',
  'student_management',
  'department_management',
  'building_management',
  'venue_management',
  'equipment_management',
  'booking_management',
  'booking_approvals_and_overrides',
  'infrastructure_recovery',
  'maintenance_management',
  'notifications',
  'announcements',
  'analytics_and_reports',
  'contact_inquiries',
  'system_settings',
  'role_and_permission_management',
  'backup_management',
  'audit_logs',
  'security_management',
] as const;

export type SuperAdminPermission = (typeof SUPER_ADMIN_PERMISSIONS)[number];

export const INITIAL_SUPER_ADMIN_DEFAULTS = {
  FULL_NAME: 'CampusSpace Super Admin',
  EMAIL: 'admin@campusspace.local',
  LOGIN_ID: 'SUPERADMIN001',
  ROLE_DISPLAY: 'SUPER_ADMIN',
  ROLE_CLAIM: 'superadmin',
  ACCOUNT_STATUS: 'ACTIVE',
  DEPARTMENT: 'Administration',
} as const;

export const SUPER_ADMIN_ROLE_PERMISSION_DOC = {
  role: 'superadmin' as const,
  label: 'Super Admin',
  canBookVenues: true,
  canRecommendStudentRequests: true,
  canApproveBookings: true,
  canManageVenues: true,
  canVerifyUsers: true,
  canManageAdmins: true,
  canOverrideBookings: true,
  canConfigureSystem: true,
  grantedPermissions: [...SUPER_ADMIN_PERMISSIONS],
};
