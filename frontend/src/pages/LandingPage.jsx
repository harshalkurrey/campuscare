import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertOctagon,
  ArrowRight,
  Building2,
  CheckCircle2,
  ChevronDown,
  ClipboardCheck,
  Clock,
  Lock,
  MessageSquare,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import {
  COMPLAINT_CATEGORIES,
  ROLE_LABELS,
  getDashboardPath,
} from '../constants/campus';

const WORKFLOW_STEPS = [
  {
    step: '01',
    title: 'Authenticated Filing',
    description:
      'Verified students submit categorized grievances with department routing, SLA priority, evidence attachments, and unique tracking keys.',
    icon: ClipboardCheck,
  },
  {
    step: '02',
    title: 'HOD Triage & Assignment',
    description:
      'Heads of Department review queues, balance handler workloads, and shield sensitive identities automatically.',
    icon: Building2,
  },
  {
    step: '03',
    title: 'Threaded Resolution',
    description:
      'Assigned staff converse directly with students, keep confidential investigation notes, and record resolutions.',
    icon: UserCheck,
  },
  {
    step: '04',
    title: '14-Day Appeal & Oversight',
    description:
      'Students may appeal resolved cases within 14 days for executive Director review, reopening, and final closure.',
    icon: RotateCcw,
  },
];

const HERO_SCENARIOS = [
  {
    id: 'sla',
    tabLabel: 'SLA Tracking',
    code: 'CC-2026-1001',
    title: 'Projector & HDMI failure in CSE Lab 302',
    department: 'CSE',
    category: 'Laboratory',
    statusLabel: 'In Progress',
    statusClass: 'border-amber-200 bg-amber-50 text-amber-800',
    slaLabel: 'Overdue · 14h',
    slaClass: 'border-red-300 bg-red-50 text-red-700',
    slaIcon: AlertOctagon,
    identity: 'Aarav Patel · CSE',
    isSensitive: false,
    steps: [
      { actor: 'Student · Aarav Patel', action: 'Submitted with lab photo evidence', time: '2d ago' },
      { actor: 'HOD · Dr. Ananya Sharma', action: 'Assigned to Prof. Rajesh Verma', time: '1d ago' },
      { actor: 'Staff · Prof. Rajesh Verma', action: 'Ordered replacement HDMI lamp', time: '6h ago' },
    ],
    messages: [
      { sender: 'Aarav Patel', role: 'STUDENT', text: 'Batch B2 loses 20 mins per session due to flicker.' },
      { sender: 'Prof. Rajesh Verma', role: 'STAFF', text: 'Replacement lamp ordered; technician scheduled Thursday.' },
    ],
  },
  {
    id: 'sensitive',
    tabLabel: 'Identity Shield',
    code: 'CC-2026-1003',
    title: 'Confidential review of internal lab viva marking',
    department: 'CSE',
    category: 'Academic Issues',
    statusLabel: 'Under Review',
    statusClass: 'border-indigo-200 bg-indigo-50 text-indigo-700',
    slaLabel: 'SLA: 4d left',
    slaClass: 'border-slate-200 bg-slate-50 text-slate-700',
    slaIcon: Clock,
    identity: 'Protected Identity (Sensitive)',
    isSensitive: true,
    steps: [
      { actor: 'Protected Identity (Sensitive)', action: 'Filed confidential grievance', time: '24h ago' },
      { actor: 'HOD · Dr. Ananya Sharma', action: 'Moved to Under Review (Identity masked)', time: '18h ago' },
    ],
    messages: [
      { sender: 'Protected Identity (Sensitive)', role: 'STUDENT', text: 'Requesting rubric verification against awarded viva scores.' },
      { sender: 'Dr. Ananya Sharma', role: 'HOD', text: 'Department moderation check initiated; identity remains shielded.' },
    ],
  },
  {
    id: 'appeal',
    tabLabel: '14-Day Appeal',
    code: 'CC-2026-1006',
    title: 'Re-evaluation mark missing on transcript',
    department: 'Examination',
    category: 'Examination & Results',
    statusLabel: 'Appeal Submitted',
    statusClass: 'border-orange-200 bg-orange-50 text-orange-800',
    slaLabel: 'SLA: 20h left',
    slaClass: 'border-slate-200 bg-slate-50 text-slate-700',
    slaIcon: Clock,
    identity: 'Aarav Patel · CSE',
    isSensitive: false,
    steps: [
      { actor: 'Admin · Campus Admin', action: 'Marked Resolved after batch sync', time: '2d ago' },
      { actor: 'Student · Aarav Patel', action: 'Filed formal appeal (14-day window)', time: '4h ago' },
      { actor: 'Director · Dr. Vikram Mehta', action: 'Queued for executive reopen decision', time: 'Now' },
    ],
    messages: [
      { sender: 'Aarav Patel', role: 'STUDENT', text: 'Provisional transcript still shows old grade before placement deadline.' },
      { sender: 'Dr. Vikram Mehta', role: 'DIRECTOR', text: 'Escalated to Exam Cell lead for immediate manual verification.' },
    ],
  },
];

