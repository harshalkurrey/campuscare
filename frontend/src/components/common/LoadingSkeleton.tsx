import React from 'react';

interface SkeletonProps {
  className?: string;
}

export const Skeleton: React.FC<SkeletonProps> = ({ className = '' }) => (
  <div className={`animate-pulse bg-slate-800/60 dark:bg-slate-800/80 rounded-xl ${className}`} />
);

export const CardSkeleton: React.FC<{ count?: number }> = ({ count = 3 }) => (
  <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
    {Array.from({ length: count }).map((_, i) => (
      <div key={i} className="bg-slate-900/80 border border-slate-800/80 rounded-3xl p-5 space-y-4">
        <div className="flex items-center justify-between">
          <Skeleton className="w-10 h-10 rounded-2xl" />
          <Skeleton className="w-16 h-5 rounded-full" />
        </div>
        <Skeleton className="w-24 h-4" />
        <Skeleton className="w-32 h-8" />
        <Skeleton className="w-full h-3" />
      </div>
    ))}
  </div>
);

export const TableSkeleton: React.FC<{ rows?: number }> = ({ rows = 5 }) => (
  <div className="bg-slate-900/80 border border-slate-800/80 rounded-3xl overflow-hidden p-4 space-y-3">
    <div className="flex items-center justify-between pb-3 border-b border-slate-800">
      <Skeleton className="w-36 h-6" />
      <Skeleton className="w-48 h-8 rounded-xl" />
    </div>
    {Array.from({ length: rows }).map((_, i) => (
      <div key={i} className="flex items-center justify-between py-2 border-b border-slate-800/40 last:border-none">
        <div className="flex items-center gap-3">
          <Skeleton className="w-8 h-8 rounded-xl" />
          <div className="space-y-1.5">
            <Skeleton className="w-40 h-4" />
            <Skeleton className="w-24 h-3" />
          </div>
        </div>
        <Skeleton className="w-20 h-6 rounded-full" />
      </div>
    ))}
  </div>
);

export const LoadingSkeleton: React.FC<{ type?: 'cards' | 'table'; count?: number }> = ({ type = 'cards', count = 3 }) => {
  return type === 'cards' ? <CardSkeleton count={count} /> : <TableSkeleton rows={count} />;
};
