import { TranslationText as Tx } from '../context/LanguageContext';
import { useLanguage } from '../context/LanguageContext';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  Clock,
  Eye,
  FileText,
  Image as ImageIcon,
  Loader2,
  MessageSquare,
  Paperclip,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  LockKeyhole,
  Upload,
  Wrench,
  X,
} from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout';
import KpiCard from '../components/KpiCard';
import ComplaintDetailDrawer from '../components/ComplaintDetailDrawer';
import QuickFilterPills, {
  matchesQuickFilter,
} from '../components/QuickFilterPills';
import {
  CardListSkeleton,
  EmptyStatePanel,
  TableSkeleton,
} from '../components/Skeletons';
import {
  PriorityBadge,
  SensitiveBadge,
  SlaBadge,
  StatusBadge,
} from '../components/Badges';
import apiClient, { getApiErrorMessage } from '../api/client';
import {
  COMPLAINT_CATEGORIES,
  DEPARTMENTS,
  PRIORITIES,
} from '../constants/campus';
import { useAuth } from '../context/AuthContext';

const INITIAL_FORM = {
  title: '',
  category: COMPLAINT_CATEGORIES[0],
  department: DEPARTMENTS[0],
  priority: 'NORMAL',
  description: '',
  isSensitive: false,
};

const ALLOWED_FILE_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'application/pdf',
]);
const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024;

