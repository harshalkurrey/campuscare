import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BadgeCheck,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock3,
  FileText,
  History,
  LockKeyhole,
  Route,
  UsersRound,
} from 'lucide-react';
import BrandLogo from '../components/BrandLogo';
import { useAuth } from '../context/AuthContext';
import { ROLE_LABELS, getDashboardPath } from '../constants/campus';

const WORKFLOW_STEPS = [
  { number: '01', title: 'File Issue', icon: FileText },
  { number: '02', title: 'Auto-Route', icon: Route },
  { number: '03', title: 'Track SLA', icon: Clock3 },
  { number: '04', title: 'Verified Closure', icon: CheckCircle2 },
];

const TRACKER_STEPS = [
  { label: 'Submitted', state: 'complete' },
  { label: 'Assigned to HOD', state: 'complete' },
  { label: 'Action Taken', state: 'current' },
  { label: 'Verified Closure', state: 'upcoming' },
];

const ROLES = [
  {
    id: 'student',
    label: 'Student',
    title: 'Raise the issue. Follow the resolution.',
    capabilities: [
      'Submit a grievance with supporting evidence',
      'Track status, owner, and SLA deadline',
      'Reply to updates and appeal a resolution',
    ],
  },
  {
    id: 'staff',
    label: 'Staff',
    title: 'Move assigned cases forward.',
    capabilities: [
      'Review assigned cases and due dates',
      'Keep students updated in the case thread',
      'Record progress and resolution notes',
    ],
  },
  {
    id: 'hod',
    label: 'HOD',
    title: 'Route department cases with context.',
    capabilities: [
      'Review the department queue',
      'Assign a responsible staff handler',
      'Monitor SLA risk and escalate cases',
    ],
  },
  {
    id: 'leadership',
    label: 'Admin & Director',
    title: 'See the full picture. Close the loop.',
    capabilities: [
      'Review cases across the institution',
      'Monitor service levels and department trends',
      'Resolve escalations and student appeals',
    ],
  },
];

const FAQS = [
  {
    question: 'How does a student submit a grievance?',
    answer:
      'Sign in with a verified email or Google account, describe the issue, choose a category, and attach supporting evidence. Each submission receives a private tracking code.',
  },
  {
    question: 'How are sensitive cases handled?',
    answer:
      'When a case is marked sensitive, the student identity is masked in Staff and HOD views. Admin and Director roles retain oversight for accountable review.',
  },
  {
    question: 'Can a student appeal a resolution?',
    answer:
      'Yes. Students can submit an appeal within 14 days after a case is resolved. The appeal is routed to institutional leadership for review.',
  },
  {
    question: 'Can students see internal investigation notes?',
    answer:
      'No. Private staff notes stay separate from the student-facing case thread. Status changes and resolution updates remain visible to the student.',
  },
];

const NAV_LINKS = [
  { label: 'Workflow', href: '#workflow' },
  { label: 'Roles', href: '#roles' },
  { label: 'FAQ', href: '#faq' },
];

const NAV_LINK_CLASS =
  'whitespace-nowrap text-sm font-medium text-[#475569] transition-colors hover:text-[#0A192F] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2563EB]';

function NavigationLinks({ mobile = false }) {
  return (
    <nav
      aria-label={mobile ? 'Mobile navigation' : 'Main navigation'}
      className={
        mobile
          ? 'flex items-center justify-between gap-5 overflow-x-auto border-t border-[#E2E8F0] py-3 md:hidden'
          : 'hidden items-center justify-center gap-8 md:flex'
      }
    >
      {NAV_LINKS.map((item) => (
        <a key={item.href} href={item.href} className={NAV_LINK_CLASS}>
          {item.label}
        </a>
      ))}
    </nav>
  );
}

