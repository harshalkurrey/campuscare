export function CardListSkeleton({ count = 3 }) {
  return (
    <div className="divide-y divide-slate-200">
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="animate-pulse space-y-3 p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <div className="h-5 w-24 rounded-md bg-slate-200" />
              <div className="h-5 w-20 rounded-full bg-slate-200" />
              <div className="h-5 w-16 rounded-md bg-slate-100" />
              <div className="h-5 w-24 rounded-full bg-slate-100" />
            </div>
            <div className="h-4 w-28 rounded bg-slate-100" />
          </div>
          <div className="h-5 w-2/3 rounded bg-slate-200" />
          <div className="h-4 w-full rounded bg-slate-100" />
          <div className="h-4 w-5/6 rounded bg-slate-100" />
          <div className="flex gap-2 pt-1">
            <div className="h-8 w-28 rounded-lg bg-slate-200" />
            <div className="h-8 w-24 rounded-lg bg-slate-100" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function TableSkeleton({ rows = 4 }) {
  return (
    <div className="divide-y divide-slate-200">
      {Array.from({ length: rows }).map((_, idx) => (
        <div
          key={idx}
          className="grid animate-pulse grid-cols-12 items-center gap-4 px-5 py-4"
        >
          <div className="col-span-2 space-y-2">
            <div className="h-4 w-24 rounded bg-slate-200" />
            <div className="h-3 w-20 rounded bg-slate-100" />
          </div>
          <div className="col-span-4 space-y-2">
            <div className="h-4 w-4/5 rounded bg-slate-200" />
            <div className="h-3 w-1/2 rounded bg-slate-100" />
          </div>
          <div className="col-span-2">
            <div className="h-6 w-20 rounded-md bg-slate-100" />
          </div>
          <div className="col-span-2 space-y-1.5">
            <div className="h-5 w-16 rounded bg-slate-200" />
            <div className="h-5 w-24 rounded-full bg-slate-100" />
          </div>
          <div className="col-span-2 flex justify-end gap-1.5">
            <div className="h-7 w-16 rounded-lg bg-slate-200" />
            <div className="h-7 w-14 rounded-lg bg-slate-100" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function EmptyStatePanel({ icon: Icon, title, description, action }) {
  return (
    <div className="px-6 py-14 text-center">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-400">
        {Icon ? <Icon className="h-6 w-6" /> : null}
      </div>
      <h3 className="font-heading mt-3.5 text-lg font-bold tracking-tight text-slate-900">
        {title}
      </h3>
      <p className="mx-auto mt-1 max-w-sm text-sm leading-relaxed text-slate-500">
        {description}
      </p>
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  );
}
