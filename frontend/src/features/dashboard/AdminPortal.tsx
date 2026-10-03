import React, { useState } from 'react';
import { useAuthStore } from '../auth/store/auth.store';
import { AppShell } from '../../layouts/AppShell';
import { AdminAnalyticsDashboardView } from '../admin/AdminAnalyticsDashboardView';
import { ComplaintDashboardView } from '../complaint/ComplaintDashboardView';
import { AdminUserManagementView } from '../admin/AdminUserManagementView';
import { AdminAcademicStructureView } from '../admin/AdminAcademicStructureView';
import { NoticeBoardView } from '../notices/NoticeBoardView';
import { EventsView } from '../events/EventsView';
import { TimetableCalendarView } from '../academic/TimetableCalendarView';
import { DocumentsView } from '../documents/DocumentsView';
import { KeyRound, Lock, ShieldAlert, CheckCircle2, QrCode } from 'lucide-react';
import { authApiService } from '../auth/services/auth.service';
import type { TotpSetupResponseData } from '../../types/auth.types';

export const AdminPortal: React.FC = () => {
  const { user, setUser, logoutAll } = useAuthStore();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [actionLoading, setActionLoading] = useState(false);

  // 2FA Setup State
  const [totpData, setTotpData] = useState<TotpSetupResponseData | null>(null);
  const [totpCode, setTotpCode] = useState('');
  const [totpLoading, setTotpLoading] = useState(false);
  const [totpError, setTotpError] = useState<string | null>(null);
  const [totpSuccess, setTotpSuccess] = useState<string | null>(null);

  const handleLogoutAll = async () => {
    setActionLoading(true);
    await logoutAll();
  };

  const handleStartTotpSetup = async () => {
    setTotpError(null);
    setTotpLoading(true);
    try {
      const response = await authApiService.setupTotp();
      if (response.success && response.data) {
        setTotpData(response.data);
      } else {
        setTotpError('Failed to initiate 2FA setup.');
      }
    } catch (err: any) {
      setTotpError(err.response?.data?.message || 'Error generating TOTP secret.');
    } finally {
      setTotpLoading(false);
    }
  };

  const handleConfirmTotp = async (e: React.FormEvent) => {
    e.preventDefault();
    setTotpError(null);
    setTotpLoading(true);
    try {
      const response = await authApiService.enableTotp(totpCode.trim());
      if (response.success) {
        setTotpSuccess('2FA successfully enabled! All future admin logins will require a TOTP code.');
        if (user) {
          setUser({ ...user, is2faEnabled: true });
        }
        setTimeout(() => {
          setTotpData(null);
          setTotpSuccess(null);
        }, 2000);
      } else {
        setTotpError(response.message || 'Invalid TOTP code.');
      }
    } catch (err: any) {
      setTotpError(err.response?.data?.message || 'Verification failed. Please check the code.');
    } finally {
      setTotpLoading(false);
    }
  };

  return (
    <AppShell activeTab={activeTab} onTabChange={setActiveTab}>
      {activeTab === 'dashboard' && <AdminAnalyticsDashboardView onNavigate={setActiveTab} />}
      {activeTab === 'complaints' && <ComplaintDashboardView isAdmin={true} />}
      {activeTab === 'users' && <AdminUserManagementView />}
      {activeTab === 'departments' && <AdminAcademicStructureView />}
      {activeTab === 'notices' && <NoticeBoardView isAdmin={true} />}
      {activeTab === 'events' && <EventsView isAdmin={true} />}
      {activeTab === 'timetable' && <TimetableCalendarView isAdmin={true} />}
      {activeTab === 'documents' && <DocumentsView />}

      {activeTab === 'security' && (
        <div className="space-y-6">
          {/* 2FA & Security Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Admin 2FA Management */}
            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-lg">
              <div className="flex items-center gap-3 mb-4">
                <KeyRound className="w-5 h-5 text-amber-400" />
                <h2 className="text-sm font-bold text-white uppercase tracking-wider">
                  Two-Factor Authentication
                </h2>
              </div>
              <div className="space-y-3 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">TOTP (RFC 6238)</span>
                  <span
                    className={`font-semibold ${
                      user?.is2faEnabled ? 'text-emerald-400' : 'text-amber-400'
                    }`}
                  >
                    {user?.is2faEnabled ? 'ACTIVE / ENFORCED' : 'SETUP REQUIRED'}
                  </span>
                </div>
                <p className="text-slate-400 text-[11px] leading-relaxed">
                  Admins require Google Authenticator or compatible RFC 6238 TOTP apps for
                  privileged access.
                </p>
                {!user?.is2faEnabled && !totpData && (
                  <button
                    onClick={handleStartTotpSetup}
                    disabled={totpLoading}
                    className="w-full mt-2 py-2 px-3 rounded-xl bg-amber-600 hover:bg-amber-500 text-slate-950 font-semibold text-xs transition-colors shadow-lg shadow-amber-600/20 flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <QrCode className="w-3.5 h-3.5" />
                    Enroll Authenticator
                  </button>
                )}
              </div>
            </div>

            {/* Session Invalidation */}
            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-lg">
              <div className="flex items-center gap-3 mb-4">
                <Lock className="w-5 h-5 text-amber-400" />
                <h2 className="text-sm font-bold text-white uppercase tracking-wider">
                  Session Security
                </h2>
              </div>
              <div className="space-y-3 text-xs">
                <div>
                  <span className="text-slate-500 block">Status</span>
                  <div className="flex items-center gap-1.5 text-emerald-400 font-semibold mt-0.5">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>{user?.accountStatus}</span>
                  </div>
                </div>
                <p className="text-slate-400 text-[11px]">
                  Immediately terminate all active administrative refresh tokens across all
                  browsers.
                </p>
                <div className="pt-1">
                  <button
                    onClick={handleLogoutAll}
                    disabled={actionLoading}
                    className="w-full py-2 px-3 rounded-xl border border-rose-500/20 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 text-xs font-medium transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <ShieldAlert className="w-3.5 h-3.5" />
                    Revoke All Admin Sessions
                  </button>
                </div>
              </div>
            </div>

            {/* Audit Foundation */}
            <div className="bg-gradient-to-br from-amber-950/40 to-slate-900 border border-amber-500/20 rounded-3xl p-6 shadow-lg flex flex-col justify-between">
              <div>
                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-500/10 text-amber-400 text-[10px] font-bold uppercase mb-3">
                  Enterprise Audit
                </div>
                <h3 className="text-sm font-bold text-white mb-2">Audit Logging Active</h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  All logins, password resets, session revocations, and administrative triage
                  actions are persistently recorded to MySQL `audit_logs`.
                </p>
              </div>
            </div>
          </div>

          {/* 2FA Enrollment Box */}
          {totpData && (
            <div className="bg-slate-900 border border-amber-500/30 rounded-3xl p-6 sm:p-8 shadow-2xl">
              <h3 className="text-base font-bold text-white mb-1">
                Set Up Two-Factor Authentication
              </h3>
              <p className="text-xs text-slate-400 mb-6">
                Scan this URI or manually enter the key into Google Authenticator or Authy, then
                enter the 6-digit confirmation code.
              </p>

              {totpError && (
                <div className="mb-4 p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs">
                  {totpError}
                </div>
              )}

              {totpSuccess && (
                <div className="mb-4 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs">
                  {totpSuccess}
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
                <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-2">
                  <span className="text-[11px] text-slate-500 block uppercase tracking-wider font-semibold">
                    Manual Setup Key
                  </span>
                  <code className="text-sm font-mono text-amber-300 block select-all break-all">
                    {totpData.manualEntryKey}
                  </code>
                  <span className="text-[10px] text-slate-600 block">
                    Type: TOTP SHA-1 (6 digits, 30s period)
                  </span>
                </div>

                <form onSubmit={handleConfirmTotp} className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                      Enter 6-Digit Code from App
                    </label>
                    <input
                      type="text"
                      maxLength={6}
                      required
                      value={totpCode}
                      onChange={(e) => setTotpCode(e.target.value.replace(/\D/g, ''))}
                      placeholder="123456"
                      className="w-full text-center tracking-widest font-mono text-lg py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-amber-500"
                    />
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setTotpData(null)}
                      className="flex-1 py-2 px-3 rounded-xl border border-slate-800 text-slate-400 hover:bg-slate-800 text-xs font-medium"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={totpLoading || totpCode.length !== 6}
                      className="flex-1 py-2 px-3 rounded-xl bg-amber-600 hover:bg-amber-500 text-slate-950 font-bold text-xs shadow-lg shadow-amber-600/20 disabled:opacity-50"
                    >
                      {totpLoading ? 'Enabling...' : 'Confirm & Enable 2FA'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* Admin Permissions */}
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-lg">
            <h2 className="text-sm font-bold text-white uppercase tracking-wider mb-4">
              Super Administrator Permissions
            </h2>
            <div className="flex flex-wrap gap-2">
              {user?.permissions && user.permissions.length > 0 ? (
                user.permissions.map((perm) => (
                  <span
                    key={perm}
                    className="px-3 py-1 rounded-lg bg-slate-950 border border-slate-800 text-[11px] font-mono text-amber-300"
                  >
                    {perm}
                  </span>
                ))
              ) : (
                <span className="text-xs text-slate-500">Root Permissions Assigned</span>
              )}
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
};