function ProductPreview() {
  return (
    <div className="relative isolate mx-auto w-full max-w-[570px] px-2 py-5 sm:px-6 sm:py-8 lg:px-0 lg:py-4">
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 opacity-70"
        style={{
          backgroundImage:
            'radial-gradient(#CBD5E1 0.8px, transparent 0.8px)',
          backgroundSize: '18px 18px',
          maskImage:
            'linear-gradient(to bottom, transparent, black 14%, black 86%, transparent)',
        }}
      />

      <article className="overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white shadow-[0_24px_70px_rgba(10,25,47,0.10)]">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E8F0] px-5 py-4 sm:px-6">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#64748B]">
              Case overview
            </p>
            <p className="mt-1 font-mono text-sm font-semibold text-[#0A192F]">
              Ticket #CC-1042
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-md border border-blue-100 bg-[#EFF6FF] px-2.5 py-1 text-xs font-semibold text-[#2563EB]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#2563EB]" />
            In Progress
          </span>
        </header>

        <div className="px-5 py-5 sm:px-6 sm:py-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-[#0A192F]">
                Classroom projector not working
              </p>
              <p className="mt-1 text-xs text-[#64748B]">
                Submitted by a verified student
              </p>
            </div>
            <span className="rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-1 text-xs font-medium text-[#475569]">
              Facilities
            </span>
          </div>

          <div className="mt-6 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#0A192F]">
                <Clock3 className="h-4 w-4 text-[#2563EB]" />
                SLA deadline
              </div>
              <span className="tabular-nums text-xs font-semibold text-[#475569]">
                18h remaining
              </span>
            </div>
            <div
              role="progressbar"
              aria-label="SLA time elapsed"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={68}
              className="mt-3 h-1.5 overflow-hidden rounded-full bg-[#E2E8F0]"
            >
              <div className="h-full w-[68%] rounded-full bg-[#2563EB]" />
            </div>
            <div className="mt-2 flex justify-between text-[10px] text-[#64748B]">
              <span>Received today</span>
              <span>Due tomorrow</span>
            </div>
          </div>

          <div className="mt-7">
            <div className="flex items-center justify-between gap-3">
              <p className="text-xs font-semibold text-[#0A192F]">
                Resolution progress
              </p>
              <span className="text-[10px] font-medium text-[#64748B]">
                Step 3 of 4
              </span>
            </div>

            <div className="relative mt-5">
              <span
                aria-hidden="true"
                className="absolute top-3 left-[12.5%] right-[12.5%] h-px bg-[#E2E8F0]"
              />
              <ol className="grid grid-cols-4 gap-1">
                {TRACKER_STEPS.map((step, index) => (
                  <li
                    key={step.label}
                    className="relative z-10 flex min-w-0 flex-col items-center text-center"
                  >
                    <span
                      className={`flex h-6 w-6 items-center justify-center rounded-full border text-[10px] font-bold ${
                        step.state === 'complete'
                          ? 'border-[#0A192F] bg-[#0A192F] text-white'
                          : step.state === 'current'
                            ? 'border-[#2563EB] bg-[#EFF6FF] text-[#2563EB] ring-4 ring-white'
                            : 'border-[#E2E8F0] bg-white text-[#64748B]'
                      }`}
                    >
                      {step.state === 'complete' ? (
                        <Check className="h-3.5 w-3.5" />
                      ) : (
                        index + 1
                      )}
                    </span>
                    <span
                      className={`mt-2 max-w-[76px] text-[9px] font-medium leading-tight sm:max-w-[100px] sm:text-[10px] ${
                        step.state === 'upcoming'
                          ? 'text-[#64748B]'
                          : 'text-[#0A192F]'
                      }`}
                    >
                      {step.label}
                    </span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>

        <footer className="flex items-center justify-between border-t border-[#E2E8F0] px-5 py-3.5 text-[11px] sm:px-6">
          <span className="text-[#64748B]">Last updated 12 minutes ago</span>
          <span className="inline-flex items-center gap-1.5 font-medium text-[#475569]">
            <LockKeyhole className="h-3.5 w-3.5 text-[#64748B]" />
            Audit trail on
          </span>
        </footer>
      </article>
    </div>
  );
}

export default function LandingPage() {
  const { user, isAuthenticated } = useAuth();
  const dashboardPath = getDashboardPath(user?.role);
  const [activeRole, setActiveRole] = useState(ROLES[0].id);
  const [openFaq, setOpenFaq] = useState(-1);

  const selectedRole = ROLES.find((role) => role.id === activeRole) || ROLES[0];
  const portalPath = isAuthenticated ? dashboardPath : '/login';
  const portalLabel =
    isAuthenticated && user?.role
      ? 'Open ' + ROLE_LABELS[user.role] + ' Portal'
      : 'Open Portal';

  return (
    <div className="min-h-screen overflow-x-clip bg-[#FFFFFF] text-[#0A192F]">
      <header className="sticky top-0 z-30 border-b border-[#E2E8F0] bg-white/95 backdrop-blur">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between gap-4 md:grid md:grid-cols-[1fr_auto_1fr]">
            <Link
              to="/"
              aria-label="Campus Care home"
              className="inline-flex shrink-0 items-center rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2563EB]"
            >
              <BrandLogo className="h-11 w-auto" />
            </Link>

            <NavigationLinks />

            <div className="ml-auto flex shrink-0 items-center gap-2 sm:gap-3">
              {isAuthenticated ? (
                <Link
                  to={dashboardPath}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#0A192F] px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#0A192F]/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] sm:px-4 sm:text-sm"
                >
                  Portal
                  <ArrowRight className="h-4 w-4" />
                </Link>
              ) : (
                <>
                  <Link
                    to="/login"
                    className="rounded-lg px-2.5 py-2 text-xs font-semibold text-[#475569] transition-colors hover:bg-[#F8FAFC] hover:text-[#0A192F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] sm:px-3 sm:text-sm"
                  >
                    Sign In
                  </Link>
                  <Link
                    to="/register"
                    className="whitespace-nowrap rounded-lg bg-[#0A192F] px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#0A192F]/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] sm:px-4 sm:text-sm"
                  >
                    Student Register
                  </Link>
                </>
              )}
            </div>
          </div>

          <NavigationLinks mobile />
        </div>
      </header>

      <main>
        <section className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-8 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-12 lg:gap-8 lg:px-8 lg:py-20">
          <div className="lg:col-span-6">
            <p className="inline-flex items-center gap-2 text-xs font-semibold text-[#2563EB] sm:text-sm">
              <span className="h-px w-6 bg-[#2563EB]" />
              A clearer path from report to resolution
            </p>
            <h1 className="mt-5 max-w-2xl text-[2.75rem] font-bold leading-[1.02] tracking-[-0.06em] text-[#0A192F] sm:text-6xl lg:text-[3.8rem] xl:text-[4.15rem]">
              Campus grievances, resolved on record.
            </h1>
            <p className="mt-5 max-w-xl text-base leading-7 text-[#475569] sm:text-lg sm:leading-8">
              Give every report a clear owner, visible deadlines, and a verified
              path to resolution.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link
                to={portalPath}
                className="inline-flex items-center gap-2 rounded-lg bg-[#0A192F] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#0A192F]/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
              >
                {portalLabel}
                <ArrowRight className="h-4 w-4" />
              </Link>
              {!isAuthenticated ? (
                <Link
                  to="/register"
                  className="inline-flex items-center rounded-lg border border-[#E2E8F0] bg-white px-5 py-3 text-sm font-semibold text-[#0A192F] transition-colors hover:bg-[#F8FAFC] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
                >
                  Student Register
                </Link>
              ) : null}
            </div>

            <ul className="mt-7 flex flex-wrap items-center gap-x-4 gap-y-2 text-[11px] font-medium text-[#475569] sm:gap-x-5 sm:text-xs">
              {['OTP-Verified', 'Automated SLA', 'Full Audit Trail'].map(
                (item) => (
                  <li key={item} className="inline-flex items-center gap-1.5">
                    <CheckCircle2
                      aria-hidden="true"
                      className="h-3.5 w-3.5 text-[#2563EB]"
                    />
                    {item}
                  </li>
                )
              )}
            </ul>
          </div>

          <div className="lg:col-span-6">
            <ProductPreview />
          </div>
        </section>

        <section id="workflow" className="border-y border-[#E2E8F0] bg-[#F8FAFC]">
          <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-14 lg:px-8">
            <div className="mb-7 flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-[#2563EB] sm:text-sm">
                  How it works
                </p>
                <h2 className="mt-2 text-2xl font-bold tracking-[-0.04em] text-[#0A192F] sm:text-3xl">
                  One connected workflow.
                </h2>
              </div>
              <p className="max-w-sm text-sm leading-6 text-[#475569]">
                Each case moves with an owner, a deadline, and a record of what
                happened.
              </p>
            </div>

            <div className="relative">
              <span
                aria-hidden="true"
                className="absolute top-6 right-[12.5%] left-[12.5%] hidden h-px bg-[#E2E8F0] md:block"
              />
              <ol className="grid grid-cols-2 gap-x-3 gap-y-7 md:grid-cols-4 md:gap-0">
                {WORKFLOW_STEPS.map((step) => {
                  const Icon = step.icon;
                  return (
                    <li
                      key={step.number}
                      className="relative flex min-w-0 flex-col items-center gap-3 text-center md:px-3"
                    >
                      <span className="relative z-10 flex h-12 w-12 items-center justify-center rounded-xl border border-blue-100 bg-[#EFF6FF] text-[#2563EB]">
                        <Icon aria-hidden="true" className="h-5 w-5" strokeWidth={1.8} />
                      </span>
                      <span className="font-mono text-[10px] font-semibold tabular-nums text-[#64748B]">
                        {step.number}
                      </span>
                      <span className="text-sm font-semibold text-[#0A192F]">
                        {step.title}
                      </span>
                    </li>
                  );
                })}
              </ol>
            </div>
          </div>
        </section>

        <section id="features" className="bg-[#FFFFFF]">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
            <div className="max-w-2xl">
              <p className="text-sm font-semibold text-[#2563EB]">
                Built for accountable service
              </p>
              <h2 className="mt-3 text-3xl font-bold tracking-[-0.045em] text-[#0A192F] sm:text-4xl">
                The right details, visible at every step.
              </h2>
            </div>

            <div className="mt-9 grid grid-cols-1 gap-4 lg:grid-cols-12">
              <article className="group rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_16px_38px_rgba(10,25,47,0.07)] sm:p-7 lg:col-span-7">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-blue-100 bg-[#EFF6FF] text-[#2563EB]">
                  <UsersRound className="h-5 w-5" strokeWidth={1.8} />
                </div>
                <div className="mt-5 grid gap-6 sm:grid-cols-[0.8fr_1.2fr] sm:items-end">
                  <div>
                    <h3 className="text-lg font-semibold tracking-tight text-[#0A192F]">
                      4-tier accountability
                    </h3>
                    <p className="mt-2 max-w-sm text-sm leading-6 text-[#475569]">
                      Clear ownership from the first report through institutional
                      review.
                    </p>
                  </div>
                  <ol className="flex flex-wrap items-center gap-1.5 text-[10px] font-semibold text-[#475569] sm:justify-end sm:text-[11px]">
                    {['Student', 'Staff', 'HOD', 'Director'].map((role, index) => (
                      <li key={role} className="flex items-center gap-1.5">
                        <span className="rounded-md border border-[#E2E8F0] bg-white px-2 py-1.5">
                          {role}
                        </span>
                        {index < 3 ? (
                          <ArrowRight
                            aria-hidden="true"
                            className="h-3 w-3 text-[#2563EB]"
                          />
                        ) : null}
                      </li>
                    ))}
                  </ol>
                </div>
              </article>

              <article className="rounded-2xl border border-[#E2E8F0] bg-white p-5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_16px_38px_rgba(10,25,47,0.07)] sm:p-7 lg:col-span-5">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-blue-100 bg-[#EFF6FF] text-[#2563EB]">
                  <Clock3 className="h-5 w-5" strokeWidth={1.8} />
                </div>
                <h3 className="mt-5 text-lg font-semibold tracking-tight text-[#0A192F]">
                  Time-bound SLA tracking
                </h3>
                <p className="mt-2 text-sm leading-6 text-[#475569]">
                  Deadlines stay visible based on case priority.
                </p>
                <div className="mt-5 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3.5">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-medium text-[#475569]">Normal priority</span>
                    <span className="font-semibold text-[#0A192F]">5 day target</span>
                  </div>
                  <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-[#E2E8F0]">
                    <div className="h-full w-[58%] rounded-full bg-[#2563EB]" />
                  </div>
                </div>
              </article>

              <article className="rounded-2xl border border-[#E2E8F0] bg-white p-5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_16px_38px_rgba(10,25,47,0.07)] sm:p-7 lg:col-span-5">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-blue-100 bg-[#EFF6FF] text-[#2563EB]">
                  <BadgeCheck className="h-5 w-5" strokeWidth={1.8} />
                </div>
                <h3 className="mt-5 text-lg font-semibold tracking-tight text-[#0A192F]">
                  OTP-verified access
                </h3>
                <p className="mt-2 text-sm leading-6 text-[#475569]">
                  Confirmed email accounts keep each case connected to its owner.
                </p>
                <div className="mt-5 flex items-center gap-3 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3.5">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#EFF6FF] text-[#2563EB]">
                    <Check className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-xs font-semibold text-[#0A192F]">Email verified</p>
                    <p className="mt-0.5 text-[11px] text-[#64748B]">
                      Account access confirmed
                    </p>
                  </div>
                </div>
              </article>

              <article className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_16px_38px_rgba(10,25,47,0.07)] sm:p-7 lg:col-span-7">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-blue-100 bg-[#EFF6FF] text-[#2563EB]">
                  <History className="h-5 w-5" strokeWidth={1.8} />
                </div>
                <div className="mt-5 grid gap-6 sm:grid-cols-[0.8fr_1.2fr] sm:items-center">
                  <div>
                    <h3 className="text-lg font-semibold tracking-tight text-[#0A192F]">
                      Complete audit &amp; appeal trail
                    </h3>
                    <p className="mt-2 max-w-sm text-sm leading-6 text-[#475569]">
                      Status changes, remarks, and appeal decisions stay together
                      on the case record.
                    </p>
                  </div>
                  <div className="space-y-2 rounded-xl border border-[#E2E8F0] bg-white p-3.5">
                    {[
                      ['09:14', 'Case submitted'],
                      ['11:32', 'Assigned to department'],
                      ['14:08', 'Staff update recorded'],
                    ].map(([time, label], index) => (
                      <div key={label} className="flex items-center gap-2.5">
                        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#EFF6FF] text-[#2563EB]">
                          {index < 2 ? (
                            <Check className="h-3 w-3" />
                          ) : (
                            <span className="h-1.5 w-1.5 rounded-full bg-[#2563EB]" />
                          )}
                        </span>
                        <span className="font-mono text-[10px] text-[#64748B]">{time}</span>
                        <span className="min-w-0 truncate text-[11px] font-medium text-[#475569]">
                          {label}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </article>
            </div>
          </div>
        </section>

        <section id="roles" className="border-y border-[#E2E8F0] bg-[#F8FAFC]">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
            <div className="max-w-xl">
              <p className="text-sm font-semibold text-[#2563EB]">
                Clear ownership at every step
              </p>
              <h2 className="mt-3 text-3xl font-bold tracking-[-0.045em] text-[#0A192F] sm:text-4xl">
                One workflow. Defined roles.
              </h2>
            </div>

            <div className="mt-8">
              <div
                role="tablist"
                aria-label="Campus Care roles"
                className="flex gap-1 overflow-x-auto border-b border-[#E2E8F0]"
              >
                {ROLES.map((role) => (
                  <button
                    key={role.id}
                    type="button"
                    role="tab"
                    id={'role-tab-' + role.id}
                    aria-selected={activeRole === role.id}
                    aria-controls="role-panel"
                    onClick={() => setActiveRole(role.id)}
                    className={
                      'shrink-0 border-b-2 px-3 py-3 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#2563EB] sm:px-5 ' +
                      (activeRole === role.id
                        ? 'border-[#2563EB] text-[#0A192F]'
                        : 'border-transparent text-[#475569] hover:text-[#0A192F]')
                    }
                  >
                    {role.label}
                  </button>
                ))}
              </div>

              <div
                id="role-panel"
                role="tabpanel"
                aria-labelledby={'role-tab-' + selectedRole.id}
                className="grid gap-6 py-7 sm:grid-cols-[0.9fr_1.1fr] sm:gap-10 sm:py-9"
              >
                <h3 className="max-w-md text-xl font-semibold leading-snug tracking-[-0.025em] text-[#0A192F] sm:text-2xl">
                  {selectedRole.title}
                </h3>
                <ul className="space-y-3">
                  {selectedRole.capabilities.map((capability) => (
                    <li
                      key={capability}
                      className="flex items-start gap-2.5 text-sm leading-6 text-[#475569]"
                    >
                      <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-[#2563EB]" />
                      {capability}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        <section id="policy" className="border-b border-[#E2E8F0]">
          <div className="mx-auto grid max-w-6xl gap-7 px-4 py-14 sm:px-6 sm:py-16 md:grid-cols-[0.8fr_1.2fr] md:gap-12 lg:px-8">
            <div>
              <p className="text-sm font-semibold text-[#2563EB]">Privacy, by design</p>
              <h2 className="mt-3 text-2xl font-bold tracking-[-0.035em] text-[#0A192F] sm:text-3xl">
                Accountability with discretion.
              </h2>
            </div>
            <div>
              <p className="max-w-2xl text-sm leading-7 text-[#475569] sm:text-base">
                Verified access keeps each case connected to its owner. Sensitive
                identities stay masked in Staff and HOD views, while an auditable
                timeline gives institutional leadership the context to review
                each case.
              </p>
              <div className="mt-5 flex flex-wrap gap-2">
                {['Verified access', 'Role-based visibility', 'Recorded decisions'].map(
                  (item) => (
                    <span
                      key={item}
                      className="rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-1.5 text-[11px] font-medium text-[#475569]"
                    >
                      {item}
                    </span>
                  )
                )}
              </div>
            </div>
          </div>
        </section>

        <section id="faq" className="border-b border-[#E2E8F0]">
          <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
            <div className="max-w-2xl">
              <p className="text-sm font-semibold text-[#2563EB]">Frequently asked</p>
              <h2 className="mt-3 text-3xl font-bold tracking-[-0.045em] text-[#0A192F] sm:text-4xl">
                Clear answers, no runaround.
              </h2>
            </div>

            <div className="mt-8 divide-y divide-[#E2E8F0] border-y border-[#E2E8F0]">
              {FAQS.map((item, index) => {
                const isOpen = openFaq === index;
                const answerId = 'faq-answer-' + index;
                return (
                  <div key={item.question}>
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? -1 : index)}
                      aria-expanded={isOpen}
                      aria-controls={answerId}
                      className="flex w-full items-center justify-between gap-4 py-5 text-left focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#2563EB]"
                    >
                      <span className="text-sm font-semibold text-[#0A192F] sm:text-base">
                        {item.question}
                      </span>
                      <ChevronDown
                        aria-hidden="true"
                        className={`h-4 w-4 shrink-0 text-[#475569] transition-transform duration-200 motion-reduce:transition-none ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    <div
                      id={answerId}
                      className={`grid transition-[grid-template-rows] duration-200 motion-reduce:transition-none ${
                        isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'
                      }`}
                    >
                      <div className="overflow-hidden">
                        <p className="max-w-3xl pb-5 pr-8 text-sm leading-6 text-[#475569]">
                          {item.answer}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <section className="px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
          <div
            className="relative mx-auto flex max-w-6xl flex-col gap-7 overflow-hidden rounded-2xl bg-[#0A192F] px-6 py-8 text-white sm:px-9 sm:py-10 lg:flex-row lg:items-center lg:justify-between lg:px-12 lg:py-12"
            style={{
              backgroundImage:
                'radial-gradient(circle at 88% 10%, rgba(37,99,235,0.25), transparent 30%)',
            }}
          >
            <div className="relative max-w-2xl">
              <p className="text-xs font-semibold text-blue-200">Campus Care</p>
              <h2 className="mt-3 text-2xl font-bold leading-tight tracking-[-0.04em] sm:text-3xl">
                Ready to bring transparent accountability to your campus?
              </h2>
            </div>
            <div className="relative flex shrink-0 flex-wrap items-center gap-3">
              <Link
                to={portalPath}
                className="inline-flex items-center gap-2 rounded-lg bg-white px-4 py-2.5 text-sm font-semibold text-[#0A192F] transition-colors hover:bg-[#F8FAFC] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                {portalLabel}
                <ArrowRight className="h-4 w-4" />
              </Link>
              {!isAuthenticated ? (
                <Link
                  to="/register"
                  className="inline-flex items-center rounded-lg border border-white/35 bg-white/5 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  Student Register
                </Link>
              ) : null}
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-[#E2E8F0] bg-white">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-7 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
          <Link
            to="/"
            aria-label="Campus Care home"
            className="inline-flex w-fit rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2563EB]"
          >
            <BrandLogo className="h-10 w-auto" />
          </Link>

          <nav
            aria-label="Footer navigation"
            className="flex flex-wrap items-center gap-x-6 gap-y-3 text-sm"
          >
            <a href="#workflow" className={NAV_LINK_CLASS}>
              Workflow
            </a>
            <a href="#roles" className={NAV_LINK_CLASS}>
              Roles
            </a>
            <a href="#faq" className={NAV_LINK_CLASS}>
              FAQ
            </a>
            <a href="#policy" className={NAV_LINK_CLASS}>
              Privacy
            </a>
          </nav>

          <p className="text-xs text-[#64748B]">
            © {new Date().getFullYear()} Campus Care
          </p>
        </div>
      </footer>
    </div>
  );
}
