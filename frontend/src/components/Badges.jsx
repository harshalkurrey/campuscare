import { useEffect, useState } from 'react';
import { AlertOctagon, CheckCircle2, Clock, LockKeyhole } from 'lucide-react';
import { ROLE_LABELS, STATUS_LABELS } from '../constants/campus';
import { useLanguage } from '../context/LanguageContext';

const STATUS_META = {
  SUBMITTED: {
    pill: 'bg-slate-100 text-slate-700 border-slate-200',
    dot: 'bg-slate-500',
  },
  UNDER_REVIEW: {
    pill: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    dot: 'bg-indigo-600',
  },
  AWAITING_ASSIGNMENT: {
    pill: 'bg-violet-50 text-violet-700 border-violet-200',
    dot: 'bg-violet-600',
  },
  ASSIGNED: {
    pill: 'bg-sky-50 text-sky-700 border-sky-200',
    dot: 'bg-sky-600',
  },
  IN_PROGRESS: {
    pill: 'bg-amber-50 text-amber-800 border-amber-200',
    dot: 'bg-amber-500',
  },
  AWAITING_STUDENT_RESPONSE: {
    pill: 'bg-yellow-50 text-yellow-800 border-yellow-300',
    dot: 'bg-yellow-500',
  },
  ESCALATED: {
    pill: 'bg-rose-50 text-rose-800 border-rose-200',
    dot: 'bg-rose-600',
  },
  RESOLVED: {
    pill: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    dot: 'bg-emerald-600',
  },
  APPEAL_SUBMITTED: {
    pill: 'bg-orange-50 text-orange-800 border-orange-200',
    dot: 'bg-orange-600',
  },
  REOPENED: {
    pill: 'bg-cyan-50 text-cyan-800 border-cyan-200',
    dot: 'bg-cyan-600',
  },
  CLOSED: {
    pill: 'bg-slate-200/80 text-slate-800 border-slate-300',
    dot: 'bg-slate-600',
  },
  REJECTED: {
    pill: 'bg-red-50 text-red-700 border-red-200',
    dot: 'bg-red-600',
  },
};

const PRIORITY_STYLES = {
  LOW: 'bg-slate-50 text-slate-600 border-slate-200',
  NORMAL: 'bg-blue-50 text-blue-700 border-blue-200',
  HIGH: 'bg-orange-50 text-orange-700 border-orange-200',
  URGENT: 'bg-red-50 text-red-700 border-red-200',
};

const ROLE_STYLES = {
  STUDENT: 'bg-[#EFF6FF] text-[#2563EB] border-blue-100',
  STAFF: 'bg-slate-50 text-slate-700 border-slate-200',
  HOD: 'bg-slate-50 text-slate-700 border-slate-200',
  ADMIN: 'bg-slate-50 text-slate-700 border-slate-200',
  DIRECTOR: 'bg-slate-50 text-slate-700 border-slate-200',
};

function formatDuration(ms) {
  const totalMinutes = Math.max(1, Math.floor(ms / (60 * 1000)));
  const days = Math.floor(totalMinutes / (60 * 24));
  const hours = Math.floor((totalMinutes % (60 * 24)) / 60);
  const mins = totalMinutes % 60;
  if (days >= 1) {
    return hours > 0 ? `${days}d ${hours}h` : `${days}d`;
  }
  if (hours >= 1) {
    return `${hours}h ${mins}m`;
  }
  return `${mins}m`;
}

export function StatusBadge({ status }) {
  const { t } = useLanguage();
  const meta = STATUS_META[status] || {
    pill: 'bg-slate-100 text-slate-700 border-slate-200',
    dot: 'bg-slate-500',
  };
  return (
    <span
      className={`font-mono inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-[11px] font-semibold tracking-tight ${meta.pill}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${meta.dot}`} />
      {t(STATUS_LABELS[status] || status)}
    </span>
  );
}

export function PriorityBadge({ priority }) {
  const { t } = useLanguage();
  const style =
    PRIORITY_STYLES[priority] || 'bg-slate-100 text-slate-700 border-slate-200';
  return (
    <span
      className={`font-mono inline-flex items-center rounded-md border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${style}`}
    >
      {t(priority)}
    </span>
  );
}

export function RoleBadge({ role }) {
  const { t } = useLanguage();
  const style = ROLE_STYLES[role] || 'bg-slate-100 text-slate-800 border-slate-200';
  return (
    <span
      className={`font-mono inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-semibold tracking-wide ${style}`}
    >
      {t(ROLE_LABELS[role] || role)}
    </span>
  );
}

export function SensitiveBadge({ compact = false }) {
  const { t } = useLanguage();
  return (
    <span
      title={t('Sensitive complaint: student identity protected at department level')}
      className="font-mono inline-flex items-center gap-1 rounded-md border border-amber-200 bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-800"
    >
      <LockKeyhole className="h-3 w-3 shrink-0" />
      {compact ? t('Sensitive') : t('Protected Identity (Sensitive)')}
    </span>
  );
}

export function SlaBadge({
  slaDeadline,
  status,
  isOverdue,
  resolvedAt,
  compact = false,
}) {
  const { t } = useLanguage();
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 60000);
    return () => clearInterval(timer);
  }, []);

  if (!slaDeadline) return null;

  const isTerminal = ['RESOLVED', 'CLOSED', 'REJECTED'].includes(status);
  const deadlineMs = new Date(slaDeadline).getTime();

  if (isTerminal) {
    const metSla =
      resolvedAt && new Date(resolvedAt).getTime() <= deadlineMs;
    return (
      <span
        title={t('SLA Deadline: {date}', { date: new Date(slaDeadline).toLocaleString() })}
        className="font-mono tabular-nums inline-flex items-center gap-1 rounded-md border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700"
      >
        <CheckCircle2 className="h-3 w-3 shrink-0" />
        {metSla ? t('SLA Met') : t('Closed')}
      </span>
    );
  }

  const diffMs = deadlineMs - now;
  const overdueNow = Boolean(isOverdue || diffMs < 0);

  if (overdueNow) {
    const overdueDuration = formatDuration(Math.abs(diffMs));
    return (
      <span
        title={t('SLA Deadline passed: {date}', { date: new Date(slaDeadline).toLocaleString() })}
        className="font-mono tabular-nums inline-flex items-center gap-1 rounded-md border border-red-200 bg-red-50 px-2 py-0.5 text-[11px] font-bold text-red-700"
      >
        <AlertOctagon className="h-3 w-3 shrink-0" />
        {compact ? t('Overdue') : t('Overdue · {duration}', { duration: overdueDuration })}
      </span>
    );
  }

  const isNearDeadline = diffMs <= 12 * 60 * 60 * 1000;
  return (
    <span
      title={t('SLA Deadline: {date}', { date: new Date(slaDeadline).toLocaleString() })}
      className={`font-mono tabular-nums inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-semibold ${
        isNearDeadline
          ? 'border-orange-300 bg-orange-50 text-orange-800'
          : 'border-slate-200 bg-slate-50 text-slate-700'
      }`}
    >
      <Clock className="h-3 w-3 shrink-0" />
      {compact
        ? `${formatDuration(diffMs)}`
        : t('SLA: {duration} left', { duration: formatDuration(diffMs) })}
    </span>
  );
}
