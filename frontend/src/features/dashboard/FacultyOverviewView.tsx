import React from 'react';
import {
  Briefcase,
  CalendarCheck,
  Award,
  FileText,
  MessageSquareText,
  Clock,
  Users,
} from 'lucide-react';
import { useAuthStore } from '../auth/store/auth.store';

interface FacultyOverviewViewProps {
  onNavigate: (tabId: string) => void;
}

export const FacultyOverviewView: React.FC<FacultyOverviewViewProps> = ({ onNavigate }) => {
  const { user } = useAuthStore();

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="relative overflow-hidden bg-gradient-to-r from-sky-950/60 via-slate-900 to-slate-900 border border-sky-500/20 rounded-3xl p-6 sm:p-8 shadow-2xl">
        <div className="relative z-10 max-w-2xl space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sky-500/10 text-sky-400 border border-sky-500/20 text-xs font-bold uppercase tracking-wider">
            <Briefcase className="w-4 h-4" />
            Faculty Academic Portal
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            Welcome, Prof. {user?.firstName} {user?.lastName}!
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            Record lecture attendances, evaluate assignment submissions, input internal scores, and manage departmental student inquiries.
          </p>
        </div>

        {/* Quick Actions Bar */}
        <div className="relative z-10 flex flex-wrap gap-2.5 pt-6 border-t border-slate-800/80 mt-6">
          <button
            onClick={() => onNavigate('attendance')}
            className="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold transition shadow-lg shadow-sky-600/30 flex items-center gap-2 cursor-pointer"
          >
            <CalendarCheck className="w-3.5 h-3.5" />
            Mark Today's Attendance
          </button>
          <button
            onClick={() => onNavigate('assignments')}
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold transition flex items-center gap-2 cursor-pointer"
          >
            <FileText className="w-3.5 h-3.5 text-sky-400" />
            Review Submissions
          </button>
          <button
            onClick={() => onNavigate('marks')}
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold transition flex items-center gap-2 cursor-pointer"
          >
            <Award className="w-3.5 h-3.5 text-sky-400" />
            Gradebook & Marks
          </button>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        <div
          onClick={() => onNavigate('attendance')}
          className="bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-3xl p-5 shadow-lg cursor-pointer transition flex flex-col justify-between"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-400 font-semibold">Today's Lectures</span>
            <div className="p-2 rounded-xl bg-sky-500/10 text-sky-400">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-2xl font-black text-white font-mono">3 Sessions</span>
            <span className="text-[10px] text-slate-500 block mt-0.5">2 Completed · 1 Pending</span>
          </div>
        </div>

        <div
          onClick={() => onNavigate('assignments')}
          className="bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-3xl p-5 shadow-lg cursor-pointer transition flex flex-col justify-between"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-400 font-semibold">Pending Reviews</span>
            <div className="p-2 rounded-xl bg-amber-500/10 text-amber-400">
              <FileText className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-2xl font-black text-amber-400 font-mono">14 Submissions</span>
            <span className="text-[10px] text-slate-500 block mt-0.5">Awaiting evaluation</span>
          </div>
        </div>

        <div
          onClick={() => onNavigate('attendance')}
          className="bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-3xl p-5 shadow-lg cursor-pointer transition flex flex-col justify-between"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-400 font-semibold">Enrolled Students</span>
            <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-2xl font-black text-emerald-400 font-mono">128</span>
            <span className="text-[10px] text-slate-500 block mt-0.5">Across 3 Batches</span>
          </div>
        </div>

        <div
          onClick={() => onNavigate('complaints')}
          className="bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-3xl p-5 shadow-lg cursor-pointer transition flex flex-col justify-between"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-400 font-semibold">Dept Grievances</span>
            <div className="p-2 rounded-xl bg-purple-500/10 text-purple-400">
              <MessageSquareText className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-2xl font-black text-purple-400 font-mono">2 Assigned</span>
            <span className="text-[10px] text-slate-500 block mt-0.5">Anonymous complaints</span>
          </div>
        </div>
      </div>
    </div>
  );
};
