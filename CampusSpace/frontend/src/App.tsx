import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from '@/context/AuthContext';
import { CampusDataProvider } from '@/context/CampusDataContext';
import { ToastProvider } from '@/components/common/ToastContext';
import { ProtectedRoute } from '@/components/auth/ProtectedRoute';

// Public Layout & Pages
import { PublicLayout } from '@/layouts/PublicLayout';
import { HomePage } from '@/pages/public/HomePage';
import { VenueDetailsPage } from '@/pages/public/VenueDetailsPage';

// Auth & Error Pages
import { LoginPage } from '@/pages/auth/LoginPage';
import { SuperAdminLoginPage } from '@/pages/auth/SuperAdminLoginPage';
import { ForgotPasswordPage } from '@/pages/auth/ForgotPasswordPage';
import { UnauthorizedPage } from '@/pages/auth/UnauthorizedPage';
import { NotFoundPage } from '@/pages/auth/NotFoundPage';

// Shared Workflow Views
import { VenueExplorerView } from '@/components/shared/VenueExplorerView';
import { NotificationsView } from '@/components/shared/NotificationsView';
import { ProfileView } from '@/components/shared/ProfileView';
import { AnalyticsView } from '@/components/shared/AnalyticsView';
import { VenueManagementView } from '@/components/shared/VenueManagementView';
import { AttendanceView } from '@/components/shared/AttendanceView';
import { EquipmentView } from '@/components/shared/EquipmentView';
import { MaintenanceView } from '@/components/shared/MaintenanceView';
import { HelpSupportView } from '@/components/shared/HelpSupportView';
import { AnnouncementsView } from '@/components/shared/AnnouncementsView';

// Student Pages
import {
  StudentAllocationsPage,
  StudentLayout,
  StudentOverviewPage,
  StudentSchedulePage,
} from '@/pages/student/StudentDashboard';

// Faculty Pages
import {
  FacultyBookVenuePage,
  FacultyEventManagementPage,
  FacultyLayout,
  FacultyMyBookingsPage,
  FacultyMyComplaintsPage,
  FacultyOverviewPage,
  FacultyRaiseComplaintPage,
  FacultySchedulePage,
  FacultyStudentAllocationsPage,
  FacultyStudentNotificationsPage,
} from '@/pages/faculty/FacultyDashboard';

// Admin Pages
import {
  AdminActivityLogsPage,
  AdminAllBookingsPage,
  AdminBookingRequestsPage,
  AdminConflictsPage,
  AdminFacultyManagementPage,
  AdminLayout,
  AdminMaintenanceSchedulePage,
  AdminMasterSchedulePage,
  AdminOverviewPage,
  AdminStudentManagementPage,
  AdminUserVerificationPage,
} from '@/pages/admin/AdminDashboard';

// Super Admin Pages
import {
  SuperAdminAdminManagementPage,
  SuperAdminAllBookingsPage,
  SuperAdminAuditLogsPage,
  SuperAdminBackupPage,
  SuperAdminCampusManagementPage,
  SuperAdminDepartmentsPage,
  SuperAdminLayout,
  SuperAdminOverviewPage,
  SuperAdminPermissionsPage,
  SuperAdminSecurityPage,
  SuperAdminSettingsPage,
  SuperAdminUserManagementPage,
} from '@/pages/superadmin/SuperAdminDashboard';



