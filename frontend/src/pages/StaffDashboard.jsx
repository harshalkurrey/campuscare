import { TranslationText as Tx } from '../context/LanguageContext';
import { useLanguage } from '../context/LanguageContext';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
  ClipboardList,
  Clock,
  Eye,
  Loader2,
  Lock,
  MessageSquare,
  Paperclip,
  RefreshCw,
  Save,
  Search,
  UserCheck,
  Wrench,
} from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout';
import KpiCard from '../components/KpiCard';
import ComplaintDetailDrawer from '../components/ComplaintDetailDrawer';
import QuickFilterPills, {
  matchesQuickFilter,
} from '../components/QuickFilterPills';
import { CardListSkeleton, EmptyStatePanel } from '../components/Skeletons';
import {
  PriorityBadge,
  SensitiveBadge,
  SlaBadge,
  StatusBadge,
} from '../components/Badges';
import apiClient, { getApiErrorMessage } from '../api/client';
import {
  STAFF_ACTION_STATUSES,
  STATUS_LABELS,
} from '../constants/campus';

export default function StaffDashboard() {
  const { t } = useLanguage();
  const [searchParams, setSearchParams] = useSearchParams();
  const [complaints, setComplaints] = useState([]);
  const [drafts, setDrafts] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [savingId, setSavingId] = useState(null);
  const [feedback, setFeedback] = useState({});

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
        status: c.status,
        resolutionNote: c.resolutionNote || '',
      };
    }
    setDrafts(next);
  };

  const fetchAssignedComplaints = useCallback(async () => {
    try {
      setError('');
      setLoading(true);
      const { data } = await apiClient.get('/complaints');
      const list = data.complaints || [];
      setComplaints(list);
      hydrateDrafts(list);
      return list;
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load assigned complaints'));
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAssignedComplaints().then((list) => {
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

  const kpis = useMemo(() => {
    const overdueCount = complaints.filter((c) => c.isOverdue).length;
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
      completed: complaints.filter((c) =>
        ['RESOLVED', 'CLOSED', 'REJECTED'].includes(c.status)
      ).length,
      overdueCount,
    };
  }, [complaints]);

  const filteredComplaints = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return complaints.filter((c) => {
      if (!matchesQuickFilter(c, quickFilter)) return false;
      if (q) {
        const haystack = [
          c.complaintCode,
          c.title,
          c.category,
          c.department,
          c.description,
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [complaints, quickFilter, searchQuery]);

  const handleDraftChange = (id, field, value) => {
    setDrafts((prev) => ({
      ...prev,
      [id]: {
        ...prev[id],
        [field]: value,
      },
    }));
    setFeedback((prev) => ({ ...prev, [id]: null }));
  };

  const handleSave = async (complaint) => {
    const draft = drafts[complaint.id];
    if (!draft) return;

    setSavingId(complaint.id);
    setFeedback((prev) => ({ ...prev, [complaint.id]: null }));

    try {
      const { data } = await apiClient.patch(`/complaints/${complaint.id}`, {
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
          status: updated.status,
          resolutionNote: updated.resolutionNote || '',
        },
      }));
      setFeedback((prev) => ({
        ...prev,
        [updated.id]: { type: 'success', message: 'Status & resolution saved' },
      }));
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

  return (
    <DashboardLayout
      title="Staff Queue"
      onOpenComplaintByCode={openComplaintByCode}
      actions={
        <button
          type="button"
          onClick={fetchAssignedComplaints}
          disabled={loading}
          className="inline-flex items-center gap-1.5 rounded-lg border-[1.5px] border-slate-300/90 bg-white/95 px-3 py-2 text-xs font-semibold text-slate-700 transition-colors hover:border-[#2563EB]/75 hover:bg-slate-50 disabled:opacity-60 sm:text-sm"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} /><Tx>
          Refresh
        </Tx></button>
      }
    >
      <div className="dashboard-kpi-strip grid grid-cols-2 gap-2.5 lg:grid-cols-4">
        <KpiCard
          label="Assigned to Me"
          value={kpis.total}
          icon={UserCheck}
          tone="slate"
        />
        <KpiCard
          label="Awaiting Action"
          value={kpis.pending}
          icon={Clock}
          tone="blue"
        />
        <KpiCard
          label="In Progress"
          value={kpis.inProgress}
          icon={Wrench}
          tone={kpis.overdueCount > 0 ? 'rose' : 'amber'}
          badgeText={
            kpis.overdueCount > 0 ? `${kpis.overdueCount} Overdue` : undefined
          }
        />
        <KpiCard
          label="Resolved / Closed"
          value={kpis.completed}
          icon={CheckCircle2}
          tone="emerald"
        />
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
            onClick={fetchAssignedComplaints}
            className="font-semibold underline"
          ><Tx>
            Retry
          </Tx></button>
        </div>
      ) : null}

      <section className="mt-6 overflow-hidden rounded-xl border-[1.5px] border-slate-300/90 bg-white/95 shadow-[0_4px_18px_-6px_rgba(15,23,42,0.06)] backdrop-blur-md">
        <div className="space-y-3 border-b border-slate-300/85 px-5 py-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-heading text-lg font-bold tracking-tight text-slate-900 sm:text-xl">
                Assigned Cases ({filteredComplaints.length})
              </h2>
            </div>

            <label className="relative w-full sm:w-56">
              <Search className="pointer-events-none absolute left-2.5 top-2 h-3.5 w-3.5 text-slate-400" />
              <input
                type="search"
                aria-label={t('Search assigned cases')}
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
            title={t('No assigned complaints match your view')}
            description={t('Assigned cases will appear here.')}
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
                status: c.status,
                resolutionNote: c.resolutionNote || '',
              };
              const rowFeedback = feedback[c.id];
              const isSaving = savingId === c.id;
              const currentNotInStaffOptions = !STAFF_ACTION_STATUSES.includes(
                draft.status
              );
              const isProtected =
                c.isSensitive &&
                (!c.student ||
                  c.student.name === 'Protected Identity (Sensitive)');

              return (
                <article key={c.id} className="p-5 transition-colors hover:bg-[#F8FAFC]/80">
                  <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200/90 pb-4">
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
                        {c.attachments?.length > 0 ? (
                          <span className="tabular-nums inline-flex items-center gap-1 rounded border border-slate-200 bg-slate-50 px-2 py-0.5 text-xs font-semibold text-slate-700">
                            <Paperclip className="h-3 w-3" />
                            {c.attachments.length}
                          </span>
                        ) : null}
                        {c.isSensitive ? <SensitiveBadge compact /> : null}
                      </div>
                      <h3 className="font-heading text-base font-bold tracking-tight text-slate-900 sm:text-lg">
                        {c.title}
                      </h3>
                      <p className="text-xs font-medium text-[#1D4ED8]">
                        Category: {c.category}
                      </p>
                    </div>

                    <div className="text-left text-xs text-slate-500 sm:text-right">
                      {isProtected ? (
                        <p className="inline-flex items-center gap-1 font-semibold text-amber-800">
                          <Lock className="h-3.5 w-3.5" /><Tx>
                          Protected Identity (Sensitive)
                        </Tx></p>
                      ) : (
                        <>
                          <p className="font-semibold text-slate-800">
                            {c.student?.name}
                          </p>
                          <p>{c.student?.email}</p>
                        </>
                      )}
                      <p className="font-mono tabular-nums mt-1 text-xs text-slate-400">
                        Filed {new Date(c.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setDrawerState({ id: c.id, tab: 'overview' })
                      }
                      className="inline-flex items-center gap-1.5 rounded-lg border-[1.5px] border-slate-300/90 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-[#2563EB]/75 hover:bg-slate-50"
                    >
                      <Eye className="h-3.5 w-3.5" /><Tx>
                      Timeline
                    </Tx></button>
                    <button
                      type="button"
                      onClick={() =>
                        setDrawerState({ id: c.id, tab: 'conversation' })
                      }
                      className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-semibold text-[#1D4ED8] hover:bg-blue-100"
                    >
                      <MessageSquare className="h-3.5 w-3.5" /><Tx>
                      Chat
                    </Tx></button>
                    <button
                      type="button"
                      onClick={() =>
                        setDrawerState({ id: c.id, tab: 'internal' })
                      }
                      className="inline-flex items-center gap-1.5 rounded-lg border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-800 hover:bg-amber-100"
                    >
                      <Lock className="h-3.5 w-3.5" /><Tx>
                      Notes
                    </Tx></button>
                  </div>

                  <details className="mt-3">
                    <summary className="cursor-pointer text-xs font-semibold text-[#2563EB]"><Tx>
                      Update case
                    </Tx></summary>
                    <div className="mt-3 grid grid-cols-1 gap-4 rounded-xl border-[1.5px] border-slate-300/85 bg-[#F8FAFC] p-4 md:grid-cols-12">
                    <div className="md:col-span-4 xl:col-span-3">
                      <label
                        htmlFor={`staff-status-${c.id}`}
                        className="block text-xs font-semibold uppercase tracking-wide text-slate-600"
                      ><Tx>
                        Quick Status
                      </Tx></label>
                      <select
                        id={`staff-status-${c.id}`}
                        value={draft.status}
                        onChange={(e) =>
                          handleDraftChange(c.id, 'status', e.target.value)
                        }
                        className="ui-select mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-900 focus:border-[#1D4ED8] focus:outline-hidden"
                      >
                        {currentNotInStaffOptions ? (
                          <option value={draft.status} disabled>
                            {t('Current: {status}', { status: t(STATUS_LABELS[draft.status] || draft.status) })}
                          </option>
                        ) : null}
                        {STAFF_ACTION_STATUSES.map((st) => (
                          <option key={st} value={st}>
                            {t(STATUS_LABELS[st])}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="md:col-span-5 xl:col-span-7">
                      <label
                        htmlFor={`staff-note-${c.id}`}
                        className="block text-xs font-semibold uppercase tracking-wide text-slate-600"
                      ><Tx>
                        Resolution Note
                      </Tx></label>
                      <textarea
                        id={`staff-note-${c.id}`}
                        rows={2}
                        value={draft.resolutionNote}
                        onChange={(e) =>
                          handleDraftChange(
                            c.id,
                            'resolutionNote',
                            e.target.value
                          )
                        }
                        placeholder={t('Document findings, action taken, or clarification requested...')}
                        className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-[#1D4ED8] focus:outline-hidden"
                      />
                    </div>

                    <div className="flex flex-col justify-end md:col-span-3 xl:col-span-2">
                      <button
                        type="button"
                        onClick={() => handleSave(c)}
                        disabled={isSaving}
                        className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#0F172A] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-slate-800 disabled:opacity-60"
                      >
                        {isSaving ? (
                          <>
                            <Loader2 className="h-3.5 w-3.5 animate-spin" /><Tx>
                            Saving...
                          </Tx></>
                        ) : (
                          <>
                            <Save className="h-3.5 w-3.5" /><Tx>
                            Save Update
                          </Tx></>
                        )}
                      </button>
                    </div>
                    </div>
                  </details>

                  {rowFeedback ? (
                    <p
                      className={`mt-2.5 text-xs font-semibold ${
                        rowFeedback.type === 'success'
                          ? 'text-emerald-700'
                          : 'text-rose-700'
                      }`}
                    >
                      {t(rowFeedback.message)}
                    </p>
                  ) : null}
                </article>
              );
            })}
          </div>
        )}
      </section>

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
