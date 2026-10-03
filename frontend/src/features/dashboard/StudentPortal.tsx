import React, { useState } from 'react';
import { useAuthStore } from '../auth/store/auth.store';
import { AppShell } from '../../layouts/AppShell';
import { StudentOverviewView } from './StudentOverviewView';
import { StudentAttendanceView } from '../attendance/StudentAttendanceView';
import { StudentAcademicsView } from '../academic/StudentAcademicsView';
import { StudentAssignmentsView } from '../academic/StudentAssignmentsView';
import { TimetableCalendarView } from '../academic/TimetableCalendarView';
import { NoticeBoardView } from '../notices/NoticeBoardView';
import { EventsView } from '../events/EventsView';
import { DocumentsView } from '../documents/DocumentsView';
import { ComplaintDashboardView } from '../complaint/ComplaintDashboardView';
import { Shield, User, CheckCircle2, ShieldAlert } from 'lucide-react';

export const StudentPortal: React.FC = () => {
  const { user, logoutAll } = useAuthStore();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [actionLoading, setActionLoading] = useState(false);

  const studentId = Number(user?.id) || 1;

  const handleLogoutAll = async () => {
    setActionLoading(true);
    await logoutAll();
  };

  return (
    <AppShell activeTab={activeTab} onTabChange={setActiveTab}>
      {activeTab === 'dashboard' && <StudentOverviewView onNavigate={setActiveTab} />}
      {activeTab === 'attendance' && <StudentAttendanceView studentId={studentId} />}
      {activeTab === 'academics' && <StudentAcademicsView studentId={studentId} />}
      {activeTab === 'assignments' && <StudentAssignmentsView studentId={studentId} />}
      {activeTab === 'timetable' && <TimetableCalendarView isAdmin={false} />}
      {activeTab === 'notices' && <NoticeBoardView isAdmin={false} />}
      {activeTab === 'events' && <EventsView isAdmin={false} />}
      {activeTab === 'documents' && <DocumentsView />}
      {activeTab === 'complaints' && <ComplaintDashboardView isAdmin={false} />}

      {activeTab === 'security' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Identity Card */}
            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-lg">
              <div className="flex items-center gap-3 mb-4">
                <User className="w-5 h-5 text-indigo-400" />
                <h2 className="text-sm font-bold text-white uppercase tracking-wider">
                  Student Profile
                </h2>
              </div>
              <div className="space-y-3 text-xs">
                <div>
                  <span className="text-slate-500 block">Full Name</span>
                  <span className="text-white font-medium">
                    {user?.firstName} {user?.lastName}
                  </span>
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
                <h2 className="text-sm font-bold text-white uppercase tracking-wider">
                  Session Security
                </h2>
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
                    className="w-full py-2 px-3 rounded-xl border border-rose-500/20 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 text-xs font-medium transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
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
                  When you submit an anonymous grievance, your name and identity are completely
                  concealed from staff and administrators handling your ticket.
                </p>
              </div>
            </div>
          </div>

          {/* Granular Permissions Preview */}
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-lg">
            <h2 className="text-sm font-bold text-white uppercase tracking-wider mb-4">
              Active RBAC Permissions
            </h2>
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
                <span className="text-xs text-slate-500">
                  Standard Student Permissions Assigned
                </span>
              )}
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
};