export const App: React.FC = () => {
  return (
    <AuthProvider>
      <CampusDataProvider>
        <ToastProvider>
          <BrowserRouter>
            <Routes>
              {/* Public Website — Unified Single-Page + Venue Details */}
              <Route element={<PublicLayout />}>
                <Route path="/" element={<HomePage />} />
                <Route path="/venues" element={<Navigate to="/#venues" replace />} />
                <Route path="/venues/:id" element={<VenueDetailsPage />} />
                <Route path="/features" element={<Navigate to="/#features" replace />} />
                <Route path="/about" element={<Navigate to="/#about" replace />} />
                <Route path="/contact" element={<Navigate to="/#contact" replace />} />
              </Route>

              {/* Auth & Error Routes */}
              <Route path="/login" element={<LoginPage />} />
              <Route path="/login/student" element={<Navigate to="/login" replace />} />
              <Route path="/login/faculty" element={<Navigate to="/login" replace />} />
              <Route path="/login/admin" element={<Navigate to="/login" replace />} />
              <Route path="/login/superadmin" element={<SuperAdminLoginPage />} />
              <Route path="/forgot-password" element={<ForgotPasswordPage />} />
              <Route path="/unauthorized" element={<UnauthorizedPage />} />

              {/* Student Portal (Read-Only Allocations) */}
              <Route
                path="/student"
                element={
                  <ProtectedRoute allowedRole="student">
                    <StudentLayout />
                  </ProtectedRoute>
                }
              >
                <Route index element={<StudentOverviewPage />} />
                <Route path="allocations" element={<StudentAllocationsPage />} />
                <Route path="schedule" element={<StudentSchedulePage />} />
                <Route path="notifications" element={<NotificationsView />} />
                <Route path="profile" element={<ProfileView />} />
                <Route path="help" element={<HelpSupportView />} />
                {/* Redirect legacy booking routes to read-only student overview */}
                <Route path="venues" element={<Navigate to="/student" replace />} />
                <Route path="calendar" element={<Navigate to="/student/schedule" replace />} />
                <Route path="book" element={<Navigate to="/student" replace />} />
                <Route path="bookings" element={<Navigate to="/student/allocations" replace />} />
                <Route path="events" element={<Navigate to="/student/allocations" replace />} />
                <Route path="issues" element={<Navigate to="/student" replace />} />
              </Route>

              {/* Faculty Portal */}
              <Route
                path="/faculty"
                element={
                  <ProtectedRoute allowedRole="faculty">
                    <FacultyLayout />
                  </ProtectedRoute>
                }
              >
                <Route index element={<FacultyOverviewPage />} />
                <Route path="venues" element={<VenueExplorerView bookPath="/faculty/book" />} />
                <Route path="calendar" element={<Navigate to="/faculty/schedule" replace />} />
                <Route path="schedule" element={<FacultySchedulePage />} />
                <Route path="book" element={<FacultyBookVenuePage />} />
                <Route path="bookings" element={<FacultyMyBookingsPage />} />
                <Route path="allocations" element={<FacultyStudentAllocationsPage />} />
                <Route path="attendance" element={<AttendanceView title="Event Attendance" />} />
                <Route path="student-notifications" element={<FacultyStudentNotificationsPage />} />
                <Route path="complaints" element={<FacultyMyComplaintsPage />} />
                <Route path="complaints/new" element={<FacultyRaiseComplaintPage />} />
                <Route path="student-requests" element={<Navigate to="/faculty" replace />} />
                <Route path="department-bookings" element={<Navigate to="/faculty/allocations" replace />} />
                <Route path="events" element={<FacultyEventManagementPage />} />
                <Route path="maintenance" element={<Navigate to="/faculty/complaints/new" replace />} />
                <Route path="notifications" element={<Navigate to="/faculty/student-notifications" replace />} />
                <Route path="profile" element={<ProfileView />} />
                <Route path="help" element={<HelpSupportView />} />
              </Route>

              {/* Admin Portal */}
              <Route
                path="/admin"
                element={
                  <ProtectedRoute allowedRole="admin">
                    <AdminLayout />
                  </ProtectedRoute>
                }
              >
                <Route index element={<AdminOverviewPage />} />
                <Route path="requests" element={<AdminBookingRequestsPage />} />
                <Route path="calendar" element={<AdminMasterSchedulePage />} />
                <Route path="conflicts" element={<AdminConflictsPage />} />
                <Route path="venues" element={<VenueManagementView />} />
                <Route path="students" element={<AdminStudentManagementPage />} />
                <Route path="attendance" element={<AttendanceView title="Campus Attendance Monitor" isAdminView />} />
                <Route path="faculty" element={<AdminFacultyManagementPage />} />
                <Route path="departments" element={<SuperAdminDepartmentsPage />} />
                <Route path="equipment" element={<EquipmentView />} />
                <Route path="maintenance" element={<MaintenanceView title="Technical Complaints" canManageTickets />} />
                <Route path="maintenance-schedule" element={<AdminMaintenanceSchedulePage />} />
                <Route path="notifications" element={<NotificationsView />} />
                <Route path="analytics" element={<AnalyticsView />} />
                <Route path="activity-logs" element={<AdminActivityLogsPage />} />
                <Route path="profile" element={<ProfileView />} />
                <Route path="all-bookings" element={<AdminAllBookingsPage />} />
                <Route path="events" element={<FacultyEventManagementPage />} />
                <Route path="users" element={<AdminUserVerificationPage />} />
                <Route path="announcements" element={<AnnouncementsView />} />
                <Route path="settings" element={<SuperAdminSettingsPage />} />
              </Route>

              {/* Super Admin Portal */}
              <Route
                path="/superadmin"
                element={
                  <ProtectedRoute allowedRole="superadmin">
                    <SuperAdminLayout />
                  </ProtectedRoute>
                }
              >
                <Route index element={<SuperAdminOverviewPage />} />
                <Route path="campus" element={<SuperAdminCampusManagementPage />} />
                <Route path="departments" element={<SuperAdminDepartmentsPage />} />
                <Route path="students" element={<AdminStudentManagementPage />} />
                <Route path="attendance" element={<AttendanceView title="Campus Attendance Monitor" isAdminView />} />
                <Route path="faculty" element={<AdminFacultyManagementPage />} />
                <Route path="users" element={<SuperAdminUserManagementPage />} />
                <Route path="admins" element={<SuperAdminAdminManagementPage />} />
                <Route path="permissions" element={<SuperAdminPermissionsPage />} />
                <Route path="venues" element={<VenueManagementView />} />
                <Route path="bookings" element={<SuperAdminAllBookingsPage />} />
                <Route path="calendar" element={<AdminMasterSchedulePage />} />
                <Route path="conflicts" element={<AdminConflictsPage />} />
                <Route path="complaints" element={<MaintenanceView title="Technical Complaints" canManageTickets />} />
                <Route path="maintenance" element={<MaintenanceView title="Maintenance Management" canManageTickets />} />
                <Route path="analytics" element={<AnalyticsView title="Institution Reports & Analytics" />} />
                <Route path="audit-logs" element={<SuperAdminAuditLogsPage />} />
                <Route path="security" element={<SuperAdminSecurityPage />} />
                <Route path="backup" element={<SuperAdminBackupPage />} />
                <Route path="announcements" element={<AnnouncementsView />} />
                <Route path="notifications" element={<NotificationsView />} />
                <Route path="settings" element={<SuperAdminSettingsPage />} />
                <Route path="profile" element={<ProfileView />} />
              </Route>

              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </BrowserRouter>
        </ToastProvider>
      </CampusDataProvider>
    </AuthProvider>
  );
};

export default App;
