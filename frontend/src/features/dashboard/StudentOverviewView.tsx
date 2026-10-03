import React from 'react';
import {
  GraduationCap,
  CalendarCheck,
  Award,
  FileText,
  MessageSquareText,
  Clock,
  ArrowRight,
  Sparkles,
  Calendar,
} from 'lucide-react';
import { useAuthStore } from '../auth/store/auth.store';

interface StudentOverviewViewProps {
  onNavigate: (tabId: string) => void;
}

export const StudentOverviewView: React.FC<StudentOverviewViewProps> = ({ onNavigate }) => {
  const { user } = useAuthStore();

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="relative overflow-hidden bg-gradient-to-r from-indigo-900/60 via-slate-900 to-slate-900 border border-indigo-500/20 rounded-3xl p-6 sm:p-8 shadow-2xl">
        <div className="relative z-10 max-w-2xl space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 text-xs font-bold uppercase tracking-wider">
            <GraduationCap className="w-4 h-4" />
            Active Academic Term 2026
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            Welcome back, {user?.firstName}!
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            Stay on top of your class registers, course deliverables, and track any campus grievances with strict anonymous identity protection.
          </p>
        </div>

        {/* Quick Actions Bar */}
        <div className="relative z-10 flex flex-wrap gap-2.5 pt-6 border-t border-slate-800/80 mt-6">
          <button
            onClick={() => onNavigate('complaints')}
            className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition shadow-lg shadow-indigo-600/30 flex items-center gap-2 cursor-pointer"
          >
            <MessageSquareText className="w-3.5 h-3.5" />
            File Grievance / Suggestion
          </button>
          <button
            onClick={() => onNavigate('attendance')}
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold transition flex items-center gap-2 cursor-pointer"
          >
            <CalendarCheck className="w-3.5 h-3.5 text-indigo-400" />
            Check Attendance
          </button>
          <button
            onClick={() => onNavigate('timetable')}
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold transition flex items-center gap-2 cursor-pointer"
          >
            <Calendar className="w-3.5 h-3.5 text-indigo-400" />
            View Timetable
          </button>
          <button
            onClick={() => onNavigate('assignments')}
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold transition flex items-center gap-2 cursor-pointer"
          >
            <FileText className="w-3.5 h-3.5 text-indigo-400" />
            Assignments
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
            <span className="text-xs text-slate-400 font-semibold">Attendance</span>
            <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400">
              <CalendarCheck className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-2xl font-black text-emerald-400 font-mono">82.4%</span>
            <span className="text-[10px] text-slate-500 block mt-0.5">Eligible for Exams</span>
          </div>
        </div>

        <div
          onClick={() => onNavigate('academics')}
          className="bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-3xl p-5 shadow-lg cursor-pointer transition flex flex-col justify-between"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-400 font-semibold">Current CGPA</span>
            <div className="p-2 rounded-xl bg-indigo-500/10 text-indigo-400">
              <Award className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-2xl font-black text-indigo-400 font-mono">8.65</span>
            <span className="text-[10px] text-slate-500 block mt-0.5">Semester 3 Standing</span>
          </div>
        </div>

        <div
          onClick={() => onNavigate('assignments')}
          className="bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-3xl p-5 shadow-lg cursor-pointer transition flex flex-col justify-between"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-400 font-semibold">Open Tasks</span>
            <div className="p-2 rounded-xl bg-amber-500/10 text-amber-400">
              <FileText className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-2xl font-black text-amber-400 font-mono">3 Pending</span>
            <span className="text-[10px] text-slate-500 block mt-0.5">Due this week</span>
          </div>
        </div>

        <div
          onClick={() => onNavigate('complaints')}
          className="bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-3xl p-5 shadow-lg cursor-pointer transition flex flex-col justify-between"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-400 font-semibold">Grievances</span>
            <div className="p-2 rounded-xl bg-purple-500/10 text-purple-400">
              <MessageSquareText className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-2xl font-black text-purple-400 font-mono">Active</span>
            <span className="text-[10px] text-slate-500 block mt-0.5">Track resolution</span>
          </div>
        </div>
      </div>

      {/* Two Column Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Today's Schedule Card */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <Clock className="w-4 h-4 text-indigo-400" />
              Today's Lectures & Labs
            </h3>
            <button
              onClick={() => onNavigate('timetable')}
              className="text-xs text-indigo-400 hover:text-indigo-300 font-semibold flex items-center gap-1"
            >
              Full Schedule <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-3">
            <div className="p-3.5 rounded-2xl bg-slate-950/60 border border-slate-800/80 flex items-center justify-between">
              <div>
                <span className="px-2 py-0.5 rounded text-[9px] font-bold uppercase bg-indigo-500/10 text-indigo-400 font-mono">
                  CS301
                </span>
                <h4 className="text-xs font-bold text-white mt-1">Data Structures & Algorithms</h4>
                <span className="text-[11px] text-slate-400">LH-102 · Dr. S. Raman</span>
              </div>
              <span className="text-xs font-mono font-semibold text-slate-300">09:00 – 10:00</span>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-950/60 border border-slate-800/80 flex items-center justify-between">
              <div>
                <span className="px-2 py-0.5 rounded text-[9px] font-bold uppercase bg-indigo-500/10 text-indigo-400 font-mono">
                  CS302
                </span>
                <h4 className="text-xs font-bold text-white mt-1">Database Management Systems</h4>
                <span className="text-[11px] text-slate-400">LH-104 · Prof. P. Sharma</span>
              </div>
              <span className="text-xs font-mono font-semibold text-slate-300">10:15 – 11:15</span>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-950/60 border border-slate-800/80 flex items-center justify-between">
              <div>
                <span className="px-2 py-0.5 rounded text-[9px] font-bold uppercase bg-indigo-500/10 text-indigo-400 font-mono">
                  CS303L
                </span>
                <h4 className="text-xs font-bold text-white mt-1">Advanced Software Lab</h4>
                <span className="text-[11px] text-slate-400">Lab 3B · Prof. K. Patel</span>
              </div>
              <span className="text-xs font-mono font-semibold text-slate-300">13:30 – 15:30</span>
            </div>
          </div>
        </div>

        {/* Priority Circulars Card */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-400" />
              Latest Campus Bulletins
            </h3>
            <button
              onClick={() => onNavigate('notices')}
              className="text-xs text-indigo-400 hover:text-indigo-300 font-semibold flex items-center gap-1"
            >
              All Notices <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-3">
            <div className="p-3.5 rounded-2xl bg-slate-950/60 border border-slate-800/80 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="px-2 py-0.5 rounded text-[9px] font-bold uppercase bg-rose-500/10 text-rose-400 border border-rose-500/20">
                  CRITICAL
                </span>
                <span className="text-[10px] text-slate-500">Today</span>
              </div>
              <h4 className="text-xs font-bold text-white">
                Mid-Semester Examination Schedule Published
              </h4>
              <p className="text-[11px] text-slate-400 line-clamp-2">
                The centralized exam timetable for third semester students has been notified.
              </p>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-950/60 border border-slate-800/80 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="px-2 py-0.5 rounded text-[9px] font-bold uppercase bg-indigo-500/10 text-indigo-400">
                  ACADEMIC
                </span>
                <span className="text-[10px] text-slate-500">Yesterday</span>
              </div>
              <h4 className="text-xs font-bold text-white">
                Library Extended Hours for Term Evaluation
              </h4>
              <p className="text-[11px] text-slate-400 line-clamp-2">
                Central reading halls will remain open until 11:00 PM throughout the evaluation period.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
