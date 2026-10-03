import { createBrowserRouter } from 'react-router-dom';
import { RootLayout } from '../layouts/RootLayout';
import { LandingPage } from '../features/landing/LandingPage';
import { LoginPage } from '../features/auth/pages/LoginPage';
import { RegisterPage } from '../features/auth/pages/RegisterPage';
import { VerifyEmailPage } from '../features/auth/pages/VerifyEmailPage';
import { ForgotPasswordPage } from '../features/auth/pages/ForgotPasswordPage';
import { ResetPasswordPage } from '../features/auth/pages/ResetPasswordPage';
import { UnauthorizedPage } from '../features/auth/pages/UnauthorizedPage';
import { ProtectedRoute } from '../components/guard/ProtectedRoute';
import { RoleGuard } from '../components/guard/RoleGuard';
import { StudentPortal } from '../features/dashboard/StudentPortal';
import { FacultyPortal } from '../features/dashboard/FacultyPortal';
import { AdminPortal } from '../features/dashboard/AdminPortal';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <RootLayout />,
    children: [
      {
        index: true,
        element: <LandingPage />,
      },
    ],
  },
  {
    path: '/login',
    element: <LoginPage />,
  },
  {
    path: '/register',
    element: <RegisterPage />,
  },
  {
    path: '/verify-email',
    element: <VerifyEmailPage />,
  },
  {
    path: '/forgot-password',
    element: <ForgotPasswordPage />,
  },
  {
    path: '/reset-password',
    element: <ResetPasswordPage />,
  },
  {
    path: '/unauthorized',
    element: <UnauthorizedPage />,
  },
  {
    path: '/student/dashboard',
    element: (
      <ProtectedRoute>
        <RoleGuard allowedRoles={['STUDENT']}>
          <StudentPortal />
        </RoleGuard>
      </ProtectedRoute>
    ),
  },
  {
    path: '/faculty/dashboard',
    element: (
      <ProtectedRoute>
        <RoleGuard allowedRoles={['FACULTY']}>
          <FacultyPortal />
        </RoleGuard>
      </ProtectedRoute>
    ),
  },
  {
    path: '/admin/dashboard',
    element: (
      <ProtectedRoute>
        <RoleGuard allowedRoles={['ADMIN']}>
          <AdminPortal />
        </RoleGuard>
      </ProtectedRoute>
    ),
  },
  {
    path: '*',
    element: (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-6 text-center text-white">
        <div className="w-16 h-16 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-500 mb-4 font-mono text-xl">
          404
        </div>
        <h2 className="text-2xl font-bold mb-2">Page Not Found</h2>
        <p className="text-slate-400 text-sm mb-6 max-w-sm">
          The requested page does not exist or has been relocated.
        </p>
        <a
          href="/"
          className="inline-flex items-center justify-center text-xs font-semibold px-4 py-2.5 rounded-xl bg-indigo-600 text-white hover:bg-indigo-500 transition shadow-lg shadow-indigo-600/30"
        >
          Return Home
        </a>
      </div>
    ),
  },
]);
