import { lazy, Suspense } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { useLanguage } from './context/LanguageContext';
import { AuthProvider } from './context/AuthContext';
import { ROLES } from './constants/campus';
import { GuestOnlyRoute, ProtectedRoute } from './components/ProtectedRoute';
import AnimatedBackground from './components/AnimatedBackground';

const LandingPage = lazy(() => import('./pages/LandingPage'));
const LoginPage = lazy(() => import('./pages/LoginPage'));
const RegisterPage = lazy(() => import('./pages/RegisterPage'));
const StudentDashboard = lazy(() => import('./pages/StudentDashboard'));
const StaffDashboard = lazy(() => import('./pages/StaffDashboard'));
const HodDashboard = lazy(() => import('./pages/HodDashboard'));
const AdminDashboard = lazy(() => import('./pages/AdminDashboard'));
const DirectorDashboard = lazy(() => import('./pages/DirectorDashboard'));
const HelpPage = lazy(() => import('./pages/HelpPage'));
const ProfilePage = lazy(() => import('./pages/ProfilePage'));

function RouteFallback() {
  const { t } = useLanguage();

  return (
    <main className="flex min-h-screen items-center justify-center bg-transparent px-4 text-sm font-medium text-[#64748B]">
      <span className="animate-pulse">{t('Loading...')}</span>
    </main>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AnimatedBackground />
      <div className="relative z-10 min-h-screen">
        <BrowserRouter>
          <Suspense fallback={<RouteFallback />}>
          <Routes>
            <Route path="/" element={<LandingPage />} />

            <Route
              path="/login"
              element={
                <GuestOnlyRoute>
                  <LoginPage />
                </GuestOnlyRoute>
              }
            />

            <Route
              path="/register"
              element={
                <GuestOnlyRoute>
                  <RegisterPage />
                </GuestOnlyRoute>
              }
            />

            <Route
              path="/student"
              element={
                <ProtectedRoute allowedRoles={[ROLES.STUDENT]}>
                  <StudentDashboard />
                </ProtectedRoute>
              }
            />

            <Route
              path="/staff"
              element={
                <ProtectedRoute allowedRoles={[ROLES.STAFF]}>
                  <StaffDashboard />
                </ProtectedRoute>
              }
            />

            <Route
              path="/hod"
              element={
                <ProtectedRoute allowedRoles={[ROLES.HOD]}>
                  <HodDashboard />
                </ProtectedRoute>
              }
            />

            <Route
              path="/admin"
              element={
                <ProtectedRoute allowedRoles={[ROLES.ADMIN, ROLES.DIRECTOR]}>
                  <AdminDashboard />
                </ProtectedRoute>
              }
            />

            <Route
              path="/director"
              element={
                <ProtectedRoute allowedRoles={[ROLES.DIRECTOR, ROLES.ADMIN]}>
                  <DirectorDashboard />
                </ProtectedRoute>
              }
            />

            <Route
              path="/help"
              element={
                <ProtectedRoute>
                  <HelpPage />
                </ProtectedRoute>
              }
            />

            <Route
              path="/profile"
              element={
                <ProtectedRoute>
                  <ProfilePage />
                </ProtectedRoute>
              }
            />

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </BrowserRouter>
      </div>
    </AuthProvider>
  );
}
