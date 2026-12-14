import { useLanguage } from '../context/LanguageContext';

export const QUICK_FILTER_OPTIONS = [
  { key: 'ALL', label: 'All' },
  { key: 'PENDING', label: 'Pending' },
  { key: 'ACTIVE', label: 'In Progress' },
  { key: 'OVERDUE', label: 'Overdue' },
  { key: 'ESCALATED', label: 'Escalated / Appeal' },
  { key: 'RESOLVED', label: 'Resolved' },
];

export function matchesQuickFilter(complaint, quickFilter) {
  switch (quickFilter) {
    case 'PENDING':
      return [
        'SUBMITTED',
        'UNDER_REVIEW',
        'AWAITING_ASSIGNMENT',
        'ASSIGNED',
      ].includes(complaint.status);
    case 'ACTIVE':
      return [
        'IN_PROGRESS',
        'AWAITING_STUDENT_RESPONSE',
        'REOPENED',
      ].includes(complaint.status);
    case 'OVERDUE':
      return Boolean(complaint.isOverdue);
    case 'ESCALATED':
      return ['ESCALATED', 'APPEAL_SUBMITTED'].includes(complaint.status);
    case 'RESOLVED':
      return ['RESOLVED', 'CLOSED'].includes(complaint.status);
    default:
      return true;
  }
}
export default function QuickFilterPills({
  complaints = [],
  value,
  onChange,
  showEscalated = true,
}) {
  const { t } = useLanguage();
  const options = showEscalated
    ? QUICK_FILTER_OPTIONS
    : QUICK_FILTER_OPTIONS.filter((o) => o.key !== 'ESCALATED');

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {options.map((opt) => {
        const count =
          opt.key === 'ALL'
            ? complaints.length
            : complaints.filter((c) => matchesQuickFilter(c, opt.key)).length;
        const active = value === opt.key;
        const isOverdueAlert = opt.key === 'OVERDUE' && count > 0;

        return (
          <button
            key={opt.key}
            type="button"
            onClick={() => onChange(opt.key)}
            className={`inline-flex items-center gap-1.5 rounded-lg border-[1.5px] px-2.5 py-1 text-xs font-semibold transition-all ${
              active
                ? 'border-[#0A192F] bg-[#0A192F] text-white'
                : isOverdueAlert
                ? 'border-red-300 bg-red-50/70 text-red-700 hover:border-red-400 hover:bg-red-100/70'
                : 'border-slate-300/90 bg-white/95 text-slate-600 hover:border-[#2563EB]/75 hover:bg-slate-50 hover:text-slate-900'
            }`}
          >
            <span>{t(opt.label)}</span>
            <span
              className={`font-mono tabular-nums rounded px-1.5 py-0.5 text-xs font-bold ${
                active
                  ? 'bg-white/20 text-white'
                  : isOverdueAlert
                  ? 'bg-red-100 text-red-800'
                  : 'bg-slate-100 text-slate-600'
              }`}
            >
              {count}
            </span>
          </button>
        );
      })}
    </div>
  );
}
