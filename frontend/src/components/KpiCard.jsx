import { useLanguage } from '../context/LanguageContext';

export default function KpiCard({
  label,
  value,
  icon: Icon,
  tone = 'slate',
  badgeText,
}) {
  const { t } = useLanguage();
  const overdueBadge = typeof badgeText === 'string' && badgeText.match(/^(\d+) Overdue$/);
  const toneClasses = {
    slate: 'bg-[#F8FAFC] text-[#475569] border-[#E2E8F0]',
    amber: 'bg-amber-50 text-amber-700 border-amber-200',
    blue: 'bg-[#EFF6FF] text-[#2563EB] border-blue-100',
    emerald: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    rose: 'bg-rose-50 text-rose-700 border-rose-200',
    indigo: 'bg-blue-50 text-blue-700 border-blue-100',
  };

  const badgeToneClasses = {
    slate: 'text-[#475569] bg-[#F8FAFC]',
    amber: 'text-amber-800 bg-amber-50',
    blue: 'text-[#2563EB] bg-[#EFF6FF]',
    emerald: 'text-emerald-700 bg-emerald-50',
    rose: 'text-rose-700 bg-rose-50',
    indigo: 'text-blue-700 bg-blue-50',
  };

  return (
    <div className="group rounded-lg border-[1.5px] border-slate-300/90 bg-white/95 p-3 shadow-[0_2px_10px_-4px_rgba(15,23,42,0.05)] backdrop-blur-md transition-colors hover:border-[#2563EB]/75">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <p className="font-mono text-xs font-semibold uppercase tracking-wide text-[#64748B]">
              {t(label)}
            </p>
            {badgeText ? (
              <span
                className={`font-mono tabular-nums rounded-full px-2 py-0.5 text-xs font-semibold ${
                  badgeToneClasses[tone] || badgeToneClasses.slate
                }`}
              >
                {overdueBadge
                  ? t('{count} Overdue', { count: overdueBadge[1] })
                  : t(badgeText)}
              </span>
            ) : null}
          </div>
          <p className="font-heading tabular-nums mt-1.5 text-2xl font-bold tracking-tight text-[#0A192F]">
            {value}
          </p>
        </div>
        {Icon ? (
          <div
            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-md border transition-colors ${
              toneClasses[tone] || toneClasses.slate
            }`}
          >
            <Icon className="h-4 w-4" />
          </div>
        ) : null}
      </div>
    </div>
  );
}
