import React, { useState } from 'react';
import { useAuthStore } from '../auth/store/auth.store';
import { AppShell } from '../../layouts/AppShell';
import { FacultyOverviewView } from './FacultyOverviewView';
import { FacultyAttendanceView } from '../attendance/FacultyAttendanceView';
import { FacultyAssignmentsView } from '../academic/FacultyAssignmentsView';
import { FacultyMarksView } from '../academic/FacultyMarksView';
import { TimetableCalendarView } from '../academic/TimetableCalendarView';
import { NoticeBoardView } from '../notices/NoticeBoardView';
import { ComplaintDashboardView } from '../complaint/ComplaintDashboardView';
import { Shield, User, CheckCircle2, ShieldAlert } from 'lucide-react';

export const FacultyPortal: React.FC = () => {
  const { user, logoutAll } = useAuthStore();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [actionLoading, setActionLoading] = useState(false);

  const facultyId = Number(user?.id) || 2;

  const handleLogoutAll = async () => {
    setActionLoading(true);
    await logoutAll();
  };

  return (
    <AppShell activeTab={activeTab} onTabChange={setActiveTab}>
      {activeTab === 'dashboard' && <FacultyOverviewView onNavigate={setActiveTab} />}
      {activeTab === 'attendance' && <FacultyAttendanceView facultyId={facultyId} />}
      {activeTab === 'assignments' && <FacultyAssignmentsView facultyId={facultyId} />}
      {activeTab === 'marks' && <FacultyMarksView facultyId={facultyId} />}
      {activeTab === 'timetable' && <TimetableCalendarView isAdmin={false} />}
      {activeTab === 'notices' && <NoticeBoardView isAdmin={false} />}
      {activeTab === 'complaints' && <ComplaintDashboardView isAdmin={false} />}

      {activeTab === 'security' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-lg">
              <div className="flex items-center gap-3 mb-4">
                <User className="w-5 h-5 text-sky-400" />
                <h2 className="text-sm font-bold text-white uppercase tracking-wider">
                  Faculty Information
                </h2>
              </div>
              <div className="space-y-3 text-xs">
                <div>
                  <span className="text-slate-500 block">Name</span>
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

            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-lg">
              <div className="flex items-center gap-3 mb-4">
                <Shield className="w-5 h-5 text-sky-400" />
                <h2 className="text-sm font-bold text-white uppercase tracking-wider">
                  Faculty Privileges
                </h2>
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
                    className="w-full py-2 px-3 rounded-xl border border-rose-500/20 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 text-xs font-medium transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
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
                  Academic Authority
                </div>
                <h3 className="text-sm font-bold text-white mb-2">Academic Governance</h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Faculty credentials allow one-by-one attendance recording, continuous internal marks entry, and assignment evaluations.
                </p>
              </div>
            </div>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-lg">
            <h2 className="text-sm font-bold text-white uppercase tracking-wider mb-4">
              Faculty Permissions Granted
            </h2>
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
      )}
    </AppShell>
  );
};
