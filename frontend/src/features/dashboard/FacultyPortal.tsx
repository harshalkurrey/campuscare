import React, { useState } from 'react';
import { useAuthStore } from '../auth/store/auth.store';
import { Shield, User, Briefcase, Key, LogOut, ShieldAlert, CheckCircle2 } from 'lucide-react';
import { ChangePasswordModal } from '../auth/components/ChangePasswordModal';

export const FacultyPortal: React.FC = () => {
  const { user, logout, logoutAll } = useAuthStore();
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  const handleLogout = async () => {
    setActionLoading(true);
    await logout();
  };

  const handleLogoutAll = async () => {
    setActionLoading(true);
    await logoutAll();
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-4 sm:p-6 lg:p-8">
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Navigation / Header */}
        <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl backdrop-blur-xl">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-sky-600 flex items-center justify-center text-white shadow-lg shadow-sky-600/30">
              <Briefcase className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-bold text-white">Faculty Portal</h1>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-sky-500/10 text-sky-400 border border-sky-500/20 uppercase tracking-wider">
                  Academic Staff
                </span>
              </div>
              <p className="text-xs text-slate-400">Prof. {user?.firstName} {user?.lastName}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowPasswordModal(true)}
              className="px-3.5 py-2 rounded-xl border border-slate-700 bg-slate-800/80 hover:bg-slate-800 text-xs font-medium text-slate-300 transition-colors flex items-center gap-1.5"
            >
              <Key className="w-3.5 h-3.5" />
              Change Password
            </button>
            <button
              onClick={handleLogout}
              disabled={actionLoading}
              className="px-3.5 py-2 rounded-xl bg-rose-600/10 hover:bg-rose-600/20 border border-rose-500/30 text-rose-400 text-xs font-medium transition-colors flex items-center gap-1.5"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sign Out
            </button>
          </div>
        </header>

        {/* Profile & Security */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-lg">
            <div className="flex items-center gap-3 mb-4">
              <User className="w-5 h-5 text-sky-400" />
              <h2 className="text-sm font-bold text-white uppercase tracking-wider">Faculty Information</h2>
            </div>
            <div className="space-y-3 text-xs">
              <div>
                <span className="text-slate-500 block">Name</span>
                <span className="text-white font-medium">{user?.firstName} {user?.lastName}</span>
              </div>
              <div>
                <span className="text-slate-500 block">Institutional Email</span>
                <span className="text-white font-mono">{user?.email}</span>
              </div>
              <div>
                <span className="text-slate-500 block">Account Status</span>
                <div className="flex items-center gap-1.5 text-emerald-400 font-semibold mt-0.5">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>{user?.accountStatus}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-lg">
            <div className="flex items-center gap-3 mb-4">
              <Shield className="w-5 h-5 text-sky-400" />
              <h2 className="text-sm font-bold text-white uppercase tracking-wider">Faculty Privileges</h2>
            </div>
            <div className="space-y-3 text-xs">
              <div>
                <span className="text-slate-500 block">Authorization Role</span>
                <span className="text-sky-400 font-bold uppercase">{user?.role}</span>
              </div>
              <div>
                <span className="text-slate-500 block">Session Management</span>
                <span className="text-slate-300">Protected Session Active</span>
              </div>
              <div className="pt-2">
                <button
                  onClick={handleLogoutAll}
                  disabled={actionLoading}
                  className="w-full py-2 px-3 rounded-xl border border-rose-500/20 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 text-xs font-medium transition-colors flex items-center justify-center gap-1.5"
                >
                  <ShieldAlert className="w-3.5 h-3.5" />
                  Sign Out From All Devices
                </button>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-sky-950/40 to-slate-900 border border-sky-500/20 rounded-3xl p-6 shadow-lg flex flex-col justify-between">
            <div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-sky-500/10 text-sky-400 text-[10px] font-bold uppercase mb-3">
                Prompt 5 Ready
              </div>
              <h3 className="text-sm font-bold text-white mb-2">Academic Authorization</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Faculty endpoints and role boundaries are securely verified. Course assignments, attendance marking, and grievance responses will follow in subsequent modules.
              </p>
            </div>
          </div>
        </div>

        {/* Permissions */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-lg">
          <h2 className="text-sm font-bold text-white uppercase tracking-wider mb-4">Faculty Permissions Granted</h2>
          <div className="flex flex-wrap gap-2">
            {user?.permissions && user.permissions.length > 0 ? (
              user.permissions.map((perm) => (
                <span
                  key={perm}
                  className="px-3 py-1 rounded-lg bg-slate-950 border border-slate-800 text-[11px] font-mono text-sky-300"
                >
                  {perm}
                </span>
              ))
            ) : (
              <span className="text-xs text-slate-500">Standard Faculty Privileges</span>
            )}
          </div>
        </div>
      </div>

      <ChangePasswordModal
        isOpen={showPasswordModal}
        onClose={() => setShowPasswordModal(false)}
      />
    </div>
  );
};
