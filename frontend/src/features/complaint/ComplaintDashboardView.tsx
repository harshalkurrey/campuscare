import React, { useState, useEffect } from 'react';
import { complaintService } from '../../services/complaint.service';
import { CreateComplaintModal } from './CreateComplaintModal';
import { ComplaintDetailModal } from './ComplaintDetailModal';
import type { ComplaintItem, ComplaintStatus } from '../../types/complaint.types';

interface ComplaintDashboardViewProps {
  isAdmin?: boolean;
}

export const ComplaintDashboardView: React.FC<ComplaintDashboardViewProps> = ({ isAdmin = false }) => {
  const [complaints, setComplaints] = useState<ComplaintItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<ComplaintStatus | 'ALL'>('ALL');
  const [isAnonymousFilter, setIsAnonymousFilter] = useState<boolean | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [selectedComplaintId, setSelectedComplaintId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadComplaints = () => {
    setIsLoading(true);
    setError(null);

    const actualStatus = statusFilter === 'ALL' ? undefined : statusFilter;

    const promise = isAdmin
      ? complaintService.listAdminComplaints({
          status: actualStatus,
          isAnonymous: isAnonymousFilter !== null ? isAnonymousFilter : undefined,
          search: searchTerm ? searchTerm.trim() : undefined,
          page: 0,
          size: 20,
        })
      : complaintService.getMyComplaints({
          status: actualStatus,
          page: 0,
          size: 20,
        });

    promise
      .then((data) => setComplaints(data.content))
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to fetch complaints.'))
      .finally(() => setIsLoading(false));
  };

  useEffect(() => {
    loadComplaints();
  }, [statusFilter, isAnonymousFilter, isAdmin]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    loadComplaints();
  };

  return (
    <div className="space-y-6">
      {/* Top Banner & Action */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-6 bg-slate-900/80 border border-slate-800 rounded-2xl shadow-xl backdrop-blur-md">
        <div>
          <h1 className="text-xl sm:text-2xl font-black bg-gradient-to-r from-blue-400 via-indigo-300 to-purple-400 bg-clip-text text-transparent">
            {isAdmin ? 'Campus Grievance Management' : 'My Complaints & Suggestions'}
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            {isAdmin
              ? 'Triage, assign, and resolve student complaints with anonymous identity protection.'
              : 'Submit issues, track resolution timelines, and chat directly with administration.'}
          </p>
        </div>

        {!isAdmin && (
          <button
            onClick={() => setIsCreateOpen(true)}
            className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white text-xs sm:text-sm font-semibold rounded-xl shadow-lg shadow-blue-500/25 transition transform active:scale-95"
          >
            <span>➕</span>
            <span>New Complaint / Suggestion</span>
          </button>
        )}
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
        {/* Status Tabs */}
        <div className="flex flex-wrap gap-1.5 p-1 bg-slate-900 border border-slate-800 rounded-xl text-xs font-medium">
          {(['ALL', 'SUBMITTED', 'UNDER_REVIEW', 'IN_PROGRESS', 'RESOLVED', 'CLOSED'] as const).map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-lg transition ${
                statusFilter === st
                  ? 'bg-blue-600 text-white font-semibold shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {st === 'ALL' ? 'All' : st.replace('_', ' ')}
            </button>
          ))}
        </div>

        {/* Search & Anonymous Filter (for Admin) */}
        <div className="flex items-center gap-2">
          {isAdmin && (
            <select
              value={isAnonymousFilter === null ? 'ALL' : isAnonymousFilter ? 'ANON' : 'NORMAL'}
              onChange={(e) => {
                const val = e.target.value;
                setIsAnonymousFilter(val === 'ALL' ? null : val === 'ANON');
              }}
              className="px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-slate-300 text-xs focus:outline-none"
            >
              <option value="ALL">All Identities</option>
              <option value="ANON">Anonymous Only</option>
              <option value="NORMAL">Normal Only</option>
            </select>
          )}

          <form onSubmit={handleSearch} className="flex gap-2">
            <input
              type="text"
              placeholder="Search Ticket ID / Title..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-slate-200 text-xs focus:outline-none focus:border-blue-500 w-48 sm:w-60"
            />
            <button
              type="submit"
              className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold rounded-xl border border-slate-700 transition"
            >
              Search
            </button>
          </form>
        </div>
      </div>

      {error && (
        <div className="p-3 bg-red-950/60 border border-red-800 rounded-xl text-red-300 text-xs">
          {error}
        </div>
      )}

      {/* Complaints List */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="p-5 bg-slate-900/60 border border-slate-800 rounded-2xl animate-pulse space-y-3">
              <div className="h-4 bg-slate-800 rounded w-1/3"></div>
              <div className="h-5 bg-slate-800 rounded w-2/3"></div>
              <div className="h-3 bg-slate-800 rounded w-full"></div>
            </div>
          ))}
        </div>
      ) : complaints.length === 0 ? (
        <div className="text-center py-16 px-4 bg-slate-900/40 border border-slate-800/80 rounded-2xl">
          <span className="text-4xl block mb-2">🎉</span>
          <h3 className="text-base font-bold text-slate-200">No Complaints Found</h3>
          <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
            {isAdmin
              ? 'No complaints currently match the selected criteria.'
              : 'You have not registered any grievances or suggestions under this category.'}
          </p>
          {!isAdmin && (
            <button
              onClick={() => setIsCreateOpen(true)}
              className="mt-4 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold rounded-xl transition"
            >
              Submit Grievance
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {complaints.map((c) => (
            <div
              key={c.id}
              onClick={() => setSelectedComplaintId(c.id)}
              className="p-5 bg-slate-900/70 hover:bg-slate-800/50 border border-slate-800 hover:border-slate-700/80 rounded-2xl cursor-pointer transition shadow-md hover:shadow-xl group space-y-3"
            >
              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <span className="font-mono font-bold text-blue-400 bg-blue-950/60 border border-blue-800/60 px-2 py-0.5 rounded-lg text-[11px]">
                    {c.ticketId}
                  </span>
                  {c.anonymous && (
                    <span className="bg-purple-950/60 border border-purple-800/60 text-purple-300 px-2 py-0.5 rounded-lg text-[10px] font-medium">
                      🕵️ Anonymous
                    </span>
                  )}
                </div>
                <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                  c.status === 'RESOLVED' || c.status === 'CLOSED' ? 'bg-emerald-950 text-emerald-300 border border-emerald-800' :
                  c.status === 'IN_PROGRESS' ? 'bg-blue-950 text-blue-300 border border-blue-800' :
                  c.status === 'UNDER_REVIEW' ? 'bg-indigo-950 text-indigo-300 border border-indigo-800' :
                  'bg-amber-950 text-amber-300 border border-amber-800'
                }`}>
                  {c.status.replace('_', ' ')}
                </span>
              </div>

              <div>
                <h3 className="text-sm font-bold text-slate-100 group-hover:text-blue-300 transition line-clamp-1">
                  {c.title}
                </h3>
                <p className="text-xs text-slate-400 line-clamp-2 mt-1 leading-relaxed">
                  {c.description}
                </p>
              </div>

              {/* Progress Bar */}
              <div className="space-y-1">
                <div className="flex justify-between text-[10px] text-slate-400">
                  <span>Progress</span>
                  <span className="font-semibold text-blue-400">{c.progressPercentage}%</span>
                </div>
                <div className="w-full bg-slate-800 rounded-full h-1.5 overflow-hidden">
                  <div
                    className="bg-gradient-to-r from-blue-500 to-indigo-500 h-1.5 rounded-full"
                    style={{ width: `${c.progressPercentage}%` }}
                  ></div>
                </div>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-slate-800/60 text-[11px] text-slate-500">
                <span>Category: <strong className="text-slate-400">{c.categoryName}</strong></span>
                <span>{new Date(c.createdAt).toLocaleDateString()}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create Modal */}
      <CreateComplaintModal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        onSuccess={() => {
          loadComplaints();
        }}
      />

      {/* Detail Modal */}
      <ComplaintDetailModal
        complaintId={selectedComplaintId}
        isAdmin={isAdmin}
        onClose={() => setSelectedComplaintId(null)}
        onUpdated={() => {
          loadComplaints();
        }}
      />
    </div>
  );
};
