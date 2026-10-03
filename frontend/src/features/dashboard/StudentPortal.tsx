import React, { useState } from 'react';
import { useAuthStore } from '../auth/store/auth.store';
import { Shield, User, GraduationCap, Key, LogOut, ShieldAlert, CheckCircle2, MessageSquareText, ShieldCheck } from 'lucide-react';
import { ChangePasswordModal } from '../auth/components/ChangePasswordModal';
import { ComplaintDashboardView } from '../complaint/ComplaintDashboardView';

export const StudentPortal: React.FC = () => {
  const { user, logout, logoutAll } = useAuthStore();
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'grievances' | 'security'>('grievances');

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
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Navigation / Header */}
        <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl backdrop-blur-xl">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-indigo-600 flex items-center justify-center text-white shadow-lg shadow-indigo-600/30">
              <GraduationCap className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-bold text-white">Student Portal</h1>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 uppercase tracking-wider">
                  Verified Student
                </span>
              </div>
              <p className="text-xs text-slate-400">Welcome back, {user?.firstName} {user?.lastName}</p>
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

        {/* Tab Navigation */}
        <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
          <button
            onClick={() => setActiveTab('grievances')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
              activeTab === 'grievances'
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20'
                : 'text-slate-400 hover:text-white hover:bg-slate-900 border border-transparent'
            }`}
          >
            <MessageSquareText className="w-4 h-4" />
            Grievances & Suggestions
          </button>
          <button
            onClick={() => setActiveTab('security')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
              activeTab === 'security'
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20'
                : 'text-slate-400 hover:text-white hover:bg-slate-900 border border-transparent'
            }`}
          >
            <ShieldCheck className="w-4 h-4" />
            Profile & Security
          </button>
        </div>

        {/* Tab Contents */}
        {activeTab === 'grievances' && (
          <div className="pt-2">
            <ComplaintDashboardView isAdmin={false} />
          </div>
        )}

        {activeTab === 'security' && (
          <div className="space-y-6">
            {/* Security & Profile Information Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Identity Card */}
              <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-lg">
                <div className="flex items-center gap-3 mb-4">
                  <User className="w-5 h-5 text-indigo-400" />
                  <h2 className="text-sm font-bold text-white uppercase tracking-wider">Student Profile</h2>
                </div>
                <div className="space-y-3 text-xs">
                  <div>
                    <span className="text-slate-500 block">Full Name</span>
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

              {/* Session & Device Security */}
              <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-lg">
                <div className="flex items-center gap-3 mb-4">
                  <Shield className="w-5 h-5 text-indigo-400" />
                  <h2 className="text-sm font-bold text-white uppercase tracking-wider">Session Security</h2>
                </div>
                <div className="space-y-3 text-xs">
                  <div>
                    <span className="text-slate-500 block">Active Token</span>
                    <span className="text-emerald-400 font-mono">HMAC-SHA256 Signed</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Refresh Token Rotation</span>
                    <span className="text-slate-300">Enabled (Automatic RTR)</span>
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

              {/* Privacy Shield Info */}
              <div className="bg-gradient-to-br from-indigo-950/40 to-slate-900 border border-indigo-500/20 rounded-3xl p-6 shadow-lg flex flex-col justify-between">
                <div>
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-indigo-500/10 text-indigo-400 text-[10px] font-bold uppercase mb-3">
                    Campus Care USP
                  </div>
                  <h3 className="text-sm font-bold text-white mb-2">Anonymous Grievance Shield</h3>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    When you submit an anonymous grievance, your name and identity are completely concealed from all staff and administrators handling your ticket.
                  </p>
                </div>
              </div>
            </div>

            {/* Granular Permissions Preview */}
            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-lg">
              <h2 className="text-sm font-bold text-white uppercase tracking-wider mb-4">Active RBAC Permissions</h2>
              <div className="flex flex-wrap gap-2">
                {user?.permissions && user.permissions.length > 0 ? (
                  user.permissions.map((perm) => (
                    <span
                      key={perm}
                      className="px-3 py-1 rounded-lg bg-slate-950 border border-slate-800 text-[11px] font-mono text-slate-300"
                    >
                      {perm}
                    </span>
                  ))
                ) : (
                  <span className="text-xs text-slate-500">Standard Student Permissions Assigned</span>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      <ChangePasswordModal
        isOpen={showPasswordModal}
        onClose={() => setShowPasswordModal(false)}
      />
    </div>
  );
};

