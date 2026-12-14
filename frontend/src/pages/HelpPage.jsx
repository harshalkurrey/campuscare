import { TranslationText as Tx } from '../context/LanguageContext';
import { useLanguage } from '../context/LanguageContext';
import {
  CheckCircle2,
  Clock,
  HelpCircle,
  Lock,
  RotateCcw,
  Users,
} from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout';
import { StatusBadge } from '../components/Badges';
import {
  COMPLAINT_CATEGORIES,
  STATUSES,
  STATUS_DESCRIPTIONS,
} from '../constants/campus';

const ROLE_SUMMARIES = [
  {
    role: 'STUDENT',
    title: 'Student',
    summary:
      'Submit grievances across 15 categories with supporting evidence, monitor SLA countdowns & audit logs, chat with staff, and appeal resolved cases within 14 days.',
  },
  {
    role: 'STAFF',
    title: 'Staff Handler',
    summary:
      'Investigate assigned cases, reply to students, maintain private internal investigation notes, and update status with official resolution notes.',
  },
  {
    role: 'HOD',
    title: 'Head of Department',
    summary:
      'Monitor department queues and staff workload, assign handlers, escalate urgent cases, and export department reports while sensitive identities stay masked.',
  },
  {
    role: 'ADMIN',
    title: 'Administrator',
    summary:
      'Institution-wide triage across all departments, re-routing, priority adjustments, SLA analytics, and CSV reporting.',
  },
  {
    role: 'DIRECTOR',
    title: 'Director',
    summary:
      'Higher authority oversight highlighting ESCALATED and APPEAL_SUBMITTED cases, department throughput, and final reopen/resolve/close decisions.',
  },
];

const SLA_POLICY_MATRIX = [
  { priority: 'URGENT', target: '24 Hours', tone: 'border-red-300 bg-red-50/90 text-red-800 hover:border-red-400' },
  { priority: 'HIGH', target: '48 Hours', tone: 'border-orange-300 bg-orange-50/90 text-orange-800 hover:border-orange-400' },
  { priority: 'NORMAL', target: '5 Days', tone: 'border-blue-300 bg-blue-50/90 text-blue-800 hover:border-[#2563EB]/75' },
  { priority: 'LOW', target: '7 Days', tone: 'border-slate-300/90 bg-slate-50/95 text-slate-700 hover:border-[#2563EB]/75' },
];

