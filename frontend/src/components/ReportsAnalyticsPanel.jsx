import { useMemo } from 'react';
import {
  AlertOctagon,
  BarChart3,
  CheckCircle2,
  Clock,
  Download,
  Layers,
  ShieldCheck,
} from 'lucide-react';

function escapeCsvCell(value) {
  if (value === null || value === undefined) return '""';
  const str = String(value).replace(/"/g, '""');
  return `"${str}"`;
}

export function exportComplaintsToCsv(complaints, filenamePrefix = 'campus-care-report') {
  const headers = [
    'Complaint Code',
    'Title',
    'Category',
    'Department',
    'Priority',
    'Status',
    'Sensitive',
    'SLA Deadline',
    'Overdue',
    'Assigned To',
    'Student Name',
    'Student Email',
    'Resolution Note',
    'Created At',
    'Resolved At',
  ];

  const rows = complaints.map((c) => [
    c.complaintCode,
    c.title,
    c.category,
    c.department,
    c.priority,
    c.status,
    c.isSensitive ? 'Yes' : 'No',
    c.slaDeadline ? new Date(c.slaDeadline).toISOString() : '',
    c.isOverdue ? 'Yes' : 'No',
    c.assignedTo ? `${c.assignedTo.name} (${c.assignedTo.role})` : 'Unassigned',
    c.student?.name || '',
    c.student?.email || '',
    c.resolutionNote || '',
    c.createdAt ? new Date(c.createdAt).toISOString() : '',
    c.resolvedAt ? new Date(c.resolvedAt).toISOString() : '',
  ]);

  const csvContent = [
    headers.map(escapeCsvCell).join(','),
    ...rows.map((row) => row.map(escapeCsvCell).join(',')),
  ].join('\r\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const dateStamp = new Date().toISOString().slice(0, 10);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', `${filenamePrefix}-${dateStamp}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export default function ReportsAnalyticsPanel({
  complaints = [],
  title = 'Reports & Analytics',
  subtitle = 'Live operational metrics across the currently filtered dataset.',
  filenamePrefix = 'campus-care-report',
}) {
  const analytics = useMemo(() => {
    const total = complaints.length;
    const resolvedCases = complaints.filter((c) =>
      ['RESOLVED', 'CLOSED'].includes(c.status)
    );
    const resolutionRate =
      total > 0 ? Math.round((resolvedCases.length / total) * 100) : 0;

    const durationsMs = complaints
      .filter((c) => c.resolvedAt && c.createdAt)
      .map(
        (c) =>
          Math.max(
            0,
            new Date(c.resolvedAt).getTime() - new Date(c.createdAt).getTime()
          )
      );

    let avgResolutionLabel = 'N/A';
    if (durationsMs.length > 0) {
      const avgMs =
        durationsMs.reduce((sum, val) => sum + val, 0) / durationsMs.length;
      const avgHours = avgMs / (1000 * 60 * 60);
      avgResolutionLabel =
        avgHours >= 48
          ? `${(avgHours / 24).toFixed(1)} days`
          : `${avgHours.toFixed(1)} hrs`;
    }

    const overdueCount = complaints.filter((c) => c.isOverdue).length;
    const onTimeCount = Math.max(0, total - overdueCount);
    const slaComplianceRate =
      total > 0 ? Math.round((onTimeCount / total) * 100) : 100;

    const deptMap = {};
    const catMap = {};
    for (const c of complaints) {
      const dept = c.department || 'Unassigned';
      deptMap[dept] = (deptMap[dept] || 0) + 1;
      const cat = c.category || 'General';
      catMap[cat] = (catMap[cat] || 0) + 1;
    }

    const byDepartment = Object.entries(deptMap)
      .map(([name, count]) => ({
        name,
        count,
        percent: total > 0 ? Math.round((count / total) * 100) : 0,
      }))
      .sort((a, b) => b.count - a.count);

    const byCategory = Object.entries(catMap)
      .map(([name, count]) => ({
        name,
        count,
        percent: total > 0 ? Math.round((count / total) * 100) : 0,
      }))
      .sort((a, b) => b.count - a.count);

    return {
      total,
      resolvedCount: resolvedCases.length,
      resolutionRate,
      avgResolutionLabel,
      overdueCount,
      onTimeCount,
      slaComplianceRate,
      byDepartment,
      byCategory,
    };
  }, [complaints]);

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-5 py-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
        <div>
          <h2 className="font-heading flex items-center gap-2 text-base font-bold text-slate-900">
            <BarChart3 className="h-4 w-4 text-[#1D4ED8]" />
            {title}
          </h2>
          <p className="text-xs text-slate-500">{subtitle}</p>
        </div>

        <button
          type="button"
          disabled={complaints.length === 0}
          onClick={() => exportComplaintsToCsv(complaints, filenamePrefix)}
          className="inline-flex items-center gap-2 rounded-lg bg-[#0F172A] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Download className="h-3.5 w-3.5" />
          Export CSV Report ({complaints.length})
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Resolution Rate
            </span>
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="font-heading tabular-nums mt-2 text-3xl font-bold text-slate-900">
            {analytics.resolutionRate}%
          </p>
          <p className="tabular-nums mt-1 text-xs text-slate-500">
            {analytics.resolvedCount} of {analytics.total} complaints resolved or
            closed
          </p>
          <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-emerald-600 transition-all"
              style={{ width: `${analytics.resolutionRate}%` }}
            />
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Avg. Resolution Time
            </span>
            <Clock className="h-4 w-4 text-[#1D4ED8]" />
          </div>
          <p className="font-heading tabular-nums mt-2 text-3xl font-bold text-slate-900">
            {analytics.avgResolutionLabel}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Elapsed from submission timestamp to resolution
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              SLA Compliance (On-Time vs Overdue)
            </span>
            {analytics.overdueCount > 0 ? (
              <AlertOctagon className="h-4 w-4 text-rose-600" />
            ) : (
              <ShieldCheck className="h-4 w-4 text-emerald-600" />
            )}
          </div>
          <p className="font-heading tabular-nums mt-2 text-3xl font-bold text-slate-900">
            {analytics.slaComplianceRate}%
          </p>
          <div className="tabular-nums mt-1 flex items-center justify-between text-xs">
            <span className="font-medium text-emerald-700">
              {analytics.onTimeCount} On-Time
            </span>
            <span className="font-semibold text-rose-700">
              {analytics.overdueCount} Overdue
            </span>
          </div>
          <div className="mt-3 flex h-2 w-full overflow-hidden rounded-full bg-rose-200">
            <div
              className="h-full bg-emerald-600 transition-all"
              style={{ width: `${analytics.slaComplianceRate}%` }}
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <Layers className="h-4 w-4 text-[#1D4ED8]" />
            <h3 className="font-heading text-sm font-bold text-slate-900">
              Department-Wise Breakdown
            </h3>
          </div>

          {analytics.byDepartment.length === 0 ? (
            <p className="py-8 text-center text-xs text-slate-500">
              No department data for current filter.
            </p>
          ) : (
            <div className="mt-4 space-y-3.5">
              {analytics.byDepartment.map((item) => (
                <div key={item.name}>
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-800">
                      {item.name}
                    </span>
                    <span className="tabular-nums font-mono text-slate-600">
                      {item.count} ({item.percent}%)
                    </span>
                  </div>
                  <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-[#1D4ED8]"
                      style={{ width: `${item.percent}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <BarChart3 className="h-4 w-4 text-[#1D4ED8]" />
            <h3 className="font-heading text-sm font-bold text-slate-900">
              Category Distribution
            </h3>
          </div>

          {analytics.byCategory.length === 0 ? (
            <p className="py-8 text-center text-xs text-slate-500">
              No category data for current filter.
            </p>
          ) : (
            <div className="mt-4 space-y-3.5">
              {analytics.byCategory.map((item) => (
                <div key={item.name}>
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-800">
                      {item.name}
                    </span>
                    <span className="tabular-nums font-mono text-slate-600">
                      {item.count} ({item.percent}%)
                    </span>
                  </div>
                  <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-[#0F172A]"
                      style={{ width: `${item.percent}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