function formatBytes(bytes) {
  if (!bytes || bytes < 1024) return `${bytes || 0} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export default function StudentDashboard() {
  const { t } = useLanguage();
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();

  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [searchQuery, setSearchQuery] = useState(() => searchParams.get('q') || '');
  const [quickFilter, setQuickFilter] = useState('ALL');

  const [modalOpen, setModalOpen] = useState(false);
  const [modalStep, setModalStep] = useState(1);
  const [form, setForm] = useState(() => ({
    ...INITIAL_FORM,
    department:
      user?.department && DEPARTMENTS.includes(user.department)
        ? user.department
        : DEPARTMENTS[0],
  }));
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [pendingComplaint, setPendingComplaint] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [formError, setFormError] = useState('');
  const [createdBanner, setCreatedBanner] = useState(null);

  const [drawerState, setDrawerState] = useState({
    id: null,
    tab: 'overview',
  });

  const fetchComplaints = useCallback(async () => {
    try {
      setError('');
      setLoading(true);
      const { data } = await apiClient.get('/complaints');
      const list = data.complaints || [];
      setComplaints(list);
      return list;
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load your complaints'));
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
    const pendingStatuses = new Set([
      'SUBMITTED',
      'UNDER_REVIEW',
      'AWAITING_ASSIGNMENT',
      'ASSIGNED',
    ]);
    const resolvedStatuses = new Set(['RESOLVED', 'CLOSED']);
    const overdueCount = complaints.filter((c) => c.isOverdue).length;
    return {
      total: complaints.length,
      pending: complaints.filter((c) => pendingStatuses.has(c.status)).length,
      inProgress: complaints.filter((c) =>
        [
          'IN_PROGRESS',
          'AWAITING_STUDENT_RESPONSE',
          'REOPENED',
          'ESCALATED',
          'APPEAL_SUBMITTED',
        ].includes(c.status)
      ).length,
      resolved: complaints.filter((c) => resolvedStatuses.has(c.status)).length,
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

  const resetModalState = () => {
    setForm({
      ...INITIAL_FORM,
      department:
        user?.department && DEPARTMENTS.includes(user.department)
          ? user.department
          : DEPARTMENTS[0],
    });
    setSelectedFiles([]);
    setPendingComplaint(null);
    setUploadProgress(0);
    setFormError('');
    setModalStep(1);
  };

  const openModal = () => {
    resetModalState();
    setModalOpen(true);
  };

  const closeModal = () => {
    if (!submitting) {
      setModalOpen(false);
    }
  };

  const handleFilePick = (e) => {
    const incoming = Array.from(e.target.files || []);
    e.target.value = '';
    if (incoming.length === 0) return;

    setFormError('');
    const combined = [...selectedFiles, ...incoming];
    if (combined.length > 5) {
      setFormError('You can attach at most 5 supporting files per complaint.');
      return;
    }

    for (const file of incoming) {
      if (!ALLOWED_FILE_TYPES.has(file.type)) {
        setFormError(
          `Unsupported file "${file.name}". Only JPEG, PNG, WEBP images and PDF documents are accepted.`
        );
        return;
      }
      if (file.size > MAX_FILE_SIZE_BYTES) {
        setFormError(`"${file.name}" exceeds the 5MB maximum file size limit.`);
        return;
      }
    }

    setSelectedFiles(combined);
  };

  const removeSelectedFile = (index) => {
    setSelectedFiles((prev) => prev.filter((_, idx) => idx !== index));
    setFormError('');
  };

  const handleReviewStep = (e) => {
    e.preventDefault();
    setFormError('');
    if (!form.title.trim()) {
      setFormError('Complaint title is required');
      return;
    }
    if (!form.description.trim()) {
      setFormError('Please provide a detailed description');
      return;
    }
    setModalStep(2);
  };

  const finalizeCreatedComplaint = (complaintRecord) => {
    setComplaints((prev) => {
      const exists = prev.some((item) => item.id === complaintRecord.id);
      if (exists) {
        return prev.map((item) =>
          item.id === complaintRecord.id ? complaintRecord : item
        );
      }
      return [complaintRecord, ...prev];
    });
    setCreatedBanner({
      id: complaintRecord.id,
      complaintCode: complaintRecord.complaintCode,
      trackingSecret: complaintRecord.trackingSecret,
      recoveryCode: complaintRecord.recoveryCode,
    });
    resetModalState();
    setModalOpen(false);
    window.dispatchEvent(new CustomEvent('campus-care:refresh-notifications'));
  };

  const handleFinalSubmit = async () => {
    setFormError('');
    setSubmitting(true);
    setUploadProgress(0);

    let targetComplaint = pendingComplaint;

    try {
      if (!targetComplaint) {
        const { data } = await apiClient.post('/complaints', {
          title: form.title.trim(),
          category: form.category,
          department: form.department,
          priority: form.priority,
          description: form.description.trim(),
          isSensitive: form.isSensitive,
        });
        targetComplaint = data.complaint;
        setPendingComplaint(targetComplaint);
        setComplaints((prev) => [targetComplaint, ...prev]);
      }

      if (selectedFiles.length > 0) {
        const formData = new FormData();
        for (const file of selectedFiles) {
          formData.append('files', file);
        }
        const uploadRes = await apiClient.post(
          `/complaints/${targetComplaint.id}/attachments`,
          formData,
          {
            headers: { 'Content-Type': 'multipart/form-data' },
            onUploadProgress: (evt) => {
              if (evt.total) {
                setUploadProgress(Math.round((evt.loaded / evt.total) * 100));
              }
            },
          }
        );
        targetComplaint = {
          ...targetComplaint,
          attachments: uploadRes.data.attachments || [],
        };
      }

      finalizeCreatedComplaint(targetComplaint);
    } catch (err) {
      const errMsg = getApiErrorMessage(err, 'Unable to complete submission');
      if (targetComplaint) {
        setFormError(
          `Complaint ${targetComplaint.complaintCode} was saved, but attachment upload failed: ${errMsg}. You can retry uploading or continue without attachments.`
        );
      } else {
        setFormError(errMsg);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleComplaintUpdated = (updated) => {
    if (!updated) return;
    setComplaints((prev) =>
      prev.map((c) => (c.id === updated.id ? updated : c))
    );
  };

  return (
    <DashboardLayout
      title="My Grievances"
      onOpenComplaintByCode={openComplaintByCode}
      actions={
        <button
          type="button"
          onClick={openModal}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#1D4ED8] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-800 sm:text-sm"
        >
          <Plus className="h-4 w-4" /><Tx>
          New Complaint
        </Tx></button>
      }
    >
      {/* 4 KPI Cards */}
      <div className="dashboard-kpi-strip grid grid-cols-2 gap-2.5 lg:grid-cols-4">
        <KpiCard
          label="Total Filed"
          value={kpis.total}
          icon={ClipboardList}
          tone="slate"
        />
        <KpiCard
          label="Queued / Assigned"
          value={kpis.pending}
          icon={Clock}
          tone="blue"
        />
        <KpiCard
          label="Active / Appealed"
          value={kpis.inProgress}
          icon={Wrench}
          tone={kpis.overdueCount > 0 ? 'rose' : 'amber'}
          badgeText={
            kpis.overdueCount > 0 ? `${kpis.overdueCount} Overdue` : undefined
          }
        />
        <KpiCard
          label="Resolved / Closed"
          value={kpis.resolved}
          icon={CheckCircle2}
          tone="emerald"
        />
      </div>

      {createdBanner ? (
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
          <div className="flex flex-wrap items-center gap-2.5">
            <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
            <span>
              {t('Complaint filed! Code:')}{' '}
              <strong className="tabular-nums font-mono">
                {createdBanner.complaintCode}
              </strong>{' '}
              · {t('Tracking Secret:')}{' '}
              <strong className="tabular-nums font-mono">
                {createdBanner.trackingSecret}
              </strong>{' '}
              · {t('Recovery Key:')}{' '}
              <strong className="tabular-nums font-mono">
                {createdBanner.recoveryCode}
              </strong>
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() =>
                setDrawerState({ id: createdBanner.id, tab: 'overview' })
              }
              className="rounded-lg bg-emerald-700 px-3 py-1 text-xs font-semibold text-white hover:bg-emerald-800"
            ><Tx>
              View Case File
            </Tx></button>
            <button
              type="button"
              onClick={() => setCreatedBanner(null)}
              className="rounded-md p-1 text-emerald-700 hover:bg-emerald-100"
              aria-label={t('Dismiss notification')}
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      ) : null}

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

      {/* My Complaints Section */}
      <section className="mt-6 overflow-hidden rounded-xl border-[1.5px] border-slate-300/90 bg-white/95 shadow-[0_4px_18px_-6px_rgba(15,23,42,0.06)] backdrop-blur-md">
        <div className="space-y-3 border-b border-slate-300/85 px-5 py-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-heading text-lg font-bold tracking-tight text-slate-900 sm:text-xl">
                {t('My Complaints ({count})', { count: filteredComplaints.length })}
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <label className="relative w-full sm:w-56">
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
                onClick={fetchComplaints}
                disabled={loading}
                className="inline-flex items-center gap-1.5 rounded-lg border-[1.5px] border-slate-300/90 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-[#2563EB]/75 hover:bg-slate-50 disabled:opacity-60"
              >
                <RefreshCw
                  className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`}
                /><Tx>
                Refresh
              </Tx></button>
            </div>
          </div>

          <QuickFilterPills
            complaints={complaints}
            value={quickFilter}
            onChange={setQuickFilter}
          />
        </div>

        {loading ? (
          <>
            <div className="md:hidden">
              <CardListSkeleton count={3} />
            </div>
            <div className="hidden md:block">
              <TableSkeleton rows={4} />
            </div>
          </>
        ) : filteredComplaints.length === 0 ? (
          <EmptyStatePanel
            icon={ClipboardList}
            title={t(complaints.length === 0 ? 'No complaints raised yet' : 'No complaints match current filters')}
            description={t(complaints.length === 0 ? 'Submit a complaint to get started.' : 'Try another search or filter.')}
            action={
              complaints.length === 0 ? (
                <button
                  type="button"
                  onClick={openModal}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#1D4ED8] px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800"
                >
                  <Plus className="h-3.5 w-3.5" /><Tx>
                  Raise First Complaint
                </Tx></button>
              ) : (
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
              )
            }
          />
        ) : (
          <>
            {/* Mobile & Small Tablet Cards */}
            <div className="divide-y divide-slate-200/90 md:hidden">
              {filteredComplaints.map((c) => (
                <article key={c.id} className="space-y-3 p-4 transition-colors hover:bg-[#F8FAFC]/80">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="tabular-nums font-mono text-xs font-bold text-slate-900">
                        {c.complaintCode}
                      </span>
                      <span className="tabular-nums rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 font-mono text-xs font-medium text-slate-700">
                        Secret: {c.trackingSecret}
                      </span>
                    </div>
                    <SlaBadge
                      slaDeadline={c.slaDeadline}
                      status={c.status}
                      isOverdue={c.isOverdue}
                      resolvedAt={c.resolvedAt}
                      compact
                    />
                  </div>

                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-heading text-base font-bold tracking-tight text-slate-900">
                        {c.title}
                      </h3>
                      {c.isSensitive ? <SensitiveBadge compact /> : null}
                    </div>
                    <p className="mt-0.5 text-xs font-medium text-[#1D4ED8]">
                      {c.category}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-xs font-medium text-slate-700">
                      {c.department}
                    </span>
                    <PriorityBadge priority={c.priority} />
                    <StatusBadge status={c.status} />
                    {c.attachments?.length > 0 ? (
                      <span className="tabular-nums inline-flex items-center gap-1 rounded border border-slate-200 bg-slate-50 px-2 py-0.5 text-xs font-medium text-slate-700">
                        <Paperclip className="h-3 w-3" />
                        {c.attachments.length}
                      </span>
                    ) : null}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() =>
                        setDrawerState({ id: c.id, tab: 'overview' })
                      }
                      className="inline-flex items-center gap-1 rounded-lg bg-[#0F172A] px-3 py-1.5 text-xs font-semibold text-white"
                    >
                      <Eye className="h-3.5 w-3.5" /><Tx>
                      Open Case
                    </Tx></button>
                    <button
                      type="button"
                      onClick={() =>
                        setDrawerState({ id: c.id, tab: 'conversation' })
                      }
                      className="inline-flex items-center gap-1 rounded-lg border-[1.5px] border-slate-300/90 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-[#2563EB]/75"
                    >
                      <MessageSquare className="h-3.5 w-3.5" /><Tx>
                      Chat
                    </Tx></button>
                    {c.status === 'RESOLVED' ? (
                      <button
                        type="button"
                        onClick={() =>
                          setDrawerState({ id: c.id, tab: 'overview' })
                        }
                        className="inline-flex items-center gap-1 rounded-lg border border-orange-300 bg-orange-50 px-3 py-1.5 text-xs font-semibold text-orange-800"
                      >
                        <RotateCcw className="h-3.5 w-3.5" /><Tx>
                        Appeal
                      </Tx></button>
                    ) : null}
                  </div>
                </article>
              ))}
            </div>

            {/* Laptop & Desktop Table */}
            <div className="hidden overflow-x-auto md:block">
              <table className="min-w-full divide-y divide-slate-200/90 text-left text-sm">
                <thead className="border-b border-slate-300/85 bg-[#F8FAFC] text-xs font-semibold uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-5 py-3"><Tx>Code &amp; Keys</Tx></th>
                    <th className="px-5 py-3"><Tx>Complaint</Tx></th>
                    <th className="px-5 py-3"><Tx>Department</Tx></th>
                    <th className="px-5 py-3"><Tx>Priority &amp; SLA</Tx></th>
                    <th className="px-5 py-3"><Tx>Status</Tx></th>
                    <th className="px-5 py-3 text-right"><Tx>Actions</Tx></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/90 bg-white/80">
                  {filteredComplaints.map((c) => (
                    <tr
                      key={c.id}
                      className="align-top transition-colors hover:bg-[#F8FAFC]"
                    >
                      <td className="whitespace-nowrap px-5 py-4">
                        <span className="tabular-nums block font-mono text-xs font-bold text-slate-900">
                          {c.complaintCode}
                        </span>
                        <span className="tabular-nums mt-1 inline-block rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 font-mono text-xs font-medium text-slate-700">
                          Secret: {c.trackingSecret}
                        </span>
                        <span className="font-mono tabular-nums mt-1.5 block text-xs text-slate-400">
                          {new Date(c.createdAt).toLocaleDateString()}
                        </span>
                      </td>
                      <td className="max-w-md px-5 py-4">
                        <button
                          type="button"
                          onClick={() =>
                            setDrawerState({ id: c.id, tab: 'overview' })
                          }
                          className="text-left"
                        >
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-semibold text-slate-900 transition-colors hover:text-[#1D4ED8]">
                              {c.title}
                            </span>
                            {c.isSensitive ? <SensitiveBadge compact /> : null}
                            {c.attachments?.length > 0 ? (
                              <span className="tabular-nums inline-flex items-center gap-1 rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 text-xs font-semibold text-slate-700">
                                <Paperclip className="h-3 w-3" />
                                {c.attachments.length}
                              </span>
                            ) : null}
                          </div>
                        </button>
                        <span className="mt-0.5 inline-block text-xs font-medium text-[#1D4ED8]">
                          {c.category}
                        </span>
                        {c.resolutionNote ? (
                          <p className="mt-1.5 line-clamp-2 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-700">
                            <strong><Tx>Resolution:</Tx></strong> {c.resolutionNote}
                          </p>
                        ) : null}
                      </td>
                      <td className="whitespace-nowrap px-5 py-4">
                        <span className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700">
                          {c.department}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-5 py-4">
                        <div className="flex flex-col items-start gap-1.5">
                          <PriorityBadge priority={c.priority} />
                          <SlaBadge
                            slaDeadline={c.slaDeadline}
                            status={c.status}
                            isOverdue={c.isOverdue}
                            resolvedAt={c.resolvedAt}
                          />
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-5 py-4">
                        <StatusBadge status={c.status} />
                        {c.assignedTo ? (
                          <p className="mt-1.5 text-xs text-slate-500">
                            Handler: {c.assignedTo.name}
                          </p>
                        ) : null}
                      </td>
                      <td className="whitespace-nowrap px-5 py-4 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              setDrawerState({ id: c.id, tab: 'overview' })
                            }
                            className="inline-flex items-center gap-1 rounded-lg bg-[#0F172A] px-2.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-slate-800"
                          >
                            <Eye className="h-3.5 w-3.5" /><Tx>
                            Details
                          </Tx></button>
                          <button
                            type="button"
                            onClick={() =>
                              setDrawerState({ id: c.id, tab: 'conversation' })
                            }
                            className="inline-flex items-center gap-1 rounded-lg border-[1.5px] border-slate-300/90 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-[#2563EB]/75 hover:bg-slate-50"
                          >
                            <MessageSquare className="h-3.5 w-3.5" /><Tx>
                            Chat
                          </Tx></button>
                          {c.status === 'RESOLVED' ? (
                            <button
                              type="button"
                              onClick={() =>
                                setDrawerState({ id: c.id, tab: 'overview' })
                              }
                              className="inline-flex items-center gap-1 rounded-lg border border-orange-300 bg-orange-50 px-2.5 py-1.5 text-xs font-semibold text-orange-800 hover:bg-orange-100"
                            >
                              <RotateCcw className="h-3.5 w-3.5" /><Tx>
                              Appeal
                            </Tx></button>
                          ) : null}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </section>

      {/* 2-Step "New Complaint" Modal */}
      {modalOpen ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="new-complaint-modal-title"
        >
          <div className="animate-modal-in max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border-[1.5px] border-slate-300/95 bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-300/85 px-6 py-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono tabular-nums rounded-md border border-blue-200 bg-blue-50 px-2 py-0.5 text-xs font-bold text-[#1D4ED8]">
                    Step {modalStep} of 2
                  </span>
                  <h2
                    id="new-complaint-modal-title"
                    className="font-heading text-lg font-bold tracking-tight text-slate-900 sm:text-xl"
                  >
                    {modalStep === 1 ? 'File New Grievance' : 'Review & Confirm'}
                  </h2>
                </div>
              </div>
              <button
                type="button"
                onClick={closeModal}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                aria-label={t('Close modal')}
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {modalStep === 1 ? (
              <form onSubmit={handleReviewStep} className="space-y-4 px-6 py-5">
                {formError ? (
                  <div
                    role="alert"
                    className="flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs font-medium text-rose-800"
                  >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                    <span>{t(formError)}</span>
                  </div>
                ) : null}

                <div>
                  <label
                    htmlFor="complaint-title"
                    className="block text-xs font-semibold uppercase tracking-wide text-slate-700"
                  ><Tx>
                    Complaint Title
                  </Tx></label>
                  <input
                    id="complaint-title"
                    type="text"
                    required
                    value={form.title}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, title: e.target.value }))
                    }
                    placeholder={t('Concise summary of your grievance')}
                    className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-[#1D4ED8] focus:ring-2 focus:ring-blue-600/15 focus:outline-hidden"
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div>
                    <label
                      htmlFor="complaint-category"
                      className="block text-xs font-semibold uppercase tracking-wide text-slate-700"
                    ><Tx>
                      Category (15)
                    </Tx></label>
                    <select
                      id="complaint-category"
                      value={form.category}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, category: e.target.value }))
                      }
                      className="ui-select mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#1D4ED8] focus:outline-hidden"
                    >
                      {COMPLAINT_CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>
                          {t(cat)}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="complaint-department"
                      className="block text-xs font-semibold uppercase tracking-wide text-slate-700"
                    ><Tx>
                      Department
                    </Tx></label>
                    <select
                      id="complaint-department"
                      value={form.department}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          department: e.target.value,
                        }))
                      }
                      className="ui-select mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#1D4ED8] focus:outline-hidden"
                    >
                      {DEPARTMENTS.map((dept) => (
                        <option key={dept} value={dept}>
                          {t(dept)}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="complaint-priority"
                      className="block text-xs font-semibold uppercase tracking-wide text-slate-700"
                    ><Tx>
                      Priority (SLA)
                    </Tx></label>
                    <select
                      id="complaint-priority"
                      value={form.priority}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, priority: e.target.value }))
                      }
                      className="ui-select mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#1D4ED8] focus:outline-hidden"
                    >
                      {PRIORITIES.map((p) => (
                        <option key={p} value={p}>
                          {t(p)}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="complaint-description"
                    className="block text-xs font-semibold uppercase tracking-wide text-slate-700"
                  ><Tx>
                    Detailed Description
                  </Tx></label>
                  <textarea
                    id="complaint-description"
                    required
                    rows={4}
                    value={form.description}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        description: e.target.value,
                      }))
                    }
                    placeholder={t('Provide clear facts, location, dates, and expected resolution...')}
                    className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-[#1D4ED8] focus:ring-2 focus:ring-blue-600/15 focus:outline-hidden"
                  />
                </div>

                <div>
                  <span className="block text-xs font-semibold uppercase tracking-wide text-slate-700"><Tx>
                    Supporting Evidence (Optional · Images / PDF · Max 5MB)
                  </Tx></span>
                  <label className="mt-1.5 flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-3 transition-colors hover:border-[#1D4ED8] hover:bg-blue-50/40">
                    <div className="flex items-center gap-2.5 text-xs text-slate-600">
                      <Upload className="h-4 w-4 text-[#1D4ED8]" />
                      <span><Tx>
                        Attach JPEG, PNG, WEBP, or PDF evidence (up to 5 files)
                      </Tx></span>
                    </div>
                    <span className="rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-800"><Tx>
                      Browse
                    </Tx></span>
                    <input
                      type="file"
                      multiple
                      accept="image/jpeg,image/png,image/webp,application/pdf"
                      onChange={handleFilePick}
                      className="sr-only"
                    />
                  </label>

                  {selectedFiles.length > 0 ? (
                    <div className="mt-2.5 space-y-2">
                      {selectedFiles.map((file, index) => (
                        <div
                          key={`${file.name}-${index}`}
                          className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs"
                        >
                          <div className="flex min-w-0 items-center gap-2">
                            {file.type.startsWith('image/') ? (
                              <ImageIcon className="h-4 w-4 shrink-0 text-[#1D4ED8]" />
                            ) : (
                              <FileText className="h-4 w-4 shrink-0 text-rose-600" />
                            )}
                            <span className="truncate font-semibold text-slate-900">
                              {file.name}
                            </span>
                            <span className="tabular-nums shrink-0 rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs font-medium text-slate-600">
                              {formatBytes(file.size)}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => removeSelectedFile(index)}
                            className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                            aria-label={t('Remove {name}', { name: file.name })}
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  ) : null}
                </div>

                <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-amber-200 bg-amber-50/70 p-3.5">
                  <input
                    type="checkbox"
                    checked={form.isSensitive}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        isSensitive: e.target.checked,
                      }))
                    }
                    className="mt-0.5 h-4 w-4 rounded border-slate-300 text-slate-900 focus:ring-blue-600"
                  />
                  <div>
                    <span className="flex items-center gap-1.5 text-sm font-semibold text-slate-900">
                      <LockKeyhole className="h-4 w-4 text-amber-700" /><Tx>
                      Mark as Sensitive
                    </Tx></span>
                    <span className="mt-0.5 block text-xs text-slate-600">
                      Masks your identity as &ldquo;Protected Identity (Sensitive)&rdquo;
                      for HOD and Staff accounts. Only Admin &amp; Director see
                      identity details.
                    </span>
                  </div>
                </label>

                <div className="flex items-center justify-end gap-3 border-t border-slate-200 pt-4">
                  <button
                    type="button"
                    onClick={closeModal}
                    className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                  ><Tx>
                    Cancel
                  </Tx></button>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F172A] px-5 py-2 text-sm font-semibold text-white hover:bg-slate-800"
                  ><Tx>
                    Review Complaint
                    </Tx><ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </form>
            ) : (
              <div className="space-y-4 px-6 py-5">
                {formError ? (
                  <div
                    role="alert"
                    className="flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs font-medium text-rose-800"
                  >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                    <span>{t(formError)}</span>
                  </div>
                ) : null}

                <div className="space-y-3 rounded-xl border-[1.5px] border-slate-300/90 bg-slate-50 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-semibold uppercase tracking-wider text-slate-500"><Tx>
                      Submission Summary
                    </Tx></span>
                    <div className="flex items-center gap-2">
                      <PriorityBadge priority={form.priority} />
                      {form.isSensitive ? <SensitiveBadge /> : null}
                    </div>
                  </div>
                  <h3 className="font-heading text-lg font-bold tracking-tight text-slate-900">
                    {form.title}
                  </h3>
                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div>
                      <span className="text-slate-500"><Tx>Category:</Tx></span>{' '}
                      <strong className="text-slate-900">{form.category}</strong>
                    </div>
                    <div>
                      <span className="text-slate-500"><Tx>Department:</Tx></span>{' '}
                      <strong className="text-slate-900">{form.department}</strong>
                    </div>
                  </div>
                  <p className="rounded-lg border border-slate-200 bg-white p-3 text-sm leading-relaxed text-slate-700">
                    {form.description}
                  </p>

                  {selectedFiles.length > 0 ? (
                    <div className="pt-1">
                      <p className="text-xs font-semibold text-slate-700">
                        Attachments to upload ({selectedFiles.length}):
                      </p>
                      <div className="mt-1.5 flex flex-wrap gap-1.5">
                        {selectedFiles.map((f, i) => (
                          <span
                            key={`${f.name}-${i}`}
                            className="tabular-nums inline-flex items-center gap-1 rounded border border-slate-200 bg-white px-2 py-1 text-xs font-medium text-slate-800"
                          >
                            <Paperclip className="h-3 w-3 text-[#1D4ED8]" />
                            {f.name} ({formatBytes(f.size)})
                          </span>
                        ))}
                      </div>
                    </div>
                  ) : null}
                </div>

                {submitting && selectedFiles.length > 0 ? (
                  <div>
                    <div className="mb-1 flex justify-between text-xs font-semibold text-slate-600">
                      <span><Tx>Uploading evidence...</Tx></span>
                      <span className="tabular-nums">{uploadProgress}%</span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full bg-[#1D4ED8] transition-all"
                        style={{ width: `${uploadProgress}%` }}
                      />
                    </div>
                  </div>
                ) : null}

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4">
                  {pendingComplaint ? (
                    <button
                      type="button"
                      disabled={submitting}
                      onClick={() => finalizeCreatedComplaint(pendingComplaint)}
                      className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    ><Tx>
                      Continue Without Attachments
                    </Tx></button>
                  ) : (
                    <button
                      type="button"
                      disabled={submitting}
                      onClick={() => setModalStep(1)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      <ArrowLeft className="h-4 w-4" /><Tx>
                      Edit Details
                    </Tx></button>
                  )}

                  <button
                    type="button"
                    disabled={submitting}
                    onClick={handleFinalSubmit}
                    className="inline-flex items-center gap-2 rounded-lg bg-[#1D4ED8] px-5 py-2 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-60"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" /><Tx>
                        Submitting...
                      </Tx></>
                    ) : pendingComplaint ? (
                      <>
                        <Upload className="h-4 w-4" /><Tx>
                        Retry Attachment Upload
                      </Tx></>
                    ) : (
                      <>
                        <CheckCircle2 className="h-4 w-4" />
                        Confirm &amp; Submit
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      ) : null}

      <ComplaintDetailDrawer
        complaintId={drawerState.id}
        initialTab={drawerState.tab}
        onClose={() => setDrawerState({ id: null, tab: 'overview' })}
        onComplaintUpdated={handleComplaintUpdated}
      />
    </DashboardLayout>
  );
}
