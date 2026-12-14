import { TranslationText as Tx } from '../context/LanguageContext';
import { useLanguage } from '../context/LanguageContext';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  AlertTriangle,
  BarChart3,
  Building2,
  CheckCircle2,
  ClipboardList,
  Download,
  Eye,
  Loader2,
  Lock,
  MessageSquare,
  Paperclip,
  RefreshCw,
  Save,
  Search,
  UserPlus,
  Users,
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
import { STATUSES, STATUS_LABELS } from '../constants/campus';
import { useAuth } from '../context/AuthContext';

export default function HodDashboard() {
  const { t } = useLanguage();
  const { user } = useAuth();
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
  const [drawerState, setDrawerState] = useState({
    id: null,
    tab: 'overview',
  });

  const hydrateDrafts = (list) => {
    const next = {};
    for (const c of list) {
      next[c.id] = {
        assignedToId: c.assignedToId || '',
        status: c.status,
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
      setError(getApiErrorMessage(err, 'Failed to load department complaints'));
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

  const sortedStaff = useMemo(() => {
    const dept = user?.department;
    return [...staffUsers].sort((a, b) => {
      const aMatch = a.department === dept ? 0 : 1;
      const bMatch = b.department === dept ? 0 : 1;
      if (aMatch !== bMatch) return aMatch - bMatch;
      return a.name.localeCompare(b.name);
    });
  }, [staffUsers, user?.department]);

  const staffWorkload = useMemo(() => {
    const deptStaff = sortedStaff.filter(
      (s) => !user?.department || s.department === user.department
    );
    return deptStaff.map((member) => {
      const assigned = complaints.filter((c) => c.assignedToId === member.id);
      const activeCount = assigned.filter(
        (c) => !['RESOLVED', 'CLOSED', 'REJECTED'].includes(c.status)
      ).length;
      return {
        ...member,
        totalAssigned: assigned.length,
        activeCount,
      };
    });
  }, [sortedStaff, complaints, user?.department]);

  const kpis = useMemo(() => {
    return {
      total: complaints.length,
      unassigned: complaints.filter((c) => !c.assignedToId).length,
      escalated: complaints.filter((c) => c.status === 'ESCALATED').length,
      resolved: complaints.filter((c) =>
        ['RESOLVED', 'CLOSED'].includes(c.status)
      ).length,
      overdueCount: complaints.filter((c) => c.isOverdue).length,
    };
  }, [complaints]);

  const filteredComplaints = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return complaints.filter((c) => {
      if (!matchesQuickFilter(c, quickFilter)) return false;
      if (q) {
        const haystack = [c.complaintCode, c.title, c.category, c.description]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [complaints, quickFilter, searchQuery]);

  const handleAssigneeChange = (id, assignedToId) => {
    setDrafts((prev) => {
      const current = prev[id] || { assignedToId: '', status: 'SUBMITTED' };
      const shouldAutoAssign =
        Boolean(assignedToId) &&
        ['SUBMITTED', 'UNDER_REVIEW', 'AWAITING_ASSIGNMENT'].includes(
          current.status
        );
      return {
        ...prev,
        [id]: {
          ...current,
          assignedToId,
          status: shouldAutoAssign ? 'ASSIGNED' : current.status,
        },
      };
    });
    setFeedback((prev) => ({ ...prev, [id]: null }));
  };

  const handleStatusChange = (id, status) => {
    setDrafts((prev) => ({
      ...prev,
      [id]: {
        ...prev[id],
        status,
      },
    }));
    setFeedback((prev) => ({ ...prev, [id]: null }));
  };

  const saveComplaintPatch = async (complaintId, patchBody, successMessage) => {
    setSavingId(complaintId);
    setFeedback((prev) => ({ ...prev, [complaintId]: null }));

    try {
      const { data } = await apiClient.patch(
        `/complaints/${complaintId}`,
        patchBody
      );
      const updated = data.complaint;
      setComplaints((prev) =>
        prev.map((item) => (item.id === updated.id ? updated : item))
      );
      setDrafts((prev) => ({
        ...prev,
        [updated.id]: {
          assignedToId: updated.assignedToId || '',
          status: updated.status,
        },
      }));
      setFeedback((prev) => ({
        ...prev,
        [updated.id]: { type: 'success', message: successMessage },
      }));
      window.dispatchEvent(new CustomEvent('campus-care:refresh-notifications'));
    } catch (err) {
      setFeedback((prev) => ({
        ...prev,
        [complaintId]: {
          type: 'error',
          message: getApiErrorMessage(err, 'Failed to save changes'),
        },
      }));
    } finally {
      setSavingId(null);
    }
  };

  const handleSave = (complaint) => {
    const draft = drafts[complaint.id];
    if (!draft) return;
    saveComplaintPatch(
      complaint.id,
      {
        assignedToId: draft.assignedToId || null,
        status: draft.status,
      },
      'Assignment & status updated'
    );
  };

  const handleEscalate = (complaint) => {
    saveComplaintPatch(
      complaint.id,
      { status: 'ESCALATED' },
      'Escalated to Director & Admin'
    );
  };

  return (
    <DashboardLayout
      title={`Department · ${user?.department || 'Central'}`}
      onOpenComplaintByCode={openComplaintByCode}
      actions={
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={filteredComplaints.length === 0}
            onClick={() =>
              exportComplaintsToCsv(
                filteredComplaints,
                `campus-care-hod-${(user?.department || 'dept').toLowerCase()}`
              )
            }
            className="hidden items-center gap-1.5 rounded-lg border-[1.5px] border-slate-300/90 bg-white/95 px-3 py-2 text-xs font-semibold text-slate-700 transition-colors hover:border-[#2563EB]/75 hover:bg-slate-50 disabled:opacity-50 sm:inline-flex"
          >
            <Download className="h-3.5 w-3.5" /><Tx>
            Export CSV
          </Tx></button>
          <button
            type="button"
            onClick={fetchData}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-lg border-[1.5px] border-slate-300/90 bg-white/95 px-3 py-2 text-xs font-semibold text-slate-700 transition-colors hover:border-[#2563EB]/75 hover:bg-slate-50 disabled:opacity-60 sm:text-sm"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} /><Tx>
            Refresh
          </Tx></button>
        </div>
      }
    >
      <div className="dashboard-kpi-strip grid grid-cols-2 gap-2.5 lg:grid-cols-4">
        <KpiCard
          label={`${user?.department || 'Dept'} Total`}
          value={kpis.total}
          icon={Building2}
          tone="slate"
          badgeText={
            kpis.overdueCount > 0 ? `${kpis.overdueCount} Overdue` : undefined
          }
        />
        <KpiCard
          label="Unassigned"
          value={kpis.unassigned}
          icon={UserPlus}
          tone="blue"
        />
        <KpiCard
          label="Escalated"
          value={kpis.escalated}
          icon={AlertTriangle}
          tone="rose"
        />
        <KpiCard
          label="Resolved / Closed"
          value={kpis.resolved}
          icon={CheckCircle2}
          tone="emerald"
        />
      </div>

      {/* Segmented View Switcher */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex max-w-full flex-wrap rounded-xl border-[1.5px] border-slate-300/90 bg-slate-100/90 p-1 backdrop-blur-sm">
          <button
            type="button"
            onClick={() => setActiveView('queue')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all sm:px-3.5 ${
              activeView === 'queue'
                ? 'bg-white text-slate-900 shadow-2xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <ClipboardList className="h-3.5 w-3.5 shrink-0" /><Tx>
            Department Queue
          </Tx></button>
          <button
            type="button"
            onClick={() => setActiveView('reports')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all sm:px-3.5 ${
              activeView === 'reports'
                ? 'bg-white text-slate-900 shadow-2xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <BarChart3 className="h-3.5 w-3.5 shrink-0" />
            Reports &amp; Analytics
          </button>
        </div>

        <button
          type="button"
          disabled={filteredComplaints.length === 0}
          onClick={() =>
            exportComplaintsToCsv(
              filteredComplaints,
              `campus-care-hod-${(user?.department || 'dept').toLowerCase()}`
            )
          }
          className="inline-flex items-center gap-1.5 rounded-lg border-[1.5px] border-slate-300/90 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-[#2563EB]/75 hover:bg-slate-50 disabled:opacity-50 sm:hidden"
        >
          <Download className="h-3.5 w-3.5" /><Tx>
          Export CSV
        </Tx></button>
      </div>

      {error ? (
        <div
          role="alert"
          className="mt-5 flex items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
        >
          <div className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
            <span>{t(error)}</span>
          </div>
          <button
            type="button"
            onClick={fetchData}
            className="font-semibold underline"
          ><Tx>
            Retry
          </Tx></button>
        </div>
      ) : null}

      {activeView === 'reports' ? (
        <div className="mt-6">
          <ReportsAnalyticsPanel
            complaints={filteredComplaints}
      title={t('Department Reports')}
            filenamePrefix={`campus-care-hod-${(
              user?.department || 'dept'
            ).toLowerCase()}`}
          />
        </div>
      ) : (
        <>
          {staffWorkload.length > 0 ? (
            <section className="mt-6 rounded-xl border-[1.5px] border-slate-300/90 bg-white/95 p-5 shadow-[0_4px_18px_-6px_rgba(15,23,42,0.06)] backdrop-blur-md">
              <div className="flex items-center gap-2 border-b border-slate-200/90 pb-3">
                <Users className="h-4 w-4 text-[#1D4ED8]" />
                <h2 className="font-heading text-base font-bold tracking-tight text-slate-900 sm:text-lg"><Tx>
                  Department Handler Workload
                </Tx></h2>
              </div>
              <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {staffWorkload.map((member) => (
                  <div
                    key={member.id}
                    className="flex items-center justify-between rounded-lg border-[1.5px] border-slate-300/85 bg-[#F8FAFC] px-3.5 py-2.5 transition-colors hover:border-[#2563EB]/75"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-slate-900">
                        {member.name}
                      </p>
                      <p className="text-xs text-slate-500">
                        {member.role} · {member.department || 'Central'}
                      </p>
                    </div>
                    <div className="tabular-nums text-right">
                      <span className="font-heading block text-base font-bold text-[#1D4ED8]">
                        {member.activeCount} active
                      </span>
                      <span className="text-xs text-slate-500">
                        {member.totalAssigned} total
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          ) : null}

          <section className="mt-6 overflow-hidden rounded-xl border-[1.5px] border-slate-300/90 bg-white/95 shadow-[0_4px_18px_-6px_rgba(15,23,42,0.06)] backdrop-blur-md">
            <div className="space-y-3 border-b border-slate-300/85 px-5 py-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-heading text-lg font-bold tracking-tight text-slate-900 sm:text-xl">
                    Department Grievance Queue ({filteredComplaints.length})
                  </h2>
                </div>

                <label className="relative w-full sm:w-56">
                  <Search className="pointer-events-none absolute left-2.5 top-2 h-3.5 w-3.5 text-slate-400" />
                  <input
                    type="search"
                    aria-label={t('Search department cases')}
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={t('Search cases')}
                    className="w-full rounded-lg border-[1.5px] border-slate-300/90 bg-white py-1.5 pr-3 pl-8 text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#2563EB] focus:outline-hidden"
                  />
                </label>
              </div>

              <QuickFilterPills
                complaints={complaints}
                value={quickFilter}
                onChange={setQuickFilter}
              />
            </div>

            {loading ? (
              <CardListSkeleton count={3} />
            ) : filteredComplaints.length === 0 ? (
              <EmptyStatePanel
                icon={ClipboardList}
                title={t('No complaints match in {department}', { department: t(user?.department || 'department') })}
                description={t('Department cases will appear here.')}
                action={
                  complaints.length > 0 ? (
                    <button
                      type="button"
                      onClick={() => {
                        setQuickFilter('ALL');
                        setSearchQuery('');
                      }}
                      className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    ><Tx>
                      Clear All Filters
                    </Tx></button>
                  ) : null
                }
              />
            ) : (
              <div className="divide-y divide-slate-200/90">
                {filteredComplaints.map((c) => {
                  const draft = drafts[c.id] || {
                    assignedToId: c.assignedToId || '',
                    status: c.status,
                  };
                  const rowFeedback = feedback[c.id];
                  const isSaving = savingId === c.id;
                  const isProtected =
                    c.isSensitive ||
                    !c.student ||
                    c.student.name === 'Protected Identity (Sensitive)';

                  return (
                    <div key={c.id} className="p-5 transition-colors hover:bg-[#F8FAFC]/80">
                      <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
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
                            <span className="text-xs font-medium text-[#1D4ED8]">
                              {c.category}
                            </span>
                            {c.attachments?.length > 0 ? (
                              <span className="tabular-nums inline-flex items-center gap-1 rounded border border-slate-200 bg-slate-50 px-2 py-0.5 text-xs font-semibold text-slate-700">
                                <Paperclip className="h-3 w-3" />
                                {c.attachments.length}
                              </span>
                            ) : null}
                            {c.isSensitive ? <SensitiveBadge /> : null}
                          </div>

                          <h3 className="font-heading text-base font-bold tracking-tight text-slate-900 sm:text-lg">
                            {c.title}
                          </h3>
                          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-1 text-xs text-slate-500">
                            {isProtected ? (
                              <span className="inline-flex items-center gap-1 font-semibold text-amber-800">
                                <Lock className="h-3.5 w-3.5" /><Tx>
                                Protected Identity (Sensitive)
                              </Tx></span>
                            ) : (
                              <span>
                                Submitted by{' '}
                                <strong className="text-slate-800">
                                  {c.student.name}
                                </strong>{' '}
                                ({c.student.email})
                              </span>
                            )}
                            <span className="font-mono tabular-nums">
                              Filed {new Date(c.createdAt).toLocaleDateString()}
                            </span>
                          </div>

                          <div className="flex flex-wrap items-center gap-2 pt-2">
                            <button
                              type="button"
                              onClick={() =>
                                setDrawerState({ id: c.id, tab: 'overview' })
                              }
                              className="inline-flex items-center gap-1 rounded-lg border-[1.5px] border-slate-300/90 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-[#2563EB]/75 hover:bg-slate-50"
                            >
                              <Eye className="h-3.5 w-3.5" /><Tx>
                              Timeline
                            </Tx></button>
                            <button
                              type="button"
                              onClick={() =>
                                setDrawerState({ id: c.id, tab: 'internal' })
                              }
                              className="inline-flex items-center gap-1 rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1.5 text-xs font-semibold text-amber-800 hover:bg-amber-100"
                            >
                              <Lock className="h-3.5 w-3.5" /><Tx>
                              Notes
                            </Tx></button>
                            <button
                              type="button"
                              onClick={() =>
                                setDrawerState({ id: c.id, tab: 'conversation' })
                              }
                              className="inline-flex items-center gap-1 rounded-lg border border-blue-200 bg-blue-50 px-2.5 py-1.5 text-xs font-semibold text-[#1D4ED8] hover:bg-blue-100"
                            >
                              <MessageSquare className="h-3.5 w-3.5" /><Tx>
                              Chat
                            </Tx></button>
                          </div>
                        </div>

                        <details className="w-full shrink-0 xl:w-[490px]">
                          <summary className="cursor-pointer text-xs font-semibold text-[#2563EB]">
                            Assign &amp; update
                          </summary>
                          <div className="mt-3 grid w-full grid-cols-1 gap-2.5 rounded-xl border-[1.5px] border-slate-300/85 bg-[#F8FAFC] p-3.5 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-12">
                          <div className="xl:col-span-5">
                            <label
                              htmlFor={`hod-staff-${c.id}`}
                              className="block text-xs font-semibold uppercase tracking-wide text-slate-600"
                            ><Tx>
                              Assign Staff
                            </Tx></label>
                            <select
                              id={`hod-staff-${c.id}`}
                              value={draft.assignedToId}
                              onChange={(e) =>
                                handleAssigneeChange(c.id, e.target.value)
                              }
                              className="ui-select mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs font-medium text-slate-900 focus:border-[#1D4ED8] focus:outline-hidden"
                            >
                              <option value=""><Tx>Unassigned</Tx></option>
                              {sortedStaff.map((member) => (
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

                          <div className="xl:col-span-4">
                            <label
                              htmlFor={`hod-status-${c.id}`}
                              className="block text-xs font-semibold uppercase tracking-wide text-slate-600"
                            ><Tx>
                              Status
                            </Tx></label>
                            <select
                              id={`hod-status-${c.id}`}
                              value={draft.status}
                              onChange={(e) =>
                                handleStatusChange(c.id, e.target.value)
                              }
                              className="ui-select mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs font-medium text-slate-900 focus:border-[#1D4ED8] focus:outline-hidden"
                            >
                              {STATUSES.map((st) => (
                                <option key={st} value={st}>
                                  {t(STATUS_LABELS[st])}
                                </option>
                              ))}
                            </select>
                          </div>

                          <div className="flex items-end gap-1.5 sm:col-span-2 lg:col-span-2 xl:col-span-3">
                            <button
                              type="button"
                              onClick={() => handleSave(c)}
                              disabled={isSaving}
                              className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg bg-[#0F172A] px-2.5 py-2 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
                            >
                              {isSaving ? (
                                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                              ) : (
                                <Save className="h-3.5 w-3.5" />
                              )}
                              Save
                            </button>
                          </div>

                          {c.status !== 'ESCALATED' ? (
                            <div className="sm:col-span-2 lg:col-span-4 xl:col-span-12">
                              <button
                                type="button"
                                onClick={() => handleEscalate(c)}
                                disabled={isSaving}
                                className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-800 transition-colors hover:bg-rose-100 disabled:opacity-60"
                              >
                                <AlertTriangle className="h-3.5 w-3.5" /><Tx>
                                Escalate to Director
                              </Tx></button>
                            </div>
                          ) : null}
                          </div>
                        </details>
                      </div>

                      {rowFeedback ? (
                        <p
                          className={`mt-2 text-xs font-semibold ${
                            rowFeedback.type === 'success'
                              ? 'text-emerald-700'
                              : 'text-rose-700'
                          }`}
                        >
                          {t(rowFeedback.message)}
                        </p>
                      ) : null}
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </>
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
