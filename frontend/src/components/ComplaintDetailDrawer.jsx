import { TranslationText as Tx } from '../context/LanguageContext';
import { useLanguage } from '../context/LanguageContext';
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Download,
  ExternalLink,
  FilePlus2,
  FileText,
  Image as ImageIcon,
  Lock,
  Loader2,
  MessageSquare,
  Paperclip,
  RotateCcw,
  Send,
  LockKeyhole,
  Upload,
  UserCheck,
  X,
} from 'lucide-react';
import apiClient, {
  getApiErrorMessage,
  resolveAssetUrl,
} from '../api/client';
import { useAuth } from '../context/AuthContext';
import { ROLES } from '../constants/campus';
import {
  PriorityBadge,
  RoleBadge,
  SensitiveBadge,
  SlaBadge,
  StatusBadge,
} from './Badges';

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

function getAuditStepIcon(action) {
  const lower = (action || '').toLowerCase();
  if (lower.includes('submitted') && !lower.includes('appeal')) {
    return FilePlus2;
  }
  if (lower.includes('assigned')) return UserCheck;
  if (lower.includes('appeal')) return RotateCcw;
  if (lower.includes('attached')) return Paperclip;
  if (lower.includes('resolved') || lower.includes('closed')) {
    return CheckCircle2;
  }
  return Clock;
}

