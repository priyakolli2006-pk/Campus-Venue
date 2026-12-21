import React from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AuthProvider } from '@/context/AuthContext';
import { CampusDataProvider } from '@/context/CampusDataContext';
import { ToastProvider } from '@/components/common/ToastContext';
import { ProtectedRoute } from '@/components/auth/ProtectedRoute';

// Public Layout & Pages
import { PublicLayout } from '@/layouts/PublicLayout';
import { HomePage } from '@/pages/public/HomePage';
import { VenuesPage } from '@/pages/public/VenuesPage';
import { VenueDetailsPage } from '@/pages/public/VenueDetailsPage';
import { FeaturesPage } from '@/pages/public/FeaturesPage';
import { AboutPage } from '@/pages/public/AboutPage';
import { ContactPage } from '@/pages/public/ContactPage';

// Auth & Error Pages
import { LoginPage } from '@/pages/auth/LoginPage';
import { ForgotPasswordPage } from '@/pages/auth/ForgotPasswordPage';
import { UnauthorizedPage } from '@/pages/auth/UnauthorizedPage';
import { NotFoundPage } from '@/pages/auth/NotFoundPage';

// Shared Workflow Views
import { VenueExplorerView } from '@/components/shared/VenueExplorerView';
import { AvailabilityCalendarView } from '@/components/shared/AvailabilityCalendarView';
import { BookingFormView } from '@/components/shared/BookingFormView';
import { NotificationsView } from '@/components/shared/NotificationsView';
import { ProfileView } from '@/components/shared/ProfileView';
import { AnalyticsView } from '@/components/shared/AnalyticsView';
import { ConflictsView } from '@/components/shared/ConflictsView';
import { VenueManagementView } from '@/components/shared/VenueManagementView';
import { EquipmentView } from '@/components/shared/EquipmentView';
import { MaintenanceView } from '@/components/shared/MaintenanceView';
import { HelpSupportView } from '@/components/shared/HelpSupportView';
import { AnnouncementsView } from '@/components/shared/AnnouncementsView';

// Student Pages
import {
  StudentLayout,
  StudentMyBookingsPage,
  StudentOverviewPage,
  StudentUpcomingEventsPage,
} from '@/pages/student/StudentDashboard';

// Faculty Pages
import {
  FacultyDepartmentBookingsPage,
  FacultyEventManagementPage,
  FacultyLayout,
  FacultyMyBookingsPage,
  FacultyOverviewPage,
  FacultyStudentRequestsPage,
} from '@/pages/faculty/FacultyDashboard';

// Admin Pages
import {
  AdminAllBookingsPage,
  AdminBookingRequestsPage,
  AdminLayout,
  AdminOverviewPage,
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
              {/* Public Website */}
              <Route element={<PublicLayout />}>
                <Route path="/" element={<HomePage />} />
                <Route path="/venues" element={<VenuesPage />} />
                <Route path="/venues/:id" element={<VenueDetailsPage />} />
                <Route path="/features" element={<FeaturesPage />} />
                <Route path="/about" element={<AboutPage />} />
                <Route path="/contact" element={<ContactPage />} />
              </Route>

              {/* Auth & Error Routes */}
              <Route path="/login" element={<LoginPage />} />
              <Route path="/login/student" element={<LoginPage initialRole="student" />} />
              <Route path="/login/faculty" element={<LoginPage initialRole="faculty" />} />
              <Route path="/login/admin" element={<LoginPage initialRole="admin" />} />
              <Route path="/login/superadmin" element={<LoginPage initialRole="superadmin" />} />
              <Route path="/forgot-password" element={<ForgotPasswordPage />} />
              <Route path="/unauthorized" element={<UnauthorizedPage />} />

              {/* Student Portal */}
              <Route
                path="/student"
                element={
                  <ProtectedRoute allowedRole="student">
                    <StudentLayout />
                  </ProtectedRoute>
                }
              >
                <Route index element={<StudentOverviewPage />} />
                <Route path="venues" element={<VenueExplorerView bookPath="/student/book" />} />
                <Route path="calendar" element={<AvailabilityCalendarView />} />
                <Route path="book" element={<BookingFormView successRedirectPath="/student/bookings" />} />
                <Route path="bookings" element={<StudentMyBookingsPage />} />
                <Route path="events" element={<StudentUpcomingEventsPage />} />
                <Route path="issues" element={<MaintenanceView title="Report an Issue" />} />
                <Route path="notifications" element={<NotificationsView />} />
                <Route path="profile" element={<ProfileView />} />
                <Route path="help" element={<HelpSupportView />} />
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
                <Route path="calendar" element={<AvailabilityCalendarView />} />
                <Route path="book" element={<BookingFormView successRedirectPath="/faculty/bookings" />} />
                <Route path="bookings" element={<FacultyMyBookingsPage />} />
                <Route path="student-requests" element={<FacultyStudentRequestsPage />} />
                <Route path="department-bookings" element={<FacultyDepartmentBookingsPage />} />
                <Route path="events" element={<FacultyEventManagementPage />} />
                <Route path="maintenance" element={<MaintenanceView title="Report an Issue" />} />
                <Route path="notifications" element={<NotificationsView />} />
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
                <Route path="venues" element={<VenueManagementView />} />
                <Route path="requests" element={<AdminBookingRequestsPage />} />
                <Route path="all-bookings" element={<AdminAllBookingsPage />} />
                <Route path="calendar" element={<AvailabilityCalendarView title="Master Calendar" />} />
                <Route path="conflicts" element={<ConflictsView />} />
                <Route path="events" element={<FacultyEventManagementPage />} />
                <Route path="equipment" element={<EquipmentView />} />
                <Route path="maintenance" element={<MaintenanceView title="Maintenance Management" canManageTickets />} />
                <Route path="users" element={<AdminUserVerificationPage />} />
                <Route path="analytics" element={<AnalyticsView />} />
                <Route path="announcements" element={<AnnouncementsView />} />
                <Route path="notifications" element={<NotificationsView />} />
                <Route path="settings" element={<SuperAdminSettingsPage />} />
                <Route path="profile" element={<ProfileView />} />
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
                <Route path="users" element={<SuperAdminUserManagementPage />} />
                <Route path="admins" element={<SuperAdminAdminManagementPage />} />
                <Route path="permissions" element={<SuperAdminPermissionsPage />} />
                <Route path="venues" element={<VenueManagementView />} />
                <Route path="bookings" element={<SuperAdminAllBookingsPage />} />
                <Route path="calendar" element={<AvailabilityCalendarView title="Master Calendar" />} />
                <Route path="maintenance" element={<MaintenanceView title="Maintenance Monitoring" canManageTickets />} />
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
