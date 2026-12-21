import { onRequest } from 'firebase-functions/v2/https';
import { CAMPUS_DEFAULTS } from './config/constants';

// Public health check endpoint
export const healthCheck = onRequest(
  { region: CAMPUS_DEFAULTS.REGION, cors: true },
  (_request, response) => {
    response.status(200).json({
      service: 'CampusSpace Backend',
      status: 'ok',
      runtime: 'firebase-functions-v2',
      timezone: CAMPUS_DEFAULTS.TIMEZONE,
      timestamp: new Date().toISOString(),
    });
  }
);

// Auth module
export {
  registerUser,
  resolveLoginIdentifier,
  validateSession,
  changeInitialPassword,
  provisionInitialSuperAdminOnce,
  syncEmailVerification,
  verifyPasswordResetEligibility,
} from './modules/auth/auth.controller';

// Users module
export {
  getUsers,
  updateMyProfile,
  verifyUser,
  setUserActive,
  updateUserRole,
  updateUserDepartment,
  provisionAdminAccount,
  removeUserAccount,
} from './modules/users/users.controller';

// Departments & Buildings module
export {
  addDepartment,
  editDepartment,
  removeDepartment,
  addBuilding,
  editBuilding,
} from './modules/departments/departments.controller';

// Venues module
export {
  getVenues,
  getVenueById,
  addVenue,
  editVenue,
  removeVenue,
} from './modules/venues/venues.controller';

// Equipment module
export {
  getEquipment,
  addEquipment,
  editEquipment,
  setEquipmentCondition,
  removeEquipment,
} from './modules/equipment/equipment.controller';

// Bookings module
export {
  checkVenueAvailability,
  getVenuePublicSchedule,
  getBookings,
  createBooking,
  cancelBookingRequest,
  rescheduleBookingRequest,
  reviewStudentBooking,
  decideBooking,
  overrideBooking,
  getBookingConflicts,
} from './modules/bookings/bookings.controller';

// Infrastructure Recovery module
export {
  getMaintenanceTickets,
  reportMaintenanceIssue,
  updateMaintenanceTicket,
} from './modules/infrastructure/infrastructure.controller';

// Notifications module
export {
  getMyNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  removeNotification,
} from './modules/notifications/notifications.controller';

// Announcements module
export {
  getAnnouncements,
  addAnnouncement,
  editAnnouncement,
  removeAnnouncement,
} from './modules/announcements/announcements.controller';

// Support / Contact Inquiries module
export {
  submitContactInquiry,
  getContactInquiries,
  updateContactInquiryStatus,
} from './modules/support/support.controller';

// Analytics module
export { getPublicSummary, getAnalyticsReport } from './modules/analytics/analytics.controller';

// Audit Logs module
export { getAuditLogs } from './modules/auditLogs/auditLogs.controller';

// System Settings, Permissions & Backups module
export {
  getSettings,
  editSettings,
  getPermissions,
  editRolePermissions,
  createBackupSnapshot,
  getBackupSnapshots,
} from './modules/systemSettings/systemSettings.controller';

// Scheduled Background Triggers
export { processExpiredBookings } from './triggers/bookingTriggers';
export { publishScheduledAnnouncements } from './triggers/announcementTriggers';
export { escalateCriticalInfrastructureIssues } from './triggers/infrastructureTriggers';
export { aggregateDailyAnalytics } from './triggers/analyticsTriggers';