export default function HelpPage() {
  const { t } = useLanguage();
  return (
    <DashboardLayout
      title="Help & Guidelines"
    >
      <div className="mx-auto max-w-5xl space-y-6">
        <div className="grid gap-4 md:grid-cols-3">
          <div className="rounded-xl border-[1.5px] border-slate-300/90 bg-white/95 p-5 shadow-[0_4px_18px_-6px_rgba(15,23,42,0.06)] backdrop-blur-md transition-colors hover:border-[#2563EB]/75">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#0F172A] text-white">
              <CheckCircle2 className="h-4 w-4 text-blue-600" />
            </div>
            <h2 className="font-heading mt-3 text-base font-bold tracking-tight text-slate-900 sm:text-lg"><Tx>
              Verified Identity Policy
            </Tx></h2>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600"><Tx>
              All complaints require a verified Campus Care account (Email/Password
              or Google Sign-In). Anonymous guest submissions are disabled to
              preserve accountability.
            </Tx></p>
          </div>

          <div className="rounded-xl border-[1.5px] border-slate-300/90 bg-white/95 p-5 shadow-[0_4px_18px_-6px_rgba(15,23,42,0.06)] backdrop-blur-md transition-colors hover:border-[#2563EB]/75">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-amber-200 bg-amber-50 text-amber-700">
              <Lock className="h-4 w-4" />
            </div>
            <h2 className="font-heading mt-3 text-base font-bold tracking-tight text-slate-900 sm:text-lg"><Tx>
              Sensitive Privacy Shield
            </Tx></h2>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
              {t("When a complaint is marked Sensitive, the student's name, email, and ID are hidden from HOD and Staff. Admin and Director can still view them.")}
            </p>
          </div>

          <div className="rounded-xl border-[1.5px] border-slate-300/90 bg-white/95 p-5 shadow-[0_4px_18px_-6px_rgba(15,23,42,0.06)] backdrop-blur-md transition-colors hover:border-[#2563EB]/75">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-orange-200 bg-orange-50 text-orange-700">
              <RotateCcw className="h-4 w-4" />
            </div>
            <h2 className="font-heading mt-3 text-base font-bold tracking-tight text-slate-900 sm:text-lg">
              <Tx>14-Day Appeal Window</Tx>
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
              {t('Students have 14 days after a complaint reaches {status} status to submit a formal appeal. Admin, HOD, and the Director are notified for review.', { status: 'RESOLVED' })}
            </p>
          </div>
        </div>

        {/* SLA Priority Targets */}
        <section className="rounded-xl border-[1.5px] border-slate-300/90 bg-white/95 p-6 shadow-[0_4px_18px_-6px_rgba(15,23,42,0.06)] backdrop-blur-md">
          <div className="flex items-center gap-2 border-b border-slate-200/90 pb-3">
            <Clock className="h-4 w-4 text-[#1D4ED8]" />
            <h2 className="font-heading text-lg font-bold tracking-tight text-slate-900 sm:text-xl"><Tx>
              Priority SLA Deadlines
            </Tx></h2>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {SLA_POLICY_MATRIX.map((row) => (
              <div
                key={row.priority}
                className={`rounded-xl border-[1.5px] p-3.5 transition-colors ${row.tone}`}
              >
                <span className="font-mono text-xs font-bold uppercase tracking-wider">
                  {t(row.priority)}
                </span>
                <p className="font-heading tabular-nums mt-1 text-xl font-bold">
                  {t(row.target)}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* All 12 Statuses Guide */}
        <section className="rounded-xl border-[1.5px] border-slate-300/90 bg-white/95 p-6 shadow-[0_4px_18px_-6px_rgba(15,23,42,0.06)] backdrop-blur-md">
          <div className="flex items-center gap-2 border-b border-slate-200/90 pb-3">
            <HelpCircle className="h-4 w-4 text-[#1D4ED8]" />
            <h2 className="font-heading text-lg font-bold tracking-tight text-slate-900 sm:text-xl">
              <Tx>12 Complaint Lifecycle Statuses</Tx>
            </h2>
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {STATUSES.map((status) => (
              <div
                key={status}
                className="rounded-lg border-[1.5px] border-slate-300/85 bg-[#F8FAFC]/95 p-3.5 transition-colors hover:border-[#2563EB]/75"
              >
                <StatusBadge status={status} />
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {t(STATUS_DESCRIPTIONS[status])}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Role Matrix */}
        <section className="rounded-xl border-[1.5px] border-slate-300/90 bg-white/95 p-6 shadow-[0_4px_18px_-6px_rgba(15,23,42,0.06)] backdrop-blur-md">
          <div className="flex items-center gap-2 border-b border-slate-200/90 pb-3">
            <Users className="h-4 w-4 text-[#1D4ED8]" />
            <h2 className="font-heading text-lg font-bold tracking-tight text-slate-900 sm:text-xl"><Tx>
              Role Responsibilities
            </Tx></h2>
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {ROLE_SUMMARIES.map((item) => (
              <div
                key={item.role}
                className="rounded-lg border-[1.5px] border-slate-300/90 bg-white/95 p-4 transition-colors hover:border-[#2563EB]/75"
              >
                <div className="flex items-center justify-between">
                  <h3 className="font-heading text-base font-bold tracking-tight text-slate-900">
                    {t(item.title)}
                  </h3>
                  <span className="rounded border border-slate-300/85 bg-slate-50 px-2 py-0.5 font-mono text-xs font-semibold text-slate-700">
                    {item.role}
                  </span>
                </div>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                  {t(item.summary)}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Supported Categories */}
        <section className="rounded-xl border-[1.5px] border-slate-300/90 bg-white/95 p-6 shadow-[0_4px_18px_-6px_rgba(15,23,42,0.06)] backdrop-blur-md">
          <div className="flex items-center gap-2 border-b border-slate-200/90 pb-3">
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            <h2 className="font-heading text-lg font-bold tracking-tight text-slate-900 sm:text-xl">
              {t('Supported Categories ({count})', { count: COMPLAINT_CATEGORIES.length })}
            </h2>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            {COMPLAINT_CATEGORIES.map((cat) => (
              <span
                key={cat}
                className="rounded-lg border-[1.5px] border-slate-300/85 bg-[#F8FAFC] px-3 py-1.5 text-xs font-medium text-slate-800 transition-colors hover:border-[#2563EB]/70"
              >
                {t(cat)}
              </span>
            ))}
          </div>
        </section>
      </div>
    </DashboardLayout>
  );
}