const FAQS = [
  {
    q: 'Can I submit a grievance anonymously without logging in?',
    a: 'No. Campus Care enforces verified institutional access (Email/Password or Google Sign-In) so every complaint carries authentic accountability, a tracking secret, and real-time updates.',
  },
  {
    q: 'How does "Mark as Sensitive" protect student privacy?',
    a: 'When checked, your name, email, and student ID are masked as "Protected Identity (Sensitive)" for HOD and Staff accounts across case details, chat, and audit timelines. Only Admin and Director leadership retain full oversight.',
  },
  {
    q: 'What happens if I disagree with a resolved complaint?',
    a: 'Every RESOLVED grievance provides a 14-day Appeal Window. You can click "Appeal Resolution" inside the complaint drawer to escalate the case directly to Admin and the Director.',
  },
  {
    q: 'Are internal staff investigation notes hidden from students?',
    a: 'Yes. The backend strictly filters out internal staff investigation notes from student responses so private deliberations remain confidential.',
  },
];

export default function LandingPage() {
  const { user, isAuthenticated } = useAuth();
  const dashboardPath = getDashboardPath(user?.role);

  const [scenarioIdx, setScenarioIdx] = useState(0);
  const [previewPane, setPreviewPane] = useState('timeline');
  const [openFaq, setOpenFaq] = useState(0);

  const activeScenario = HERO_SCENARIOS[scenarioIdx];
  const SlaIcon = activeScenario.slaIcon;

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
          <Link to="/" className="flex min-w-0 items-center gap-2.5 sm:gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#0F172A] text-white sm:h-10 sm:w-10">
              <ShieldCheck className="h-5 w-5 text-blue-400" />
            </div>
            <div className="min-w-0">
              <span className="font-heading block truncate text-sm font-bold text-slate-900 sm:text-base">
                Campus Care
              </span>
              <span className="hidden truncate text-[11px] font-medium text-slate-500 sm:block">
                Institutional Grievance &amp; Redressal Platform
              </span>
            </div>
          </Link>

          <nav className="hidden items-center gap-6 text-xs font-semibold text-slate-600 md:flex">
            <a href="#workflow" className="transition-colors hover:text-slate-900">
              Workflow
            </a>
            <a href="#categories" className="transition-colors hover:text-slate-900">
              Categories
            </a>
            <a href="#policy" className="transition-colors hover:text-slate-900">
              Privacy Policy
            </a>
            <a href="#faq" className="transition-colors hover:text-slate-900">
              FAQ
            </a>
          </nav>

          <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
            {isAuthenticated ? (
              <Link
                to={dashboardPath}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F172A] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-slate-800 sm:text-sm"
              >
                <span className="sm:hidden">Dashboard</span>
                <span className="hidden sm:inline">
                  Open {ROLE_LABELS[user.role]} Portal
                </span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 sm:px-4 sm:py-2 sm:text-sm"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="rounded-lg bg-[#1D4ED8] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-blue-800 sm:px-4 sm:py-2 sm:text-sm"
                >
                  Student Register
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Editorial Split Hero with Live Interactive Case Preview */}
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-[11px] font-semibold tracking-wide text-[#1D4ED8] uppercase">
              <ShieldCheck className="h-3.5 w-3.5" />
              Transparent Institutional Governance
            </div>
            <h1 className="font-heading mt-5 text-3xl font-extrabold text-slate-900 sm:text-5xl sm:leading-[1.08]">
              Every Student Voice Tracked From Intake to Closure.
            </h1>
            <p className="mt-5 text-base leading-relaxed text-slate-600 sm:text-lg">
              Campus Care unifies students, staff handlers, Heads of Department,
              Administrators, and the Director in one auditable workspace—complete
              with SLA deadlines, evidence uploads, threaded chat, and 14-day
              appeals.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              {isAuthenticated ? (
                <Link
                  to={dashboardPath}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#0F172A] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-slate-800"
                >
                  Continue to Dashboard
                  <ArrowRight className="h-4 w-4" />
                </Link>
              ) : (
                <>
                  <Link
                    to="/login"
                    className="inline-flex items-center gap-2 rounded-lg bg-[#0F172A] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-slate-800"
                  >
                    Portal Sign In
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link
                    to="/register"
                    className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-50"
                  >
                    Student Register
                  </Link>
                </>
              )}
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-slate-100 pt-5 text-xs font-medium text-slate-500">
              <span className="tabular-nums">12 Lifecycle Statuses</span>
              <span className="tabular-nums">15 Grievance Categories</span>
              <span className="tabular-nums">14-Day Appeal Guarantee</span>
            </div>
          </div>

          {/* Interactive Product Preview Card */}
          <div className="lg:col-span-6">
            <div className="rounded-2xl border border-slate-200 bg-[#F8FAFC] p-4 shadow-[0_1px_3px_rgba(15,23,42,0.04)] sm:p-5">
              {/* Scenario Selector Pills */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
                <div className="flex flex-wrap gap-1.5">
                  {HERO_SCENARIOS.map((sc, idx) => (
                    <button
                      key={sc.id}
                      type="button"
                      onClick={() => setScenarioIdx(idx)}
                      className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                        scenarioIdx === idx
                          ? 'bg-[#0F172A] text-white'
                          : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      {sc.tabLabel}
                    </button>
                  ))}
                </div>
                <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  Interactive Preview
                </span>
              </div>

              {/* Case Card Header */}
              <div className="mt-4 rounded-xl border border-slate-200 bg-white p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="tabular-nums rounded bg-slate-100 px-2 py-0.5 font-mono text-xs font-bold text-slate-900">
                      {activeScenario.code}
                    </span>
                    <span
                      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${activeScenario.statusClass}`}
                    >
                      {activeScenario.statusLabel}
                    </span>
                    <span
                      className={`tabular-nums inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-semibold ${activeScenario.slaClass}`}
                    >
                      <SlaIcon className="h-3 w-3" />
                      {activeScenario.slaLabel}
                    </span>
                  </div>
                </div>

                <h3 className="font-heading mt-2.5 text-sm font-bold text-slate-900 sm:text-base">
                  {activeScenario.title}
                </h3>

                <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                  <span className="rounded border border-slate-200 bg-slate-50 px-2 py-0.5 font-medium text-slate-700">
                    {activeScenario.department}
                  </span>
                  <span className="font-medium text-[#1D4ED8]">
                    {activeScenario.category}
                  </span>
                  {activeScenario.isSensitive ? (
                    <span className="inline-flex items-center gap-1 rounded-full border border-amber-300 bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-800">
                      <ShieldAlert className="h-3 w-3" />
                      {activeScenario.identity}
                    </span>
                  ) : (
                    <span>· {activeScenario.identity}</span>
                  )}
                </div>

                {/* Segmented Toggle inside Preview */}
                <div className="mt-4 inline-flex rounded-lg border border-slate-200 bg-slate-100 p-0.5">
                  <button
                    type="button"
                    onClick={() => setPreviewPane('timeline')}
                    className={`rounded-md px-3 py-1 text-[11px] font-semibold transition-colors ${
                      previewPane === 'timeline'
                        ? 'bg-white text-slate-900 shadow-2xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Audit Timeline
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewPane('thread')}
                    className={`rounded-md px-3 py-1 text-[11px] font-semibold transition-colors ${
                      previewPane === 'thread'
                        ? 'bg-white text-slate-900 shadow-2xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Student-Staff Chat
                  </button>
                </div>

                {previewPane === 'timeline' ? (
                  <div className="mt-3 space-y-2.5 border-t border-slate-100 pt-3">
                    {activeScenario.steps.map((st, i) => (
                      <div key={st.action} className="flex items-start gap-2.5">
                        <span
                          className={`mt-1 h-2 w-2 shrink-0 rounded-full ${
                            i === activeScenario.steps.length - 1
                              ? 'bg-[#1D4ED8]'
                              : 'bg-slate-300'
                          }`}
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <p className="text-xs font-semibold text-slate-900">
                              {st.action}
                            </p>
                            <span className="tabular-nums text-[10px] text-slate-400">
                              {st.time}
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-500">
                            {st.actor}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="mt-3 space-y-2 border-t border-slate-100 pt-3">
                    {activeScenario.messages.map((m, idx) => (
                      <div
                        key={idx}
                        className={`rounded-lg border px-3 py-2 text-xs ${
                          m.role === 'STUDENT'
                            ? 'border-slate-200 bg-slate-50 text-slate-800'
                            : 'border-blue-200 bg-blue-50/50 text-slate-900'
                        }`}
                      >
                        <p className="font-bold">
                          {m.sender}{' '}
                          <span className="ml-1 rounded bg-white px-1.5 py-0.5 text-[10px] font-semibold text-slate-600">
                            {m.role}
                          </span>
                        </p>
                        <p className="mt-0.5 text-slate-700">{m.text}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4-Step Process Strip */}
      <section id="workflow" className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="mb-8">
          <p className="text-xs font-bold uppercase tracking-wider text-[#1D4ED8]">
            End-to-End Lifecycle
          </p>
          <h2 className="font-heading mt-1 text-2xl font-bold text-slate-900">
            How Campus Care Works
          </h2>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {WORKFLOW_STEPS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.step}
                className="flex flex-col rounded-xl border border-slate-200 bg-white p-5 transition-colors hover:border-slate-300"
              >
                <div className="flex items-center justify-between">
                  <span className="tabular-nums font-mono text-xs font-bold tracking-wider text-[#1D4ED8]">
                    STEP {item.step}
                  </span>
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-800">
                    <Icon className="h-4 w-4" />
                  </div>
                </div>
                <h3 className="font-heading mt-4 text-base font-bold text-slate-900">
                  {item.title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-slate-600 sm:text-[13px]">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Structured 15-Category Matrix */}
      <section
        id="categories"
        className="border-y border-slate-200 bg-white py-14"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#1D4ED8]">
                Comprehensive Coverage
              </p>
              <h2 className="font-heading mt-1 text-2xl font-bold text-slate-900">
                15 Supported Grievance Categories
              </h2>
            </div>
            <p className="text-xs text-slate-500">
              Structured routing across academic, residential, and administrative services
            </p>
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3 lg:grid-cols-5">
            {COMPLAINT_CATEGORIES.map((category, idx) => (
              <div
                key={category}
                className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-[#F8FAFC] px-3.5 py-3 transition-colors hover:border-slate-300 hover:bg-white"
              >
                <span className="tabular-nums flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#0F172A] font-mono text-[10px] font-bold text-white">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <span className="text-xs font-semibold text-slate-800">
                  {category}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Privacy & Non-Anonymous Policy Cards */}
      <section id="policy" className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="mb-8">
          <p className="text-xs font-bold uppercase tracking-wider text-[#1D4ED8]">
            Trust &amp; Governance
          </p>
          <h2 className="font-heading mt-1 text-2xl font-bold text-slate-900">
            Privacy &amp; Non-Anonymous Policy
          </h2>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#0F172A] text-white">
              <CheckCircle2 className="h-5 w-5 text-blue-400" />
            </div>
            <h3 className="font-heading mt-4 text-base font-bold text-slate-900">
              No Anonymous Guest Submissions
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Authenticated login (email/password or Google Sign-In) is required
              for every filing, preventing spam and guaranteeing verified case
              ownership.
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-amber-200 bg-amber-50 text-amber-700">
              <Lock className="h-5 w-5" />
            </div>
            <h3 className="font-heading mt-4 text-base font-bold text-slate-900">
              Sensitive Identity Protection
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Students can flag sensitive complaints so HOD and Staff accounts
              only see &ldquo;Protected Identity (Sensitive)&rdquo; while Admin
              and Director retain oversight.
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-blue-200 bg-blue-50 text-[#1D4ED8]">
              <RotateCcw className="h-5 w-5" />
            </div>
            <h3 className="font-heading mt-4 text-base font-bold text-slate-900">
              14-Day Appeal Guarantee
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Every resolved grievance includes a 14-day window to file a formal
              appeal, alerting leadership for independent review or reopening.
            </p>
          </div>
        </div>
      </section>

      {/* FAQ Accordion */}
      <section id="faq" className="mx-auto max-w-4xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="mb-6 text-center">
          <h2 className="font-heading text-2xl font-bold text-slate-900">
            Frequently Asked Questions
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Answers regarding accountability, identity shielding, and appeals.
          </p>
        </div>

        <div className="space-y-2.5">
          {FAQS.map((item, index) => {
            const isOpen = openFaq === index;
            return (
              <div
                key={item.q}
                className="rounded-xl border border-slate-200 bg-white transition-colors hover:border-slate-300"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? -1 : index)}
                  aria-expanded={isOpen}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
                >
                  <span className="text-sm font-bold text-slate-900">
                    {item.q}
                  </span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-slate-500 transition-transform duration-150 ${
                      isOpen ? 'rotate-180 text-[#1D4ED8]' : ''
                    }`}
                  />
                </button>
                {isOpen ? (
                  <div className="border-t border-slate-100 px-5 py-3.5 text-sm leading-relaxed text-slate-600">
                    {item.a}
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>
      </section>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 py-6 text-xs text-slate-500 sm:flex-row sm:px-6 lg:px-8">
          <span>Campus Care · Institutional Grievance Redressal Platform</span>
          <span>Verified Role-Based Access · SLA &amp; Audit Logged</span>
        </div>
      </footer>
    </div>
  );
}
