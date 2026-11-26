import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ToastProvider } from './context/ToastContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { SocketProvider } from './context/SocketContext';
import { NotificationProvider } from './context/NotificationContext';
import { SettingsProvider } from './context/SettingsContext';
import { LanguageProvider } from './i18n/LanguageContext';
import { ThemeProvider } from './theme/ThemeContext';
import { ProtectedRoute, RoleRoute } from './components/ProtectedRoute';
import DashboardLayout from './layouts/DashboardLayout';
import { homeForRole } from './utils/constants';

import Login from './pages/Login';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import VerifyVisit from './pages/VerifyVisit';
import NotFound from './pages/NotFound';

import AdminDashboard from './pages/admin/Dashboard';
import Users from './pages/admin/Users';
import StaffManagement from './pages/admin/Staff';
import Departments from './pages/admin/Departments';
import Reports from './pages/admin/Reports';
import AuditLogs from './pages/admin/AuditLogs';
import Settings from './pages/admin/Settings';
import ActiveVisitors from './pages/admin/ActiveVisitors';

import ReceptionDashboard from './pages/reception/Dashboard';
import RegisterVisitor from './pages/reception/RegisterVisitor';
import CheckIn from './pages/reception/CheckIn';
import CheckOut from './pages/reception/CheckOut';
import PrintBadge from './pages/reception/PrintBadge';

import Visitors from './pages/shared/Visitors';
import VisitHistory from './pages/shared/VisitHistory';

import StaffDashboard from './pages/staff/Dashboard';
import Notifications from './pages/staff/Notifications';
import MyVisits from './pages/staff/MyVisits';
import MyProfile from './pages/staff/MyProfile';

import ChangePassword from './pages/account/ChangePassword';

const FRONT_DESK = ['ADMIN', 'RECEPTIONIST'];

function HomeRedirect() {
  const { user } = useAuth();
  return <Navigate to={user ? homeForRole(user.role) : '/login'} replace />;
}

export default function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <LanguageProvider>
          <SettingsProvider>
            <ToastProvider>
              <AuthProvider>
                <SocketProvider>
                  <NotificationProvider>
                    <Routes>
                <Route path="/login" element={<Login />} />
                <Route path="/forgot-password" element={<ForgotPassword />} />
                <Route path="/reset-password" element={<ResetPassword />} />
                <Route path="/verify" element={<VerifyVisit />} />
                <Route path="/verify/:reference" element={<VerifyVisit />} />

                <Route
                  element={
                    <ProtectedRoute>
                      <DashboardLayout />
                    </ProtectedRoute>
                  }
                >
                  <Route index element={<HomeRedirect />} />

                  <Route
                    path="/admin/dashboard"
                    element={
                      <RoleRoute roles={['ADMIN']}>
                        <AdminDashboard />
                      </RoleRoute>
                    }
                  />
                  <Route
                    path="/reception/dashboard"
                    element={
                      <RoleRoute roles={FRONT_DESK}>
                        <ReceptionDashboard />
                      </RoleRoute>
                    }
                  />
                  <Route
                    path="/staff/dashboard"
                    element={
                      <RoleRoute roles={['STAFF']}>
                        <StaffDashboard />
                      </RoleRoute>
                    }
                  />

                  <Route
                    path="/visitors/register"
                    element={
                      <RoleRoute roles={FRONT_DESK}>
                        <RegisterVisitor />
                      </RoleRoute>
                    }
                  />
                  <Route
                    path="/check-in"
                    element={
                      <RoleRoute roles={FRONT_DESK}>
                        <CheckIn />
                      </RoleRoute>
                    }
                  />
                  <Route
                    path="/reception/check-out"
                    element={
                      <RoleRoute roles={FRONT_DESK}>
                        <CheckOut />
                      </RoleRoute>
                    }
                  />
                  <Route
                    path="/active-visitors"
                    element={
                      <RoleRoute roles={FRONT_DESK}>
                        <ActiveVisitors />
                      </RoleRoute>
                    }
                  />
                  <Route
                    path="/visitors"
                    element={
                      <RoleRoute roles={FRONT_DESK}>
                        <Visitors />
                      </RoleRoute>
                    }
                  />
                  <Route
                    path="/visits"
                    element={
                      <RoleRoute roles={['ADMIN']}>
                        <VisitHistory
                          eyebrow="nav.records"
                          title="nav.allVisits"
                          description="visits.descriptionAll"
                          showExport
                        />
                      </RoleRoute>
                    }
                  />
                  <Route
                    path="/reception/history"
                    element={
                      <RoleRoute roles={FRONT_DESK}>
                        <VisitHistory
                          eyebrow="nav.frontDesk"
                          title="nav.visitorHistory"
                          description="visits.descriptionReception"
                        />
                      </RoleRoute>
                    }
                  />
                  <Route
                    path="/visits/:id/badge"
                    element={
                      <RoleRoute roles={['ADMIN', 'RECEPTIONIST', 'STAFF']}>
                        <PrintBadge />
                      </RoleRoute>
                    }
                  />

                  <Route
                    path="/reports"
                    element={
                      <RoleRoute roles={['ADMIN']}>
                        <Reports />
                      </RoleRoute>
                    }
                  />
                  <Route
                    path="/audit-logs"
                    element={
                      <RoleRoute roles={['ADMIN']}>
                        <AuditLogs />
                      </RoleRoute>
                    }
                  />
                  <Route
                    path="/users"
                    element={
                      <RoleRoute roles={['ADMIN']}>
                        <Users />
                      </RoleRoute>
                    }
                  />
                  <Route
                    path="/staff-management"
                    element={
                      <RoleRoute roles={['ADMIN']}>
                        <StaffManagement />
                      </RoleRoute>
                    }
                  />
                  <Route
                    path="/departments"
                    element={
                      <RoleRoute roles={['ADMIN']}>
                        <Departments />
                      </RoleRoute>
                    }
                  />
                  <Route
                    path="/settings"
                    element={
                      <RoleRoute roles={['ADMIN']}>
                        <Settings />
                      </RoleRoute>
                    }
                  />

                  <Route
                    path="/staff/notifications"
                    element={
                      <RoleRoute roles={['STAFF']}>
                        <Notifications />
                      </RoleRoute>
                    }
                  />
                  <Route
                    path="/staff/visits"
                    element={
                      <RoleRoute roles={['STAFF']}>
                        <MyVisits />
                      </RoleRoute>
                    }
                  />
                  <Route
                    path="/staff/profile"
                    element={
                      <RoleRoute roles={['STAFF']}>
                        <MyProfile />
                      </RoleRoute>
                    }
                  />

                  <Route path="/account/password" element={<ChangePassword />} />
                </Route>

                <Route path="*" element={<NotFound />} />
              </Routes>
                  </NotificationProvider>
                </SocketProvider>
              </AuthProvider>
            </ToastProvider>
          </SettingsProvider>
        </LanguageProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
}