export default function ComplaintDetailDrawer({
  complaintId,
  initialTab = 'overview',
  onClose,
  onComplaintUpdated,
}) {
  const { user } = useAuth();
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState(initialTab);
  const [complaint, setComplaint] = useState(null);
  const [messages, setMessages] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [copiedKey, setCopiedKey] = useState(null);
  const [uploadingFiles, setUploadingFiles] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadError, setUploadError] = useState('');
  const [previewImageUrl, setPreviewImageUrl] = useState(null);

  const [replyText, setReplyText] = useState('');
  const [sendingReply, setSendingReply] = useState(false);
  const [noteText, setNoteText] = useState('');
  const [sendingNote, setSendingNote] = useState(false);
  const [msgError, setMsgError] = useState('');

  const [appealOpen, setAppealOpen] = useState(false);
  const [appealReason, setAppealReason] = useState('');
  const [submittingAppeal, setSubmittingAppeal] = useState(false);
  const [appealError, setAppealError] = useState('');

  const isStudent = user?.role === ROLES.STUDENT;

  const fetchDetails = useCallback(async () => {
    if (!complaintId) return;
    try {
      setLoading(true);
      setError('');
      const { data } = await apiClient.get(`/complaints/${complaintId}`);
      setComplaint(data.complaint);
      setMessages(data.messages || []);
      setAuditLogs(data.auditLogs || []);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load complaint details'));
    } finally {
      setLoading(false);
    }
  }, [complaintId]);

  useEffect(() => {
    if (complaintId) {
      setActiveTab(initialTab || 'overview');
      setAppealOpen(false);
      setAppealReason('');
      setAppealError('');
      setMsgError('');
      setUploadError('');
      setUploadProgress(0);
      setCopiedKey(null);
      setPreviewImageUrl(null);
      fetchDetails();
    } else {
      setComplaint(null);
      setMessages([]);
      setAuditLogs([]);
    }
  }, [complaintId, initialTab, fetchDetails]);

  useEffect(() => {
    if (!complaintId) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        if (previewImageUrl) {
          setPreviewImageUrl(null);
        } else {
          onClose?.();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [complaintId, previewImageUrl, onClose]);

  const publicMessages = useMemo(
    () => messages.filter((m) => !m.isInternalNote),
    [messages]
  );

  const internalNotes = useMemo(
    () => messages.filter((m) => m.isInternalNote),
    [messages]
  );

  const appealDaysRemaining = useMemo(() => {
    if (!complaint?.resolvedAt) return 14;
    const msElapsed = Date.now() - new Date(complaint.resolvedAt).getTime();
    const daysLeft = Math.ceil(14 - msElapsed / (1000 * 60 * 60 * 24));
    return Math.max(0, daysLeft);
  }, [complaint]);

  const handleCopy = async (key, text) => {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 2000);
    } catch {
      // Clipboard blocked
    }
  };

  const handleDrawerFileUpload = async (e) => {
    const selected = Array.from(e.target.files || []);
    e.target.value = '';
    if (selected.length === 0 || !complaint) return;

    setUploadError('');
    if (selected.length > 5) {
      setUploadError('Maximum 5 files can be uploaded at once.');
      return;
    }

    for (const file of selected) {
      if (!ALLOWED_FILE_TYPES.has(file.type)) {
        setUploadError(
          `Unsupported file "${file.name}". Only JPEG, PNG, WEBP images and PDFs are allowed.`
        );
        return;
      }
      if (file.size > MAX_FILE_SIZE_BYTES) {
        setUploadError(`"${file.name}" exceeds the 5MB maximum file limit.`);
        return;
      }
    }

    const formData = new FormData();
    for (const file of selected) {
      formData.append('files', file);
    }

    try {
      setUploadingFiles(true);
      setUploadProgress(0);
      await apiClient.post(
        `/complaints/${complaint.id}/attachments`,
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
      await fetchDetails();
      const refreshed = await apiClient.get(`/complaints/${complaint.id}`);
      onComplaintUpdated?.(refreshed.data.complaint);
    } catch (err) {
      setUploadError(getApiErrorMessage(err, 'Failed to upload attachment(s)'));
    } finally {
      setUploadingFiles(false);
      setUploadProgress(0);
    }
  };

  const handleSendPublicMessage = async (e) => {
    e.preventDefault();
    if (!replyText.trim() || !complaint) return;
    setMsgError('');
    setSendingReply(true);
    try {
      const { data } = await apiClient.post(
        `/complaints/${complaint.id}/messages`,
        {
          content: replyText.trim(),
          isInternalNote: false,
        }
      );
      setMessages((prev) => [...prev, data.message]);
      setReplyText('');
      window.dispatchEvent(new CustomEvent('campus-care:refresh-notifications'));
    } catch (err) {
      setMsgError(getApiErrorMessage(err, 'Unable to send message'));
    } finally {
      setSendingReply(false);
    }
  };

  const handleSendInternalNote = async (e) => {
    e.preventDefault();
    if (!noteText.trim() || !complaint || isStudent) return;
    setMsgError('');
    setSendingNote(true);
    try {
      const { data } = await apiClient.post(
        `/complaints/${complaint.id}/messages`,
        {
          content: noteText.trim(),
          isInternalNote: true,
        }
      );
      setMessages((prev) => [...prev, data.message]);
      setNoteText('');
    } catch (err) {
      setMsgError(getApiErrorMessage(err, 'Unable to save internal note'));
    } finally {
      setSendingNote(false);
    }
  };

  const handleSubmitAppeal = async (e) => {
    e.preventDefault();
    if (!appealReason.trim() || !complaint) return;
    setAppealError('');
    setSubmittingAppeal(true);
    try {
      const { data } = await apiClient.post(
        `/complaints/${complaint.id}/appeal`,
        {
          appealReason: appealReason.trim(),
        }
      );
      setAppealOpen(false);
      setAppealReason('');
      await fetchDetails();
      onComplaintUpdated?.(data.complaint);
      window.dispatchEvent(new CustomEvent('campus-care:refresh-notifications'));
    } catch (err) {
      setAppealError(getApiErrorMessage(err, 'Unable to submit appeal'));
    } finally {
      setSubmittingAppeal(false);
    }
  };

  if (!complaintId) return null;

  const attachments = complaint?.attachments || [];

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-900/45 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label={t('Complaint Details')}
    >
      <div className="fixed inset-0" onClick={onClose} aria-hidden="true" />

      <div className="animate-drawer-in relative z-10 flex h-full w-full max-w-2xl flex-col border-l-[1.5px] border-slate-300/95 bg-white shadow-xl">
        {/* Drawer Header */}
        <div className="border-b border-slate-300/85 bg-white px-5 py-4 sm:px-6">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0 flex-1">
              {complaint ? (
                <>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="tabular-nums rounded-md border border-slate-200 bg-slate-100 px-2 py-0.5 font-mono text-xs font-bold text-slate-900">
                      {complaint.complaintCode}
                    </span>
                    <StatusBadge status={complaint.status} />
                    <PriorityBadge priority={complaint.priority} />
                    <SlaBadge
                      slaDeadline={complaint.slaDeadline}
                      status={complaint.status}
                      isOverdue={complaint.isOverdue}
                      resolvedAt={complaint.resolvedAt}
                    />
                    {complaint.isSensitive ? <SensitiveBadge compact /> : null}
                  </div>
                  <h2 className="font-heading mt-2 text-lg font-bold tracking-tight text-slate-900 sm:text-xl">
                    {complaint.title}
                  </h2>
                </>
              ) : (
                <h2 className="font-heading text-lg font-bold tracking-tight text-slate-900 sm:text-xl"><Tx>
                  Complaint Case File
                </Tx></h2>
              )}
            </div>
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border-[1.5px] border-slate-300/90 bg-white p-1.5 text-slate-500 transition-colors hover:border-[#2563EB]/75 hover:bg-slate-100 hover:text-slate-900"
              aria-label={t('Close complaint details')}
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Clean Segmented Tabs */}
          <div className="mt-4 inline-flex w-full flex-wrap gap-1 rounded-xl border-[1.5px] border-slate-300/90 bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => setActiveTab('overview')}
              className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                activeTab === 'overview'
                  ? 'bg-white text-slate-900 shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Clock className="h-3.5 w-3.5" />
              Overview &amp; Timeline
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('conversation')}
              className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                activeTab === 'conversation'
                  ? 'bg-white text-slate-900 shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <MessageSquare className="h-3.5 w-3.5" />
              Conversation ({publicMessages.length})
            </button>

            {!isStudent ? (
              <button
                type="button"
                onClick={() => setActiveTab('internal')}
                className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                  activeTab === 'internal'
                    ? 'bg-amber-50 text-amber-900 ring-1 ring-amber-300 shadow-2xs'
                    : 'text-amber-800/80 hover:text-amber-900'
                }`}
              >
                <Lock className="h-3.5 w-3.5" />
                Internal Notes ({internalNotes.length})
              </button>
            ) : null}
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto bg-[#F8FAFC]/50 px-5 py-5 sm:px-6">
          {loading ? (
            <div className="animate-pulse space-y-4">
              <div className="h-24 rounded-xl bg-slate-200/70" />
              <div className="h-44 rounded-xl bg-slate-200/50" />
              <div className="h-32 rounded-xl bg-slate-200/50" />
            </div>
          ) : error ? (
            <div className="flex items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
              <div className="flex items-center gap-2">
                <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
                <span>{t(error)}</span>
              </div>
              <button
                type="button"
                onClick={fetchDetails}
                className="font-semibold underline"
              ><Tx>
                Retry
              </Tx></button>
            </div>
          ) : complaint ? (
            <>
              {/* TAB 1: OVERVIEW & TIMELINE */}
              {activeTab === 'overview' ? (
                <div className="space-y-5">
                  <div className="rounded-xl border-[1.5px] border-slate-300/90 bg-white p-4">
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400"><Tx>
                      Grievance Description
                    </Tx></h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-800">
                      {complaint.description}
                    </p>
                  </div>

                  {/* Metadata Grid */}
                  <div className="grid grid-cols-1 gap-4 rounded-xl border-[1.5px] border-slate-300/90 bg-white p-4 sm:grid-cols-2">
                    <div>
                      <span className="text-xs font-semibold uppercase tracking-wide text-slate-400"><Tx>
                        Category
                      </Tx></span>
                      <p className="mt-0.5 text-sm font-semibold text-slate-900">
                        {complaint.category}
                      </p>
                    </div>
                    <div>
                      <span className="text-xs font-semibold uppercase tracking-wide text-slate-400"><Tx>
                        Department
                      </Tx></span>
                      <p className="mt-0.5 text-sm font-semibold text-slate-900">
                        {complaint.department}
                      </p>
                    </div>

                    <div>
                      <span className="text-xs font-semibold uppercase tracking-wide text-slate-400"><Tx>
                        Tracking Secret
                      </Tx></span>
                      <div className="mt-1 flex items-center gap-2">
                        <span className="tabular-nums rounded border border-blue-200 bg-blue-50 px-2 py-0.5 font-mono text-xs font-bold text-[#1D4ED8]">
                          {complaint.trackingSecret}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            handleCopy('secret', complaint.trackingSecret)
                          }
                          className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-0.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                        >
                          {copiedKey === 'secret' ? (
                            <>
                              <Check className="h-3 w-3 text-emerald-600" /><Tx>
                              Copied
                            </Tx></>
                          ) : (
                            <>
                              <Copy className="h-3 w-3" /><Tx>
                              Copy
                            </Tx></>
                          )}
                        </button>
                      </div>
                    </div>

                    <div>
                      <span className="text-xs font-semibold uppercase tracking-wide text-slate-400"><Tx>
                        Recovery Key (8-Char)
                      </Tx></span>
                      {complaint.recoveryCode ? (
                        <div className="mt-1 flex items-center gap-2">
                          <span className="tabular-nums rounded border border-slate-200 bg-slate-100 px-2 py-0.5 font-mono text-xs font-bold text-slate-900">
                            {complaint.recoveryCode}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              handleCopy('recovery', complaint.recoveryCode)
                            }
                            className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-0.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                          >
                            {copiedKey === 'recovery' ? (
                              <>
                                <Check className="h-3 w-3 text-emerald-600" /><Tx>
                                Copied
                              </Tx></>
                            ) : (
                              <>
                                <Copy className="h-3 w-3" /><Tx>
                                Copy
                              </Tx></>
                            )}
                          </button>
                        </div>
                      ) : (
                        <p className="mt-1 text-xs font-medium text-amber-700"><Tx>
                          Protected (Sensitive)
                        </Tx></p>
                      )}
                    </div>

                    <div>
                      <span className="text-xs font-semibold uppercase tracking-wide text-slate-400"><Tx>
                        Assigned Handler
                      </Tx></span>
                      <p className="mt-0.5 flex items-center gap-1.5 text-sm font-semibold text-slate-900">
                        {complaint.assignedTo ? (
                          <>
                            <UserCheck className="h-3.5 w-3.5 text-emerald-600" />
                            {complaint.assignedTo.name} ({complaint.assignedTo.role})
                          </>
                        ) : (
                          <span className="text-slate-400"><Tx>Unassigned</Tx></span>
                        )}
                      </p>
                    </div>

                    <div>
                      <span className="text-xs font-semibold uppercase tracking-wide text-slate-400"><Tx>
                        SLA Target Deadline
                      </Tx></span>
                      <p className="font-mono tabular-nums mt-0.5 text-xs font-medium text-slate-700">
                        {complaint.slaDeadline
                          ? new Date(complaint.slaDeadline).toLocaleString()
                          : 'N/A'}
                      </p>
                    </div>

                    <div>
                      <span className="text-xs font-semibold uppercase tracking-wide text-slate-400"><Tx>
                        Submitted By
                      </Tx></span>
                      <p className="mt-0.5 text-sm font-semibold text-slate-900">
                        {complaint.student?.name || 'Protected Identity (Sensitive)'}
                      </p>
                      {complaint.student?.email &&
                      complaint.student.email !== 'Protected Identity (Sensitive)' ? (
                        <p className="text-xs text-slate-500">
                          {complaint.student.email}
                        </p>
                      ) : null}
                    </div>

                    <div>
                      <span className="text-xs font-semibold uppercase tracking-wide text-slate-400"><Tx>
                        Filed Timestamp
                      </Tx></span>
                      <p className="font-mono tabular-nums mt-0.5 text-xs font-medium text-slate-700">
                        {new Date(complaint.createdAt).toLocaleString()}
                      </p>
                    </div>
                  </div>

                  {/* Evidence & Attachments */}
                  <div className="rounded-xl border-[1.5px] border-slate-300/90 bg-white p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/90 pb-3">
                      <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-700">
                        <Paperclip className="h-3.5 w-3.5 text-[#1D4ED8]" />
                        Attached Evidence ({attachments.length})
                      </h3>

                      <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-100">
                        {uploadingFiles ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Upload className="h-3.5 w-3.5" />
                        )}
                        {uploadingFiles
                          ? `Uploading ${uploadProgress}%`
                          : 'Attach Files'}
                        <input
                          type="file"
                          multiple
                          accept="image/jpeg,image/png,image/webp,application/pdf"
                          disabled={uploadingFiles}
                          onChange={handleDrawerFileUpload}
                          className="sr-only"
                        />
                      </label>
                    </div>

                    {uploadingFiles ? (
                      <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                        <div
                          className="h-full bg-[#1D4ED8] transition-all"
                          style={{ width: `${uploadProgress}%` }}
                        />
                      </div>
                    ) : null}

                    {uploadError ? (
                      <div
                        role="alert"
                        className="mt-3 flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 p-2.5 text-xs text-rose-800"
                      >
                        <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-600" />
                        <span>{t(uploadError)}</span>
                      </div>
                    ) : null}

                    {attachments.length === 0 ? (
                      <p className="py-5 text-center text-xs text-slate-500"><Tx>
                        No evidence attached yet (JPEG, PNG, WEBP, PDF up to 5MB).
                      </Tx></p>
                    ) : (
                      <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                        {attachments.map((att) => {
                          const assetUrl = resolveAssetUrl(att.fileUrl);
                          const isImage = att.fileType?.startsWith('image/');
                          return (
                            <div
                              key={att.id}
                              className="flex flex-col justify-between rounded-xl border-[1.5px] border-slate-300/85 bg-[#F8FAFC] p-3 transition-colors hover:border-[#2563EB]/75"
                            >
                              {isImage ? (
                                <button
                                  type="button"
                                  onClick={() => setPreviewImageUrl(assetUrl)}
                                  className="group relative mb-2.5 overflow-hidden rounded-lg border border-slate-200 bg-white"
                                >
                                  <img
                                    src={assetUrl}
                                    alt={att.fileName}
                                    className="h-32 w-full object-cover transition-transform duration-200 group-hover:scale-105"
                                  />
                                  <span className="absolute right-2 bottom-2 rounded bg-slate-900/75 px-2 py-0.5 text-xs font-semibold text-white"><Tx>
                                    Preview
                                  </Tx></span>
                                </button>
                              ) : (
                                <div className="mb-2.5 flex h-20 items-center justify-center rounded-lg border border-slate-200 bg-white text-rose-700">
                                  <div className="flex flex-col items-center gap-1">
                                    <FileText className="h-7 w-7" />
                                    <span className="text-xs font-bold uppercase tracking-wider"><Tx>
                                      PDF Document
                                    </Tx></span>
                                  </div>
                                </div>
                              )}

                              <div className="flex items-start justify-between gap-2">
                                <div className="min-w-0 flex-1">
                                  <p className="flex items-center gap-1 truncate text-xs font-bold text-slate-900">
                                    {isImage ? (
                                      <ImageIcon className="h-3.5 w-3.5 shrink-0 text-[#1D4ED8]" />
                                    ) : (
                                      <FileText className="h-3.5 w-3.5 shrink-0 text-rose-600" />
                                    )}
                                    <span className="truncate">
                                      {att.fileName}
                                    </span>
                                  </p>
                                  <p className="font-mono tabular-nums mt-0.5 text-xs text-slate-500">
                                    {formatBytes(att.fileSize)} ·{' '}
                                    {new Date(att.uploadedAt).toLocaleDateString()}
                                  </p>
                                </div>
                                <div className="flex shrink-0 items-center gap-1">
                                  <a
                                    href={assetUrl}
                                    target="_blank"
                                    rel="noreferrer"
                                    title={t('Open in new tab')}
                                    className="rounded-md border border-slate-200 bg-white p-1.5 text-slate-700 hover:bg-slate-100"
                                  >
                                    <ExternalLink className="h-3.5 w-3.5" />
                                  </a>
                                  <a
                                    href={assetUrl}
                                    download={att.fileName}
                                    title={t('Download file')}
                                    className="rounded-md border border-slate-200 bg-white p-1.5 text-[#1D4ED8] hover:bg-blue-50"
                                  >
                                    <Download className="h-3.5 w-3.5" />
                                  </a>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* Official Resolution Box */}
                  {complaint.resolutionNote || complaint.resolvedAt ? (
                    <div className="rounded-xl border border-emerald-200 bg-emerald-50/75 p-4">
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-800">
                          <CheckCircle2 className="h-4 w-4" /><Tx>
                          Official Resolution Note
                        </Tx></span>
                        {complaint.resolvedAt ? (
                          <span className="font-mono tabular-nums text-xs font-medium text-emerald-700">
                            Resolved{' '}
                            {new Date(complaint.resolvedAt).toLocaleDateString()}
                          </span>
                        ) : null}
                      </div>
                      <p className="mt-2 text-sm leading-relaxed text-emerald-950">
                        {complaint.resolutionNote || 'Marked as resolved.'}
                      </p>
                    </div>
                  ) : null}

                  {/* Existing Appeal Box */}
                  {complaint.appealReason ? (
                    <div className="rounded-xl border border-orange-200 bg-orange-50/80 p-4">
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-orange-800">
                          <RotateCcw className="h-4 w-4" /><Tx>
                          Student Appeal Filed
                        </Tx></span>
                        {complaint.appealedAt ? (
                          <span className="font-mono tabular-nums text-xs text-orange-700">
                            {new Date(complaint.appealedAt).toLocaleString()}
                          </span>
                        ) : null}
                      </div>
                      <p className="mt-2 text-sm leading-relaxed text-orange-950">
                        {complaint.appealReason}
                      </p>
                    </div>
                  ) : null}

                  {/* Student 14-Day Appeal Action */}
                  {isStudent && complaint.status === 'RESOLVED' ? (
                    <div className="rounded-xl border border-blue-200 bg-blue-50/60 p-4">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <h4 className="text-sm font-bold text-slate-900"><Tx>
                            Not satisfied with this resolution?
                          </Tx></h4>
                          <p className="tabular-nums text-xs text-slate-600">
                            {appealDaysRemaining} day
                            {appealDaysRemaining === 1 ? '' : 's'} remaining in
                            your 14-day appeal window.
                          </p>
                        </div>
                        {!appealOpen ? (
                          <button
                            type="button"
                            onClick={() => setAppealOpen(true)}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F172A] px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800"
                          >
                            <RotateCcw className="h-3.5 w-3.5" /><Tx>
                            Appeal Resolution (14-Day Window)
                          </Tx></button>
                        ) : null}
                      </div>

                      {appealOpen ? (
                        <form
                          onSubmit={handleSubmitAppeal}
                          className="mt-4 space-y-3 border-t border-blue-200 pt-3"
                        >
                          {appealError ? (
                            <p className="text-xs font-semibold text-rose-700">
                              {t(appealError)}
                            </p>
                          ) : null}
                          <textarea
                            rows={3}
                            required
                            value={appealReason}
                            onChange={(e) => setAppealReason(e.target.value)}
                            placeholder={t('Explain clearly why the resolution requires executive review...')}
                            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#1D4ED8] focus:outline-hidden"
                          />
                          <div className="flex items-center justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => setAppealOpen(false)}
                              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                            ><Tx>
                              Cancel
                            </Tx></button>
                            <button
                              type="submit"
                              disabled={submittingAppeal}
                              className="inline-flex items-center gap-1.5 rounded-lg bg-orange-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-orange-700 disabled:opacity-60"
                            >
                              {submittingAppeal ? (
                                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                              ) : (
                                <RotateCcw className="h-3.5 w-3.5" />
                              )}
                              Submit Formal Appeal
                            </button>
                          </div>
                        </form>
                      ) : null}
                    </div>
                  ) : null}

                  {/* Step-by-Step Vertical Stepper Audit Timeline */}
                  <div className="rounded-xl border-[1.5px] border-slate-300/90 bg-white p-4">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                      Audit Timeline ({auditLogs.length})
                    </h3>
                    <div className="mt-4 space-y-0">
                      {auditLogs.map((log, index) => {
                        const isLast = index === auditLogs.length - 1;
                        const StepIcon = getAuditStepIcon(log.action);
                        return (
                          <div key={log.id} className="relative flex gap-3 pb-4 last:pb-0">
                            {!isLast ? (
                              <span
                                aria-hidden="true"
                                className="absolute top-7 left-[13px] h-[calc(100%-22px)] w-0.5 bg-slate-200"
                              />
                            ) : null}
                            <div
                              className={`relative z-10 mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border ${
                                isLast
                                  ? 'border-[#1D4ED8] bg-[#1D4ED8] text-white'
                                  : 'border-slate-200 bg-slate-50 text-slate-600'
                              }`}
                            >
                              <StepIcon className="h-3.5 w-3.5" />
                            </div>
                            <div className="min-w-0 flex-1 rounded-lg border border-slate-300/85 bg-[#F8FAFC] px-3.5 py-2.5">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <p className="text-xs font-bold text-slate-900">
                                  {log.action}
                                </p>
                                <span className="font-mono tabular-nums text-xs text-slate-400">
                                  {new Date(log.createdAt).toLocaleString()}
                                </span>
                              </div>
                              <p className="mt-1 text-xs text-slate-600">
                                By{' '}
                                <span className="font-semibold text-slate-800">
                                  {log.actorName}
                                </span>{' '}
                                <span className="font-mono rounded border border-slate-200 bg-white px-1.5 py-0.5 text-xs font-semibold text-slate-600">
                                  {log.actorRole}
                                </span>
                              </p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              ) : null}

              {/* TAB 2: CONVERSATION (STUDENT & STAFF) */}
              {activeTab === 'conversation' ? (
                <div className="flex h-full flex-col justify-between gap-4">
                  <div className="space-y-3">
                    {publicMessages.length === 0 ? (
                      <div className="rounded-xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
                        <MessageSquare className="mx-auto h-8 w-8 text-slate-300" />
                        <p className="mt-2 text-sm font-semibold text-slate-800"><Tx>
                          No messages yet
                        </Tx></p>
                        <p className="mt-1 text-xs text-slate-500"><Tx>
                          Direct conversation between the student and assigned
                          handlers.
                        </Tx></p>
                      </div>
                    ) : (
                      publicMessages.map((msg) => {
                        const isMine = msg.senderId && msg.senderId === user?.id;
                        const isStudentMsg = msg.senderRole === ROLES.STUDENT;
                        return (
                          <div
                            key={msg.id}
                            className={`flex flex-col ${
                              isMine ? 'items-end' : 'items-start'
                            }`}
                          >
                            <div
                              className={`max-w-[85%] rounded-2xl border px-4 py-3 ${
                                isMine
                                  ? 'border-[#0F172A] bg-[#0F172A] text-white'
                                  : isStudentMsg
                                  ? 'border-slate-200 bg-white text-slate-900'
                                  : 'border-blue-200 bg-blue-50/70 text-slate-900'
                              }`}
                            >
                              <div className="mb-1.5 flex flex-wrap items-center gap-2">
                                <span className="text-xs font-bold">
                                  {msg.senderName}
                                </span>
                                <RoleBadge role={msg.senderRole} />
                              </div>
                              <p className="text-sm leading-relaxed whitespace-pre-wrap">
                                {msg.content}
                              </p>
                              <p
                                className={`font-mono tabular-nums mt-1.5 text-xs ${
                                  isMine ? 'text-slate-300' : 'text-slate-400'
                                }`}
                              >
                                {new Date(msg.createdAt).toLocaleString()}
                              </p>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>

                  <form
                    onSubmit={handleSendPublicMessage}
                    className="sticky bottom-0 rounded-xl border-[1.5px] border-slate-300/90 bg-white p-3 shadow-xs"
                  >
                    {msgError ? (
                      <p className="mb-2 text-xs font-semibold text-rose-700">
                        {t(msgError)}
                      </p>
                    ) : null}
                    <textarea
                      rows={2}
                      required
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      placeholder={t('Write a reply visible to both student and assigned handlers...')}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-[#1D4ED8] focus:outline-hidden"
                    />
                    <div className="mt-2 flex justify-end">
                      <button
                        type="submit"
                        disabled={sendingReply || !replyText.trim()}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-[#1D4ED8] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-800 disabled:opacity-60"
                      >
                        {sendingReply ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Send className="h-3.5 w-3.5" />
                        )}
                        Send Reply
                      </button>
                    </div>
                  </form>
                </div>
              ) : null}

              {/* TAB 3: INTERNAL STAFF NOTES (HIDDEN FROM STUDENT) */}
              {activeTab === 'internal' && !isStudent ? (
                <div className="flex h-full flex-col justify-between gap-4">
                  <div className="space-y-3">
                    <div className="flex items-start gap-2.5 rounded-xl border border-amber-300 bg-amber-50 p-3.5 text-xs text-amber-900">
                      <LockKeyhole className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
                      <div>
                        <p className="font-bold"><Tx>
                          Confidential Staff Investigation Channel
                        </Tx></p>
                        <p className="mt-0.5 text-amber-800"><Tx>
                          Notes posted here are strictly restricted to Staff, HOD,
                          Admin, and Director accounts and are never visible to
                          students.
                        </Tx></p>
                      </div>
                    </div>

                    {internalNotes.length === 0 ? (
                      <div className="rounded-xl border border-dashed border-amber-200 bg-amber-50/40 px-6 py-10 text-center">
                        <Lock className="mx-auto h-7 w-7 text-amber-600" />
                        <p className="mt-2 text-sm font-semibold text-slate-800"><Tx>
                          No internal notes recorded
                        </Tx></p>
                        <p className="mt-1 text-xs text-slate-500"><Tx>
                          Add internal findings, evidence checks, or escalation
                          context below.
                        </Tx></p>
                      </div>
                    ) : (
                      internalNotes.map((note) => (
                        <div
                          key={note.id}
                          className="rounded-xl border border-amber-200 bg-amber-50/75 p-4"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-bold text-slate-900">
                                {note.senderName}
                              </span>
                              <RoleBadge role={note.senderRole} />
                            </div>
                            <span className="font-mono tabular-nums text-xs text-amber-800">
                              {new Date(note.createdAt).toLocaleString()}
                            </span>
                          </div>
                          <p className="mt-2 text-sm leading-relaxed whitespace-pre-wrap text-slate-800">
                            {note.content}
                          </p>
                        </div>
                      ))
                    )}
                  </div>

                  <form
                    onSubmit={handleSendInternalNote}
                    className="sticky bottom-0 rounded-xl border border-amber-200 bg-amber-50/90 p-3"
                  >
                    {msgError ? (
                      <p className="mb-2 text-xs font-semibold text-rose-700">
                        {t(msgError)}
                      </p>
                    ) : null}
                    <textarea
                      rows={2}
                      required
                      value={noteText}
                      onChange={(e) => setNoteText(e.target.value)}
                      placeholder={t('Add a private investigation note (hidden from student)...')}
                      className="w-full rounded-lg border border-amber-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-amber-600 focus:outline-hidden"
                    />
                    <div className="mt-2 flex justify-end">
                      <button
                        type="submit"
                        disabled={sendingNote || !noteText.trim()}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-amber-700 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-amber-800 disabled:opacity-60"
                      >
                        {sendingNote ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Lock className="h-3.5 w-3.5" />
                        )}
                        Save Internal Note
                      </button>
                    </div>
                  </form>
                </div>
              ) : null}
            </>
          ) : null}
        </div>
      </div>

      {/* Inline Full Image Lightbox */}
      {previewImageUrl ? (
        <div
          className="fixed inset-0 z-60 flex items-center justify-center bg-slate-950/85 p-4"
          onClick={() => setPreviewImageUrl(null)}
        >
          <button
            type="button"
            onClick={() => setPreviewImageUrl(null)}
            className="absolute top-4 right-4 rounded-lg bg-white/10 p-2 text-white hover:bg-white/20"
            aria-label={t('Close image preview')}
          >
            <X className="h-6 w-6" />
          </button>
          <img
            src={previewImageUrl}
            alt="Evidence attachment preview"
            onClick={(e) => e.stopPropagation()}
            className="max-h-[85vh] max-w-full rounded-xl border border-slate-700 bg-white object-contain shadow-2xl"
          />
        </div>
      ) : null}
    </div>
  );
}
