import { TranslationText as Tx } from '../context/LanguageContext';
import { useLanguage } from '../context/LanguageContext';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  AlertTriangle,
  BarChart3,
  CheckCircle2,
  ClipboardList,
  Crown,
  Download,
  Eye,
  Loader2,
  Lock,
  MessageSquare,
  Paperclip,
  RefreshCw,
  RotateCcw,
  Save,
  Search,
} from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout';
import KpiCard from '../components/KpiCard';
import ComplaintDetailDrawer from '../components/ComplaintDetailDrawer';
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
  DIRECTOR_DECISION_STATUSES,
  STATUS_LABELS,
} from '../constants/campus';

export default function DirectorDashboard() {
  const { t } = useLanguage();
  const [searchParams, setSearchParams] = useSearchParams();
  const [complaints, setComplaints] = useState([]);
  const [drafts, setDrafts] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [savingId, setSavingId] = useState(null);
  const [feedback, setFeedback] = useState({});

  const [activeView, setActiveView] = useState('oversight');
  const [searchQuery, setSearchQuery] = useState(() => searchParams.get('q') || '');
  const [drawerState, setDrawerState] = useState({
    id: null,
    tab: 'overview',
  });

  const hydrateDrafts = (list) => {
    const next = {};
    for (const c of list) {
      next[c.id] = {
        status: DIRECTOR_DECISION_STATUSES.includes(c.status)
          ? c.status
          : 'RESOLVED',
        resolutionNote: c.resolutionNote || '',
      };
    }
    setDrafts(next);
  };

  const fetchComplaints = useCallback(async () => {
    try {
      setError('');
      setLoading(true);
      const { data } = await apiClient.get('/complaints');
      const list = data.complaints || [];
      setComplaints(list);
      hydrateDrafts(list);
      return list;
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load executive overview'));
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchComplaints().then((list) => {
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
    return {
      total: complaints.length,
      escalated: complaints.filter((c) => c.status === 'ESCALATED').length,
      appealed: complaints.filter((c) => c.status === 'APPEAL_SUBMITTED').length,
      resolved: complaints.filter((c) =>
        ['RESOLVED', 'CLOSED'].includes(c.status)
      ).length,
      overdueCount: complaints.filter((c) => c.isOverdue).length,
    };
  }, [complaints]);

  const filteredAllComplaints = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return complaints;
    return complaints.filter((c) => {
      const text = [
        c.complaintCode,
        c.title,
        c.category,
        c.department,
        c.student?.name,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return text.includes(q);
    });
  }, [complaints, searchQuery]);

  const executiveQueue = useMemo(() => {
    return filteredAllComplaints.filter((c) =>
      ['ESCALATED', 'APPEAL_SUBMITTED'].includes(c.status)
    );
  }, [filteredAllComplaints]);

  const departmentSummary = useMemo(() => {
    const map = {};
    for (const c of complaints) {
      const dept = c.department || 'Unassigned';
      if (!map[dept]) {
        map[dept] = {
          department: dept,
          total: 0,
          active: 0,
          escalatedOrAppeal: 0,
          resolved: 0,
        };
      }
      map[dept].total += 1;
      if (['ESCALATED', 'APPEAL_SUBMITTED'].includes(c.status)) {
        map[dept].escalatedOrAppeal += 1;
      } else if (['RESOLVED', 'CLOSED'].includes(c.status)) {
        map[dept].resolved += 1;
      } else {
        map[dept].active += 1;
      }
    }
    return Object.values(map).sort((a, b) => b.total - a.total);
  }, [complaints]);

  const handleDecisionChange = (id, field, value) => {
    setDrafts((prev) => ({
      ...prev,
      [id]: {
        ...prev[id],
        [field]: value,
      },
    }));
    setFeedback((prev) => ({ ...prev, [id]: null }));
  };

  const handleSaveDecision = async (complaint) => {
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
      setFeedback((prev) => ({
        ...prev,
        [updated.id]: {
          type: 'success',
          message: t('Executive decision saved ({status})', { status: t(STATUS_LABELS[updated.status]) }),
        },
      }));
      window.dispatchEvent(new CustomEvent('campus-care:refresh-notifications'));
    } catch (err) {
      setFeedback((prev) => ({
        ...prev,
        [complaint.id]: {
          type: 'error',
          message: getApiErrorMessage(err, 'Failed to save decision'),
        },
      }));
    } finally {
      setSavingId(null);
    }
  };

  return (
    <DashboardLayout
      title="Director Oversight"
      onOpenComplaintByCode={openComplaintByCode}
      actions={
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={filteredAllComplaints.length === 0}
            onClick={() =>
              exportComplaintsToCsv(
                filteredAllComplaints,
                'campus-care-director-report'
              )
            }
            className="hidden items-center gap-1.5 rounded-lg border-[1.5px] border-slate-300/90 bg-white/95 px-3 py-2 text-xs font-semibold text-slate-700 transition-colors hover:border-[#2563EB]/75 hover:bg-slate-50 disabled:opacity-50 sm:inline-flex"
          >
            <Download className="h-3.5 w-3.5" /><Tx>
            Export CSV
          </Tx></button>
          <button
            type="button"
            onClick={fetchComplaints}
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
          label="Total Campus Cases"
          value={kpis.total}
          icon={Crown}
          tone="slate"
          badgeText={
            kpis.overdueCount > 0 ? `${kpis.overdueCount} Overdue` : undefined
          }
        />
        <KpiCard
          label="Escalated Cases"
          value={kpis.escalated}
          icon={AlertTriangle}
          tone="rose"
        />
        <KpiCard
          label="Appeals Pending"
          value={kpis.appealed}
          icon={RotateCcw}
          tone="amber"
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
            onClick={() => setActiveView('oversight')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all sm:px-3.5 ${
              activeView === 'oversight'
                ? 'bg-white text-slate-900 shadow-2xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Crown className="h-3.5 w-3.5 shrink-0" /><Tx>
            Executive Oversight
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

        <label className="relative order-3 w-full sm:order-none sm:ml-auto sm:w-64">
          <Search className="pointer-events-none absolute left-2.5 top-2 h-3.5 w-3.5 text-slate-400" />
          <input
            type="search"
            aria-label={t('Search complaints')}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t('Search complaints')}
            className="w-full rounded-lg border-[1.5px] border-slate-300/90 bg-white py-1.5 pr-3 pl-8 text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#2563EB] focus:outline-hidden"
          />
        </label>

        <button
          type="button"
          disabled={filteredAllComplaints.length === 0}
          onClick={() =>
            exportComplaintsToCsv(
              filteredAllComplaints,
              'campus-care-director-report'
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
            onClick={fetchComplaints}
            className="font-semibold underline"
          ><Tx>
            Retry
          </Tx></button>
        </div>
      ) : null}

      {activeView === 'reports' ? (
        <div className="mt-6">
          <ReportsAnalyticsPanel
            complaints={filteredAllComplaints}
            title={t('Executive Campus Analytics & Reports')}
            filenamePrefix="campus-care-director-report"
          />
        </div>
      ) : (
        <>
          <section className="mt-6 overflow-hidden rounded-xl border-[1.5px] border-rose-300/90 bg-white/95 shadow-[0_4px_18px_-6px_rgba(15,23,42,0.06)] backdrop-blur-md">
            <div className="border-b border-rose-200 bg-rose-50/50 px-5 py-4">
              <h2 className="font-heading flex items-center gap-2 text-lg font-bold tracking-tight text-slate-900 sm:text-xl">
                <AlertTriangle className="h-4 w-4 text-rose-600" />
                Priority Executive Review ({executiveQueue.length})
              </h2>
              <p className="text-sm text-slate-600"><Tx>
                Cases marked ESCALATED or APPEAL_SUBMITTED requiring final
                decision (REOPENED, RESOLVED, or CLOSED)
              </Tx></p>
            </div>

            {loading ? (
              <CardListSkeleton count={2} />
            ) : executiveQueue.length === 0 ? (
              <EmptyStatePanel
                icon={CheckCircle2}
                title={t('No escalated or appealed cases pending')}
                description={t('No escalated cases or appeals are pending.')}
              />
            ) : (
              <div className="divide-y divide-slate-200/90">
                {executiveQueue.map((c) => {
                  const draft = drafts[c.id] || {
                    status: 'RESOLVED',
                    resolutionNote: c.resolutionNote || '',
                  };
                  const rowFeedback = feedback[c.id];
                  const isSaving = savingId === c.id;

                  return (
                    <div key={c.id} className="p-5 transition-colors hover:bg-rose-50/25">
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
                          {c.appealReason ? (
                            <details className="mt-2">
                              <summary className="cursor-pointer text-xs font-semibold text-orange-800"><Tx>
                                Appeal reason
                              </Tx></summary>
                              <div className="mt-2 rounded-lg border border-orange-200 bg-orange-50 px-3.5 py-2.5 text-xs text-orange-900">
                                {c.appealReason}
                              </div>
                            </details>
                          ) : null}

                          <div className="flex flex-wrap items-center gap-2 pt-1">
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
                                setDrawerState({ id: c.id, tab: 'conversation' })
                              }
                              className="inline-flex items-center gap-1 rounded-lg border border-blue-200 bg-blue-50 px-2.5 py-1.5 text-xs font-semibold text-[#1D4ED8] hover:bg-blue-100"
                            >
                              <MessageSquare className="h-3.5 w-3.5" /><Tx>
                              Chat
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
                          <p className="font-mono tabular-nums mt-1 text-xs text-slate-400">
                            Filed {new Date(c.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                      </div>

                      <details className="mt-3">
                        <summary className="cursor-pointer text-xs font-semibold text-[#2563EB]"><Tx>
                          Record decision
                        </Tx></summary>
                        <div className="mt-3 grid grid-cols-1 gap-3 rounded-xl border-[1.5px] border-slate-300/85 bg-[#F8FAFC] p-4 md:grid-cols-12">
                        <div className="md:col-span-3">
                          <label
                            htmlFor={`dir-decision-${c.id}`}
                            className="block text-xs font-semibold uppercase tracking-wide text-slate-600"
                          ><Tx>
                            Final Decision
                          </Tx></label>
                          <select
                            id={`dir-decision-${c.id}`}
                            value={draft.status}
                            onChange={(e) =>
                              handleDecisionChange(
                                c.id,
                                'status',
                                e.target.value
                              )
                            }
                            className="ui-select mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-900 focus:border-[#1D4ED8] focus:outline-hidden"
                          >
                            {DIRECTOR_DECISION_STATUSES.map((st) => (
                              <option key={st} value={st}>
                                {t(STATUS_LABELS[st])} ({st})
                              </option>
                            ))}
                          </select>
                        </div>

                        <div className="md:col-span-7">
                          <label
                            htmlFor={`dir-note-${c.id}`}
                            className="block text-xs font-semibold uppercase tracking-wide text-slate-600"
                          ><Tx>
                            Director Decision Note
                          </Tx></label>
                          <input
                            id={`dir-note-${c.id}`}
                            type="text"
                            value={draft.resolutionNote}
                            onChange={(e) =>
                              handleDecisionChange(
                                c.id,
                                'resolutionNote',
                                e.target.value
                              )
                            }
                            placeholder={t('Record executive directive or resolution explanation...')}
                            className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-[#1D4ED8] focus:outline-hidden"
                          />
                        </div>

                        <div className="flex flex-col justify-end md:col-span-2">
                          <button
                            type="button"
                            onClick={() => handleSaveDecision(c)}
                            disabled={isSaving}
                            className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#0F172A] px-3 py-2 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
                          >
                            {isSaving ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            ) : (
                              <Save className="h-3.5 w-3.5" />
                            )}
                            Apply Decision
                          </button>
                        </div>
                        </div>
                      </details>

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

          <section className="mt-6 overflow-hidden rounded-xl border-[1.5px] border-slate-300/90 bg-white/95 shadow-[0_4px_18px_-6px_rgba(15,23,42,0.06)] backdrop-blur-md">
            <div className="border-b border-slate-300/85 px-5 py-4">
              <h2 className="font-heading flex items-center gap-2 text-lg font-bold tracking-tight text-slate-900 sm:text-xl">
                <BarChart3 className="h-4 w-4 text-[#1D4ED8]" /><Tx>
                Department Performance Summary
              </Tx></h2>
              <p className="text-sm text-slate-500"><Tx>
                Resolution throughput and escalation load across campus
                departments
              </Tx></p>
            </div>

            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200/90 text-left text-sm">
                <thead className="border-b border-slate-300/85 bg-[#F8FAFC] text-xs font-semibold uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-5 py-3"><Tx>Department</Tx></th>
                    <th className="px-5 py-3"><Tx>Total Cases</Tx></th>
                    <th className="px-5 py-3"><Tx>Active</Tx></th>
                    <th className="px-5 py-3"><Tx>Escalated / Appealed</Tx></th>
                    <th className="px-5 py-3"><Tx>Resolved / Closed</Tx></th>
                    <th className="px-5 py-3"><Tx>Resolution Rate</Tx></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/90 bg-white/80">
                  {departmentSummary.map((row) => {
                    const rate =
                      row.total > 0
                        ? Math.round((row.resolved / row.total) * 100)
                        : 0;
                    return (
                      <tr key={row.department} className="transition-colors hover:bg-[#F8FAFC]">
                        <td className="px-5 py-3.5 font-semibold text-slate-900">
                          {row.department}
                        </td>
                        <td className="font-heading tabular-nums px-5 py-3.5 font-bold text-slate-700">
                          {row.total}
                        </td>
                        <td className="font-heading tabular-nums px-5 py-3.5 font-bold text-[#1D4ED8]">
                          {row.active}
                        </td>
                        <td className="font-heading tabular-nums px-5 py-3.5 font-bold text-rose-700">
                          {row.escalatedOrAppeal}
                        </td>
                        <td className="font-heading tabular-nums px-5 py-3.5 font-bold text-emerald-700">
                          {row.resolved}
                        </td>
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-2.5">
                            <div className="h-2 w-24 overflow-hidden rounded-full bg-slate-200">
                              <div
                                className="h-full rounded-full bg-emerald-600"
                                style={{ width: `${rate}%` }}
                              />
                            </div>
                            <span className="tabular-nums font-mono text-xs font-semibold text-slate-700">
                              {rate}%
                            </span>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>

          <section className="mt-6 rounded-xl border-[1.5px] border-slate-300/90 bg-white/95 p-5 shadow-[0_4px_18px_-6px_rgba(15,23,42,0.06)] backdrop-blur-md">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/90 pb-3">
              <div className="flex items-center gap-2">
                <ClipboardList className="h-4 w-4 text-slate-700" />
                <h2 className="font-heading text-lg font-bold tracking-tight text-slate-900 sm:text-xl">
                  All Campus Cases ({filteredAllComplaints.length})
                </h2>
              </div>
              <span className="text-xs text-slate-500"><Tx>
                Click any case to inspect timeline, evidence, or notes
              </Tx></span>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
              {filteredAllComplaints.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setDrawerState({ id: c.id, tab: 'overview' })}
                  className="flex items-start justify-between gap-3 rounded-xl border-[1.5px] border-slate-300/90 bg-[#F8FAFC]/95 p-4 text-left transition-colors hover:border-[#2563EB]/75 hover:bg-blue-50/35"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="tabular-nums font-mono text-xs font-bold text-slate-900">
                        {c.complaintCode}
                      </span>
                      <StatusBadge status={c.status} />
                      <PriorityBadge priority={c.priority} />
                      <SlaBadge
                        slaDeadline={c.slaDeadline}
                        status={c.status}
                        isOverdue={c.isOverdue}
                        resolvedAt={c.resolvedAt}
                        compact
                      />
                    </div>
                    <p className="mt-1.5 truncate text-sm font-bold text-slate-900">
                      {c.title}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {c.department} · {c.category}
                    </p>
                  </div>
                  <Eye className="mt-1 h-4 w-4 shrink-0 text-slate-400" />
                </button>
              ))}
            </div>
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
