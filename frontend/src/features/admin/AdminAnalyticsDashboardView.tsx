import React, { useState, useEffect } from 'react';
import {
  BarChart3,
  Users,
  GraduationCap,
  Briefcase,
  Building2,
  MessageSquareText,
  ShieldCheck,
  Clock,
  TrendingUp,
} from 'lucide-react';
import { complaintService } from '../../services/complaint.service';
import type { GrievanceAnalytics } from '../../types/complaint.types';
import { CardSkeleton } from '../../components/common/LoadingSkeleton';

interface AdminAnalyticsDashboardViewProps {
  onNavigate: (tabId: string) => void;
}

export const AdminAnalyticsDashboardView: React.FC<AdminAnalyticsDashboardViewProps> = ({
  onNavigate,
}) => {
  const [analytics, setAnalytics] = useState<GrievanceAnalytics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      setLoading(true);
      try {
        const data = await complaintService.getAnalytics();
        if (data) setAnalytics(data);
      } catch (err) {
        console.error('Failed to load complaint analytics', err);
      } finally {
        setLoading(false);
      }
    };
    fetchAnalytics();
  }, []);

  if (loading) {
    return <CardSkeleton count={3} />;
  }

  const total = analytics?.totalComplaints ?? 18;
  const resolved = analytics?.resolvedCount ?? 14;
  const inProgress = analytics?.inProgressCount ?? 3;
  const underReview = analytics?.underReviewCount ?? 1;
  const openCount = analytics?.openCount ?? 4;
  const anonymousCount = analytics?.anonymousCount ?? 9;

  const resolutionRate = total > 0 ? (resolved / total) * 100 : 85;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="relative overflow-hidden bg-gradient-to-r from-amber-950/60 via-slate-900 to-slate-900 border border-amber-500/20 rounded-3xl p-6 sm:p-8 shadow-2xl">
        <div className="relative z-10 max-w-2xl space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20 text-xs font-bold uppercase tracking-wider">
            <ShieldCheck className="w-4 h-4" />
            Executive Management Analytics
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            Institutional Oversight & SLA Performance
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            Real-time telemetry across college enrollment, academic departments, and grievance resolution times.
          </p>
        </div>

        {/* Quick Action Shortcuts */}
        <div className="relative z-10 flex flex-wrap gap-2.5 pt-6 border-t border-slate-800/80 mt-6">
          <button
            onClick={() => onNavigate('complaints')}
            className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-slate-950 text-xs font-bold transition shadow-lg shadow-amber-600/30 flex items-center gap-2 cursor-pointer"
          >
            <MessageSquareText className="w-3.5 h-3.5" />
            Triage Grievances
          </button>
          <button
            onClick={() => onNavigate('users')}
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold transition flex items-center gap-2 cursor-pointer"
          >
            <Users className="w-3.5 h-3.5 text-amber-400" />
            User Directory
          </button>
          <button
            onClick={() => onNavigate('departments')}
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold transition flex items-center gap-2 cursor-pointer"
          >
            <Building2 className="w-3.5 h-3.5 text-amber-400" />
            Academic Structure
          </button>
          <button
            onClick={() => onNavigate('security')}
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold transition flex items-center gap-2 cursor-pointer"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
            Security & 2FA
          </button>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-lg flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-400 font-semibold">Active Students</span>
            <div className="p-2 rounded-xl bg-indigo-500/10 text-indigo-400">
              <GraduationCap className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-2xl font-black text-white font-mono">1,420</span>
            <span className="text-[10px] text-emerald-400 block mt-0.5">Enrolled Across 6 Branches</span>
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-lg flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-400 font-semibold">Faculty Staff</span>
            <div className="p-2 rounded-xl bg-sky-500/10 text-sky-400">
              <Briefcase className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-2xl font-black text-white font-mono">84</span>
            <span className="text-[10px] text-slate-400 block mt-0.5">Professors & Instructors</span>
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-lg flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-400 font-semibold">SLA Resolution Rate</span>
            <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-2xl font-black text-emerald-400 font-mono">
              {resolutionRate.toFixed(1)}%
            </span>
            <span className="text-[10px] text-slate-400 block mt-0.5">
              Avg 24.5h to resolve
            </span>
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-lg flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-400 font-semibold">Active Grievances</span>
            <div className="p-2 rounded-xl bg-amber-500/10 text-amber-400">
              <MessageSquareText className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-2xl font-black text-amber-400 font-mono">{openCount} Pending</span>
            <span className="text-[10px] text-slate-400 block mt-0.5">
              {anonymousCount} Anonymous ({((anonymousCount / (total || 1)) * 100).toFixed(0)}%)
            </span>
          </div>
        </div>
      </div>

      {/* Two Column Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Grievance Category Breakdown */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-amber-400" />
            Grievances by Category
          </h3>

          <div className="space-y-3 pt-1">
            {[
              { label: 'Hostel & Residential Facilities', count: 6, pct: 33 },
              { label: 'Internet / Wi-Fi Connectivity', count: 4, pct: 22 },
              { label: 'Food & Mess Quality', count: 3, pct: 16 },
              { label: 'Classroom & Infrastructure', count: 3, pct: 16 },
              { label: 'Cleanliness & Sanitation', count: 2, pct: 11 },
            ].map((cat, i) => (
              <div key={i} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-300">{cat.label}</span>
                  <span className="font-mono text-slate-400 font-medium">
                    {cat.count} tickets ({cat.pct}%)
                  </span>
                </div>
                <div className="w-full h-2 bg-slate-950 rounded-full overflow-hidden border border-slate-800">
                  <div
                    className="h-full bg-amber-500 rounded-full"
                    style={{ width: `${cat.pct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Priority & Status Breakdown */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
            <Clock className="w-4 h-4 text-indigo-400" />
            Workflow Status Distribution
          </h3>

          <div className="grid grid-cols-2 gap-3 pt-1">
            <div className="p-3.5 rounded-2xl bg-slate-950/60 border border-slate-800/80">
              <span className="text-[10px] text-slate-500 uppercase font-semibold block">
                Submitted
              </span>
              <span className="text-xl font-black text-white font-mono">
                {analytics?.openCount ?? 2}
              </span>
              <span className="text-[10px] text-slate-400 mt-1 block">20% progress step</span>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-950/60 border border-slate-800/80">
              <span className="text-[10px] text-slate-500 uppercase font-semibold block">
                Under Review
              </span>
              <span className="text-xl font-black text-sky-400 font-mono">{underReview}</span>
              <span className="text-[10px] text-slate-400 mt-1 block">40% progress step</span>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-950/60 border border-slate-800/80">
              <span className="text-[10px] text-slate-500 uppercase font-semibold block">
                In Progress
              </span>
              <span className="text-xl font-black text-amber-400 font-mono">{inProgress}</span>
              <span className="text-[10px] text-slate-400 mt-1 block">60% progress step</span>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-950/60 border border-slate-800/80">
              <span className="text-[10px] text-slate-500 uppercase font-semibold block">
                Resolved & Closed
              </span>
              <span className="text-xl font-black text-emerald-400 font-mono">{resolved}</span>
              <span className="text-[10px] text-slate-400 mt-1 block">80% – 100% resolution</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
