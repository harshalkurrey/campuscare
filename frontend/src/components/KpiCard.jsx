export default function KpiCard({
  label,
  value,
  icon: Icon,
  tone = 'slate',
  subtitle,
  badgeText,
}) {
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
    <div className="group rounded-lg border border-[#E2E8F0] bg-white p-4 transition-colors hover:border-slate-300 sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
              {label}
            </p>
            {badgeText ? (
              <span
                className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                  badgeToneClasses[tone] || badgeToneClasses.slate
                }`}
              >
                {badgeText}
              </span>
            ) : null}
          </div>
          <p className="font-heading tabular-nums mt-2 text-2xl font-bold tracking-tight text-[#0A192F] sm:text-3xl">
            {value}
          </p>
          {subtitle ? (
            <p className="mt-1 text-[11px] leading-snug text-[#64748B] sm:text-xs">
              {subtitle}
            </p>
          ) : null}
        </div>
        {Icon ? (
          <div
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-md border transition-colors sm:h-10 sm:w-10 ${
              toneClasses[tone] || toneClasses.slate
            }`}
          >
            <Icon className="h-4 w-4 sm:h-5 sm:w-5" />
          </div>
        ) : null}
      </div>
    </div>
  );
}
