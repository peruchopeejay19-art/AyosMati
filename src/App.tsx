import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './components/common/Toast';
import { ProtectedRoute } from './routes/ProtectedRoute';

// Layouts
import { PublicLayout } from './components/layout/PublicLayout';
import { CustomerLayout } from './components/layout/CustomerLayout';
import { TechnicianLayout } from './components/layout/TechnicianLayout';
import { AdminLayout } from './components/layout/AdminLayout';

// Public Pages
import { HomePage } from './pages/public/HomePage';
import { ServicesPage } from './pages/public/ServicesPage';
import { HowItWorksPage } from './pages/public/HowItWorksPage';
import { AboutUsPage } from './pages/public/AboutUsPage';
import { ContactPage } from './pages/public/ContactPage';
import { RequestRepairPage } from './pages/public/RequestRepairPage';
import { PublicTrackPage } from './pages/public/PublicTrackPage';

// Auth Pages
import { SignInPage } from './pages/auth/SignInPage';
import { RegisterPage } from './pages/auth/RegisterPage';
import { ForgotPasswordPage } from './pages/auth/ForgotPasswordPage';
import { ResetPasswordPage } from './pages/auth/ResetPasswordPage';
import { TechnicianSignInPage } from './pages/auth/TechnicianSignInPage';
import { TechnicianRegisterPage } from './pages/auth/TechnicianRegisterPage';

// Customer Pages
import { CustomerDashboardPage } from './pages/customer/CustomerDashboardPage';
import { MyRequestsPage } from './pages/customer/MyRequestsPage';
import { CustomerNotificationsPage } from './pages/customer/CustomerNotificationsPage';
import { CustomerProfilePage } from './pages/customer/CustomerProfilePage';

// Technician Pages
import { TechnicianDashboardPage } from './pages/technician/TechnicianDashboardPage';
import { IncomingRequestsPage } from './pages/technician/IncomingRequestsPage';
import { MyRepairsPage } from './pages/technician/MyRepairsPage';
import { RepairDetailsPage } from './pages/technician/RepairDetailsPage';
import { CompletedRecordsPage } from './pages/technician/CompletedRecordsPage';
import { TechnicianSchedulePage } from './pages/technician/TechnicianSchedulePage';
import { TechnicianAccountPage } from './pages/technician/TechnicianAccountPage';

// Admin Pages
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { RequestManagementPage } from './pages/admin/RequestManagementPage';
import { CustomerManagementPage } from './pages/admin/CustomerManagementPage';
import { TechnicianManagementPage } from './pages/admin/TechnicianManagementPage';
import { ServiceManagementPage } from './pages/admin/ServiceManagementPage';
import { ScheduleManagementPage } from './pages/admin/ScheduleManagementPage';
import { BusinessInsightsPage } from './pages/admin/BusinessInsightsPage';
import { SystemUpdatesPage } from './pages/admin/SystemUpdatesPage';
import { ActivityLogPage } from './pages/admin/ActivityLogPage';
import { SystemConfigurationPage } from './pages/admin/SystemConfigurationPage';

export const App: React.FC = () => {
  return (
    <AuthProvider>
      <ToastProvider>
        <BrowserRouter>
          <Routes>
            {/* Public Website */}
            <Route element={<PublicLayout />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/services" element={<ServicesPage />} />
              <Route path="/how-it-works" element={<HowItWorksPage />} />
              <Route path="/about" element={<AboutUsPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/request-repair" element={<RequestRepairPage />} />
              <Route path="/track" element={<PublicTrackPage />} />
            </Route>

            {/* Authentication */}
            <Route path="/login" element={<SignInPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/reset-password" element={<ResetPasswordPage />} />
            <Route path="/technician/login" element={<TechnicianSignInPage />} />
            <Route path="/technician/register" element={<TechnicianRegisterPage />} />

            {/* Customer Protected Portal */}
            <Route
              path="/customer"
              element={
                <ProtectedRoute allowedRoles={['customer']}>
                  <CustomerLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<Navigate to="/customer/dashboard" replace />} />
              <Route path="dashboard" element={<CustomerDashboardPage />} />
              <Route path="requests" element={<MyRequestsPage />} />
              <Route path="track" element={<PublicTrackPage />} />
              <Route path="notifications" element={<CustomerNotificationsPage />} />
              <Route path="profile" element={<CustomerProfilePage />} />
            </Route>

            {/* Technician Protected Portal */}
            <Route
              path="/technician"
              element={
                <ProtectedRoute allowedRoles={['technician']}>
                  <TechnicianLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<Navigate to="/technician/dashboard" replace />} />
              <Route path="dashboard" element={<TechnicianDashboardPage />} />
              <Route path="incoming" element={<IncomingRequestsPage />} />
              <Route path="repairs" element={<MyRepairsPage />} />
              <Route path="repairs/:ticketId" element={<RepairDetailsPage />} />
              <Route path="completed" element={<CompletedRecordsPage />} />
              <Route path="schedule" element={<TechnicianSchedulePage />} />
              <Route path="account" element={<TechnicianAccountPage />} />
            </Route>

            {/* Admin Protected Portal */}
            <Route
              path="/admin"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <AdminLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<Navigate to="/admin/dashboard" replace />} />
              <Route path="dashboard" element={<AdminDashboardPage />} />
              <Route path="requests" element={<RequestManagementPage />} />
              <Route path="customers" element={<CustomerManagementPage />} />
              <Route path="technicians" element={<TechnicianManagementPage />} />
              <Route path="services" element={<ServiceManagementPage />} />
              <Route path="schedules" element={<ScheduleManagementPage />} />
              <Route path="insights" element={<BusinessInsightsPage />} />
              <Route path="updates" element={<SystemUpdatesPage />} />
              <Route path="activity-log" element={<ActivityLogPage />} />
              <Route path="settings" element={<SystemConfigurationPage />} />
            </Route>

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </ToastProvider>
    </AuthProvider>
  );
};

export default App;
