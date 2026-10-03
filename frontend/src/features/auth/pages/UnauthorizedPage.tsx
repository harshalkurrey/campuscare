import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldAlert, ArrowLeft, Home } from 'lucide-react';
import { useAuthStore } from '../store/auth.store';

export const UnauthorizedPage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuthStore();

  const getDashboardPath = () => {
    if (!user) return '/login';
    switch (user.role) {
      case 'ADMIN':
        return '/admin/dashboard';
      case 'FACULTY':
        return '/faculty/dashboard';
      case 'STUDENT':
      default:
        return '/student/dashboard';
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center shadow-2xl backdrop-blur-xl">
        <div className="w-16 h-16 bg-rose-500/10 border border-rose-500/20 rounded-2xl flex items-center justify-center mx-auto mb-6 text-rose-500">
          <ShieldAlert className="w-8 h-8" />
        </div>

        <h1 className="text-2xl font-bold text-white mb-2">Access Restricted</h1>
        <p className="text-slate-400 text-sm mb-6">
          You do not have the required role privileges to access this secure resource. Your current role is{' '}
          <span className="font-semibold text-rose-400 uppercase tracking-wider">{user?.role || 'Guest'}</span>.
        </p>

        <div className="bg-slate-800/50 rounded-xl p-4 mb-6 border border-slate-700/50 text-left text-xs text-slate-400 space-y-1">
          <p><span className="text-slate-500">Resource Guard:</span> Strict RBAC Policy</p>
          <p><span className="text-slate-500">Account:</span> {user?.email || 'Unauthenticated'}</p>
          <p><span className="text-slate-500">Violation Logged:</span> Yes (Security Audit Triggered)</p>
        </div>

        <div className="flex gap-3">
          <button
            onClick={() => navigate(-1)}
            className="flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl border border-slate-700 hover:bg-slate-800 text-slate-300 font-medium text-sm transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Go Back
          </button>
          <button
            onClick={() => navigate(getDashboardPath())}
            className="flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-sm transition-colors shadow-lg shadow-indigo-600/30"
          >
            <Home className="w-4 h-4" />
            My Portal
          </button>
        </div>
      </div>
    </div>
  );
};
