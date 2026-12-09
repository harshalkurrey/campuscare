import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  AlertTriangle,
  BarChart3,
  CheckCircle2,
  ClipboardList,
  Clock,
  Download,
  Eye,
  Filter,
  Loader2,
  Lock,
  MessageSquare,
  Paperclip,
  RefreshCw,
  Save,
  Search,
  Wrench,
} from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout';
import KpiCard from '../components/KpiCard';
import ComplaintDetailDrawer from '../components/ComplaintDetailDrawer';
import QuickFilterPills, {
  matchesQuickFilter,
} from '../components/QuickFilterPills';
import { CardListSkeleton, EmptyStatePanel } from '../components/Skeletons';
import ReportsAnalyticsPanel, {
  exportComplaintsToCsv,
} from '../components/ReportsAnalyticsPanel';
import {
  PriorityBadge,
  SensitiveBadge,
  SlaBadge,
  StatusBadge,
} from '../components/Badges';
import apiClient, { getApiErrorMessage } from '../api/client';
import {
  DEPARTMENTS,
  PRIORITIES,
  STATUSES,
  STATUS_LABELS,
} from '../constants/campus';

export default function AdminDashboard() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [complaints, setComplaints] = useState([]);
  const [staffUsers, setStaffUsers] = useState([]);
  const [drafts, setDrafts] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [savingId, setSavingId] = useState(null);
  const [feedback, setFeedback] = useState({});

  const [activeView, setActiveView] = useState('queue');
  const [searchQuery, setSearchQuery] = useState(() => searchParams.get('q') || '');
  const [quickFilter, setQuickFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [departmentFilter, setDepartmentFilter] = useState('ALL');
  const [priorityFilter, setPriorityFilter] = useState('ALL');

  const [drawerState, setDrawerState] = useState({
    id: null,
    tab: 'overview',
  });

  const hydrateDrafts = (list) => {
    const next = {};
    for (const c of list) {
      next[c.id] = {
        department: c.department,
        assignedToId: c.assignedToId || '',
        priority: c.priority,
        status: c.status,
        resolutionNote: c.resolutionNote || '',
      };
    }
    setDrafts(next);
  };

  const fetchData = useCallback(async () => {
    try {
      setError('');
      setLoading(true);
      const [complaintsRes, staffRes] = await Promise.all([
        apiClient.get('/complaints'),
        apiClient.get('/users/staff'),
      ]);
      const list = complaintsRes.data.complaints || [];
      setComplaints(list);
      setStaffUsers(staffRes.data.users || []);
      hydrateDrafts(list);
      return list;
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load platform complaints'));
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData().then((list) => {
      const codeParam = searchParams.get('code');
      if (codeParam && list.length > 0) {
        const match = list.find((c) => c.complaintCode === codeParam);
        if (match) {
          setDrawerState({ id: match.id, tab: 'overview' });
          searchParams.delete('code');
          setSearchParams(searchParams, { replace: true });
        }
      }
    });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const openComplaintByCode = (code) => {
    const match = complaints.find((c) => c.complaintCode === code);
    if (match) {
      setDrawerState({ id: match.id, tab: 'overview' });
    }
  };

  const availableDepartments = useMemo(() => {
    const set = new Set(DEPARTMENTS);
    for (const c of complaints) {
      if (c.department) set.add(c.department);
    }
    return Array.from(set);
  }, [complaints]);

  const kpis = useMemo(() => {
    return {
      total: complaints.length,
      pending: complaints.filter((c) =>
        ['SUBMITTED', 'UNDER_REVIEW', 'AWAITING_ASSIGNMENT', 'ASSIGNED'].includes(
          c.status
        )
      ).length,
      inProgress: complaints.filter((c) =>
        ['IN_PROGRESS', 'AWAITING_STUDENT_RESPONSE', 'REOPENED'].includes(
          c.status
        )
      ).length,
      escalated: complaints.filter((c) =>
        ['ESCALATED', 'APPEAL_SUBMITTED'].includes(c.status)
      ).length,
      resolved: complaints.filter((c) =>
        ['RESOLVED', 'CLOSED'].includes(c.status)
      ).length,
      overdueCount: complaints.filter((c) => c.isOverdue).length,
    };
  }, [complaints]);

  const filteredComplaints = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return complaints.filter((c) => {
      if (!matchesQuickFilter(c, quickFilter)) return false;
      if (statusFilter !== 'ALL' && c.status !== statusFilter) return false;
      if (departmentFilter !== 'ALL' && c.department !== departmentFilter) {
        return false;
      }
      if (priorityFilter !== 'ALL' && c.priority !== priorityFilter) {
        return false;
      }
      if (query) {
        const haystack = [
          c.complaintCode,
          c.title,
          c.category,
          c.department,
          c.student?.name,
          c.student?.email,
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(query)) return false;
      }
      return true;
    });
  }, [
    complaints,
    quickFilter,
    statusFilter,
    departmentFilter,
    priorityFilter,
    searchQuery,
  ]);

  const updateDraft = (id, field, value) => {
    setDrafts((prev) => {
      const current = prev[id] || {};
      const next = { ...current, [field]: value };
      if (
        field === 'assignedToId' &&
        value &&
        ['SUBMITTED', 'UNDER_REVIEW', 'AWAITING_ASSIGNMENT'].includes(
          current.status
        )
      ) {
        next.status = 'ASSIGNED';
      }
      return { ...prev, [id]: next };
    });
    setFeedback((prev) => ({ ...prev, [id]: null }));
  };

  const handleSave = async (complaint) => {
    const draft = drafts[complaint.id];
    if (!draft) return;

    setSavingId(complaint.id);
    setFeedback((prev) => ({ ...prev, [complaint.id]: null }));

    try {
      const { data } = await apiClient.patch(`/complaints/${complaint.id}`, {
        department: draft.department,
        assignedToId: draft.assignedToId || null,
        priority: draft.priority,
        status: draft.status,
        resolutionNote: draft.resolutionNote,
      });

      const updated = data.complaint;
      setComplaints((prev) =>
        prev.map((item) => (item.id === updated.id ? updated : item))
      );
      setDrafts((prev) => ({
        ...prev,
        [updated.id]: {
          department: updated.department,
          assignedToId: updated.assignedToId || '',
          priority: updated.priority,
          status: updated.status,
          resolutionNote: updated.resolutionNote || '',
        },
      }));
      setFeedback((prev) => ({
        ...prev,
        [updated.id]: { type: 'success', message: 'Changes saved & audit logged' },
      }));
      window.dispatchEvent(new CustomEvent('campus-care:refresh-notifications'));
    } catch (err) {
      setFeedback((prev) => ({
        ...prev,
        [complaint.id]: {
          type: 'error',
          message: getApiErrorMessage(err, 'Failed to update complaint'),
        },
      }));
    } finally {
      setSavingId(null);
    }
  };

  const resetFilters = () => {
    setQuickFilter('ALL');
    setStatusFilter('ALL');
    setDepartmentFilter('ALL');
    setPriorityFilter('ALL');
    setSearchQuery('');
  };

  const hasActiveFilters =
    quickFilter !== 'ALL' ||
    statusFilter !== 'ALL' ||
    departmentFilter !== 'ALL' ||
    priorityFilter !== 'ALL' ||
    Boolean(searchQuery);

  return (
    <DashboardLayout
      title="Administrator Triage & Analytics"
      subtitle="Platform-wide oversight across every department with SLA monitoring, analytics, and CSV export."
      searchValue={searchQuery}
      onSearchChange={setSearchQuery}
      onOpenComplaintByCode={openComplaintByCode}
      actions={
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={filteredComplaints.length === 0}
            onClick={() =>
              exportComplaintsToCsv(filteredComplaints, 'campus-care-admin-report')
            }
            className="hidden items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50 sm:inline-flex"
          >
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </button>
          <button
            type="button"
            onClick={fetchData}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60 sm:text-sm"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>
      }
    >
      {/* 5 Platform-Wide Analytics KPI Cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 xl:grid-cols-5">
        <KpiCard
          label="Total"
          value={kpis.total}
          icon={ClipboardList}
          tone="slate"
          badgeText={
            kpis.overdueCount > 0 ? `${kpis.overdueCount} Overdue` : undefined
          }
        />
        <KpiCard
          label="Pending"
          value={kpis.pending}
          icon={Clock}
          tone="blue"
        />
        <KpiCard
          label="In Progress"
          value={kpis.inProgress}
          icon={Wrench}
          tone="amber"
        />
        <KpiCard
          label="Escalated / Appeal"
          value={kpis.escalated}
          icon={AlertTriangle}
          tone="rose"
        />
        <KpiCard
          label="Resolved"
          value={kpis.resolved}
          icon={CheckCircle2}
          tone="emerald"
        />
      </div>

      {/* Segmented View Switcher */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-xl border border-slate-200 bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => setActiveView('queue')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-all ${
              activeView === 'queue'
                ? 'bg-white text-slate-900 shadow-2xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <ClipboardList className="h-3.5 w-3.5" />
            Triage Queue
          </button>
          <button
            type="button"
            onClick={() => setActiveView('reports')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-all ${
              activeView === 'reports'
                ? 'bg-white text-slate-900 shadow-2xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <BarChart3 className="h-3.5 w-3.5" />
            Reports &amp; Analytics
          </button>
        </div>

        <button
          type="button"
          disabled={filteredComplaints.length === 0}
          onClick={() =>
            exportComplaintsToCsv(filteredComplaints, 'campus-care-admin-report')
          }
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50 sm:hidden"
        >
          <Download className="h-3.5 w-3.5" />
          Export CSV
        </button>
      </div>

      {error ? (
        <div
          role="alert"
          className="mt-5 flex items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
        >
          <div className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
            <span>{error}</span>
          </div>
          <button
            type="button"
            onClick={fetchData}
            className="font-semibold underline"
          >
            Retry
          </button>
        </div>
      ) : null}

      {/* Filter Toolbar */}
      <div className="mt-6 space-y-3 rounded-xl border border-slate-200 bg-white px-5 py-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
        <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
          <div>
            <h2 className="font-heading text-base font-bold text-slate-900">
              {activeView === 'reports'
                ? `Filtered Dataset (${filteredComplaints.length})`
                : `Institution-Wide Queue (${filteredComplaints.length})`}
            </h2>
            <p className="text-xs text-slate-500">
              Filters apply to both triage queue and CSV/analytics exports
            </p>
          </div>

          <div className="grid grid-cols-1 gap-2 sm:flex sm:flex-wrap sm:items-center sm:gap-2.5">
            <div className="relative w-full sm:w-52">
              <Search className="pointer-events-none absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search code, title, student..."
                className="w-full rounded-lg border border-slate-200 bg-slate-50/70 py-1.5 pr-3 pl-8 text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#1D4ED8] focus:bg-white focus:outline-hidden"
              />
            </div>

            <div className="flex items-center gap-1.5">
              <Filter className="h-3.5 w-3.5 shrink-0 text-slate-400" />
              <select
                aria-label="Filter by Status"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="ui-select w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-800 focus:border-[#1D4ED8] focus:outline-hidden sm:w-auto"
              >
                <option value="ALL">All Statuses</option>
                {STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {STATUS_LABELS[st]}
                  </option>
                ))}
              </select>
            </div>

            <select
              aria-label="Filter by Department"
              value={departmentFilter}
              onChange={(e) => setDepartmentFilter(e.target.value)}
              className="ui-select w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-800 focus:border-[#1D4ED8] focus:outline-hidden sm:w-auto"
            >
              <option value="ALL">All Departments</option>
              {availableDepartments.map((dept) => (
                <option key={dept} value={dept}>
                  {dept}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by Priority"
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className="ui-select w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-800 focus:border-[#1D4ED8] focus:outline-hidden sm:w-auto"
            >
              <option value="ALL">All Priorities</option>
              {PRIORITIES.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>

            {hasActiveFilters ? (
              <button
                type="button"
                onClick={resetFilters}
                className="text-xs font-semibold text-[#1D4ED8] hover:underline"
              >
                Clear filters
              </button>
            ) : null}
          </div>
        </div>

        <QuickFilterPills
          complaints={complaints}
          value={quickFilter}
          onChange={setQuickFilter}
        />
      </div>

      {activeView === 'reports' ? (
        <div className="mt-6">
          <ReportsAnalyticsPanel
            complaints={filteredComplaints}
            title="Institution Reports & Analytics"
            subtitle={`Metrics computed across ${filteredComplaints.length} filtered complaints.`}
            filenamePrefix="campus-care-admin-report"
          />
        </div>
      ) : (
        <section className="mt-6 rounded-xl border border-slate-200 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
          {loading ? (
            <CardListSkeleton count={3} />
          ) : filteredComplaints.length === 0 ? (
            <EmptyStatePanel
              icon={ClipboardList}
              title="No complaints match current filters"
              description="Adjust or clear your quick pills, department, priority, or search query to inspect all platform cases."
              action={
                hasActiveFilters ? (
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    Clear All Filters
                  </button>
                ) : null
              }
            />
          ) : (
            <div className="divide-y divide-slate-200">
              {filteredComplaints.map((c) => {
                const draft = drafts[c.id] || {
                  department: c.department,
                  assignedToId: c.assignedToId || '',
                  priority: c.priority,
                  status: c.status,
                  resolutionNote: c.resolutionNote || '',
                };
                const rowFeedback = feedback[c.id];
                const isSaving = savingId === c.id;

                return (
                  <div key={c.id} className="p-5 transition-colors hover:bg-slate-50/40">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0 flex-1 space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="tabular-nums rounded border border-slate-200 bg-slate-100 px-2 py-0.5 font-mono text-xs font-bold text-slate-900">
                            {c.complaintCode}
                          </span>
                          <StatusBadge status={c.status} />
                          <PriorityBadge priority={c.priority} />
                          <SlaBadge
                            slaDeadline={c.slaDeadline}
                            status={c.status}
                            isOverdue={c.isOverdue}
                            resolvedAt={c.resolvedAt}
                          />
                          <span className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-xs font-medium text-slate-700">
                            {c.department}
                          </span>
                          <span className="text-xs font-medium text-[#1D4ED8]">
                            {c.category}
                          </span>
                          {c.attachments?.length > 0 ? (
                            <span className="tabular-nums inline-flex items-center gap-1 rounded border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-semibold text-slate-700">
                              <Paperclip className="h-3 w-3" />
                              {c.attachments.length}
                            </span>
                          ) : null}
                          {c.isSensitive ? <SensitiveBadge compact /> : null}
                        </div>

                        <h3 className="font-heading text-base font-bold text-slate-900">
                          {c.title}
                        </h3>
                        <p className="text-sm leading-relaxed text-slate-600">
                          {c.description}
                        </p>

                        <div className="flex flex-wrap items-center gap-2 pt-1">
                          <button
                            type="button"
                            onClick={() =>
                              setDrawerState({ id: c.id, tab: 'overview' })
                            }
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            Timeline &amp; Evidence
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setDrawerState({ id: c.id, tab: 'conversation' })
                            }
                            className="inline-flex items-center gap-1 rounded-lg border border-blue-200 bg-blue-50 px-2.5 py-1.5 text-xs font-semibold text-[#1D4ED8] hover:bg-blue-100"
                          >
                            <MessageSquare className="h-3.5 w-3.5" />
                            Chat
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setDrawerState({ id: c.id, tab: 'internal' })
                            }
                            className="inline-flex items-center gap-1 rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1.5 text-xs font-semibold text-amber-800 hover:bg-amber-100"
                          >
                            <Lock className="h-3.5 w-3.5" />
                            Internal Notes
                          </button>
                        </div>
                      </div>

                      <div className="text-left text-xs text-slate-500 sm:text-right">
                        {c.student ? (
                          <>
                            <p className="font-semibold text-slate-800">
                              {c.student.name}
                            </p>
                            <p>{c.student.email}</p>
                          </>
                        ) : null}
                        <p className="tabular-nums mt-1 text-[11px] text-slate-400">
                          Filed {new Date(c.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>

                    <div className="mt-4 grid grid-cols-1 gap-3 rounded-xl border border-slate-200 bg-[#F8FAFC] p-3.5 sm:grid-cols-2 lg:grid-cols-12">
                      <div className="lg:col-span-3">
                        <label
                          htmlFor={`admin-dept-${c.id}`}
                          className="block text-[11px] font-semibold uppercase tracking-wide text-slate-600"
                        >
                          Department
                        </label>
                        <select
                          id={`admin-dept-${c.id}`}
                          value={draft.department}
                          onChange={(e) =>
                            updateDraft(c.id, 'department', e.target.value)
                          }
                          className="ui-select mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs font-medium text-slate-900 focus:border-[#1D4ED8] focus:outline-hidden"
                        >
                          {availableDepartments.map((dept) => (
                            <option key={dept} value={dept}>
                              {dept}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="lg:col-span-4">
                        <label
                          htmlFor={`admin-staff-${c.id}`}
                          className="block text-[11px] font-semibold uppercase tracking-wide text-slate-600"
                        >
                          Assign Staff / HOD
                        </label>
                        <select
                          id={`admin-staff-${c.id}`}
                          value={draft.assignedToId}
                          onChange={(e) =>
                            updateDraft(c.id, 'assignedToId', e.target.value)
                          }
                          className="ui-select mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs font-medium text-slate-900 focus:border-[#1D4ED8] focus:outline-hidden"
                        >
                          <option value="">Unassigned</option>
                          {staffUsers.map((member) => (
                            <option key={member.id} value={member.id}>
                              {member.name} ({member.role}
                              {member.department
                                ? ` · ${member.department}`
                                : ''}
                              )
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="lg:col-span-2">
                        <label
                          htmlFor={`admin-priority-${c.id}`}
                          className="block text-[11px] font-semibold uppercase tracking-wide text-slate-600"
                        >
                          Priority
                        </label>
                        <select
                          id={`admin-priority-${c.id}`}
                          value={draft.priority}
                          onChange={(e) =>
                            updateDraft(c.id, 'priority', e.target.value)
                          }
                          className="ui-select mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs font-medium text-slate-900 focus:border-[#1D4ED8] focus:outline-hidden"
                        >
                          {PRIORITIES.map((p) => (
                            <option key={p} value={p}>
                              {p}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="lg:col-span-3">
                        <label
                          htmlFor={`admin-status-${c.id}`}
                          className="block text-[11px] font-semibold uppercase tracking-wide text-slate-600"
                        >
                          Status
                        </label>
                        <select
                          id={`admin-status-${c.id}`}
                          value={draft.status}
                          onChange={(e) =>
                            updateDraft(c.id, 'status', e.target.value)
                          }
                          className="ui-select mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs font-medium text-slate-900 focus:border-[#1D4ED8] focus:outline-hidden"
                        >
                          {STATUSES.map((st) => (
                            <option key={st} value={st}>
                              {STATUS_LABELS[st]}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="sm:col-span-2 lg:col-span-9 xl:col-span-10">
                        <label
                          htmlFor={`admin-note-${c.id}`}
                          className="block text-[11px] font-semibold uppercase tracking-wide text-slate-600"
                        >
                          Resolution Note
                        </label>
                        <input
                          id={`admin-note-${c.id}`}
                          type="text"
                          value={draft.resolutionNote}
                          onChange={(e) =>
                            updateDraft(c.id, 'resolutionNote', e.target.value)
                          }
                          placeholder="Optional resolution or triage note..."
                          className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs text-slate-900 focus:border-[#1D4ED8] focus:outline-hidden"
                        />
                      </div>

                      <div className="flex flex-col justify-end sm:col-span-2 lg:col-span-3 xl:col-span-2">
                        <button
                          type="button"
                          onClick={() => handleSave(c)}
                          disabled={isSaving}
                          className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#0F172A] px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-slate-800 disabled:opacity-60"
                        >
                          {isSaving ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <Save className="h-3.5 w-3.5" />
                          )}
                          Save Changes
                        </button>
                      </div>
                    </div>

                    {rowFeedback ? (
                      <p
                        className={`mt-2 text-xs font-semibold ${
                          rowFeedback.type === 'success'
                            ? 'text-emerald-700'
                            : 'text-rose-700'
                        }`}
                      >
                        {rowFeedback.message}
                      </p>
                    ) : null}
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}

      <ComplaintDetailDrawer
        complaintId={drawerState.id}
        initialTab={drawerState.tab}
        onClose={() => setDrawerState({ id: null, tab: 'overview' })}
        onComplaintUpdated={(updated) => {
          if (!updated) return;
          setComplaints((prev) =>
            prev.map((c) => (c.id === updated.id ? updated : c))
          );
        }}
      />
    </DashboardLayout>
  );
}
