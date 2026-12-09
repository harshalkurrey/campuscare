import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ChevronDown,
  Clock3,
  ShieldCheck,
  UsersRound,
} from 'lucide-react';
import BrandLogo from '../components/BrandLogo';
import { useAuth } from '../context/AuthContext';
import { ROLE_LABELS, getDashboardPath } from '../constants/campus';

const FLOW_STEPS = [
  { number: '01', title: 'Intake' },
  { number: '02', title: 'HOD Routing' },
  { number: '03', title: 'SLA Tracking' },
  { number: '04', title: 'Verified Closure' },
];

const PILLARS = [
  {
    icon: ShieldCheck,
    title: 'OTP-verified access',
    description:
      'Every student account starts with a confirmed email address, so each case has a clear owner and a reliable reply path.',
  },
  {
    icon: Clock3,
    title: 'Time-bound SLA tracking',
    description:
      'Priority and deadlines stay visible throughout review, assignment, response, and resolution.',
  },
  {
    icon: UsersRound,
    title: 'Four-tier accountability',
    description:
      'Students, staff, HODs, and institutional leadership each have a clear role in moving a grievance forward.',
  },
];

const ROLES = [
  {
    id: 'student',
    label: 'Student',
    title: 'Raise the issue. Follow the resolution.',
    description:
      'Submit evidence, track every update, message the assigned team, and appeal a resolution when needed.',
  },
  {
    id: 'staff',
    label: 'Staff',
    title: 'Resolve the work assigned to you.',
    description:
      'Review your cases, keep students informed, add progress notes, and record the outcome in one thread.',
  },
  {
    id: 'hod',
    label: 'HOD',
    title: 'Route department cases with context.',
    description:
      'Triage incoming grievances, assign the right handler, monitor deadlines, and protect sensitive identities.',
  },
  {
    id: 'leadership',
    label: 'Admin & Director',
    title: 'See the full picture. Close the loop.',
    description:
      'Review institution-wide service levels, intervene in escalations, and oversee appeals through verified closure.',
  },
];

const FAQS = [
  {
    question: 'How do students submit a grievance?',
    answer:
      'Students sign in with a verified email or Google account, describe the issue, choose a category, and attach supporting evidence. Each submission receives a private tracking code.',
  },
  {
    question: 'How does sensitive identity protection work?',
    answer:
      'When a student marks a case sensitive, their identity is masked for staff and HOD users. Admin and Director roles retain oversight for accountable review.',
  },
  {
    question: 'What happens when a case is resolved?',
    answer:
      'The student can review the outcome and appeal within 14 days. An appeal is routed to leadership for an independent decision.',
  },
  {
    question: 'Can students see internal investigation notes?',
    answer:
      'No. Internal notes are kept separate from the student-facing case thread, while status changes and resolution updates remain visible.',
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
    <div className="min-h-screen bg-[#FFFFFF] text-[#0A192F]">
      <header className="sticky top-0 z-30 border-b border-[#E2E8F0] bg-[#FFFFFF]/95 backdrop-blur">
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
        <section className="mx-auto max-w-6xl px-4 pb-16 pt-16 sm:px-6 sm:pb-20 sm:pt-24 lg:px-8 lg:pb-24 lg:pt-28">
          <div className="max-w-4xl">
            <p className="text-sm font-semibold text-[#2563EB]">
              A clearer path from report to resolution
            </p>
            <h1 className="mt-5 max-w-4xl text-4xl font-bold leading-[1.06] tracking-[-0.055em] text-[#0A192F] sm:text-6xl lg:text-7xl">
              Campus grievances,
              <br className="hidden sm:block" /> resolved on record.
            </h1>
            <p className="mt-6 max-w-2xl text-base leading-7 text-[#475569] sm:text-lg sm:leading-8">
              One accountable place to raise an issue, follow its progress, and
              reach a verified resolution.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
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
                  className="inline-flex items-center rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-5 py-3 text-sm font-semibold text-[#0A192F] transition-colors hover:bg-[#F8FAFC] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
                >
                  Student Register
                </Link>
              ) : null}
            </div>
          </div>

          <div
            aria-label="Resolution workflow: intake, HOD routing, SLA tracking, verified closure"
            className="mt-14 overflow-hidden border-y border-[#E2E8F0] sm:mt-20"
          >
            <ol className="grid grid-cols-2 md:grid-cols-4">
              {FLOW_STEPS.map((step, index) => (
                <li
                  key={step.number}
                  className={
                    'relative min-w-0 px-4 py-5 sm:px-6 sm:py-6 ' +
                    (index < 2 ? 'border-b border-[#E2E8F0] md:border-b-0 ' : '') +
                    (index % 2 === 0 ? 'border-r border-[#E2E8F0] ' : '') +
                    (index < 3 ? 'md:border-r md:border-[#E2E8F0]' : 'md:border-r-0')
                  }
                >
                  <span className="font-mono text-xs font-semibold tabular-nums text-[#2563EB]">
                    {step.number}
                  </span>
                  <p className="mt-2 text-sm font-semibold text-[#0A192F] sm:text-base">
                    {step.title}
                  </p>
                  {index < FLOW_STEPS.length - 1 ? (
                    <ArrowRight
                      aria-hidden="true"
                      className="absolute right-[-9px] top-1/2 z-10 hidden h-4 w-4 -translate-y-1/2 bg-[#FFFFFF] text-[#475569] md:block"
                    />
                  ) : null}
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section id="workflow" className="border-t border-[#E2E8F0]">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
            <div className="max-w-xl">
              <p className="text-sm font-semibold text-[#2563EB]">The essentials</p>
              <h2 className="mt-3 text-3xl font-bold tracking-[-0.04em] text-[#0A192F] sm:text-4xl">
                A process people can trust.
              </h2>
            </div>

            <div className="mt-10 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
              {PILLARS.map((pillar) => {
                const Icon = pillar.icon;
                return (
                  <article
                    key={pillar.title}
                    className="border-t border-[#E2E8F0] pt-5"
                  >
                    <Icon
                      aria-hidden="true"
                      className="h-5 w-5 text-[#2563EB]"
                      strokeWidth={1.8}
                    />
                    <h3 className="mt-5 text-base font-semibold text-[#0A192F]">
                      {pillar.title}
                    </h3>
                    <p className="mt-2 text-sm leading-6 text-[#475569]">
                      {pillar.description}
                    </p>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        <section id="roles" className="border-t border-[#E2E8F0] bg-[#F8FAFC]">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
            <div className="max-w-xl">
              <p className="text-sm font-semibold text-[#2563EB]">
                Clear ownership at every step
              </p>
              <h2 className="mt-3 text-3xl font-bold tracking-[-0.04em] text-[#0A192F] sm:text-4xl">
                One workflow. Defined roles.
              </h2>
            </div>

            <div className="mt-9">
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
                className="grid gap-4 py-7 sm:grid-cols-[0.9fr_1.1fr] sm:gap-10 sm:py-9"
              >
                <h3 className="max-w-md text-xl font-semibold leading-snug tracking-[-0.025em] text-[#0A192F] sm:text-2xl">
                  {selectedRole.title}
                </h3>
                <p className="max-w-2xl text-sm leading-7 text-[#475569] sm:text-base">
                  {selectedRole.description}
                </p>
              </div>
            </div>
          </div>
        </section>

        <section id="policy" className="border-t border-[#E2E8F0]">
          <div className="mx-auto grid max-w-6xl gap-4 px-4 py-14 sm:px-6 sm:py-16 md:grid-cols-[0.8fr_1.2fr] md:gap-12 lg:px-8">
            <div>
              <p className="text-sm font-semibold text-[#2563EB]">Privacy, by design</p>
              <h2 className="mt-3 text-2xl font-bold tracking-[-0.035em] text-[#0A192F] sm:text-3xl">
                Accountability with discretion.
              </h2>
            </div>
            <p className="max-w-2xl text-sm leading-7 text-[#475569] sm:text-base">
              Verified access keeps each case connected to its owner. Sensitive
              identities stay shielded from staff and HOD views, while an
              auditable timeline gives institutional leadership the context to
              review and resolve each case responsibly.
            </p>
          </div>
        </section>

        <section id="faq" className="border-t border-[#E2E8F0]">
          <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
            <div className="max-w-2xl">
              <p className="text-sm font-semibold text-[#2563EB]">
                Frequently asked
              </p>
              <h2 className="mt-3 text-3xl font-bold tracking-[-0.04em] text-[#0A192F] sm:text-4xl">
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
                        className={
                          'h-4 w-4 shrink-0 text-[#475569] transition-transform ' +
                          (isOpen ? 'rotate-180' : '')
                        }
                      />
                    </button>
                    <div
                      id={answerId}
                      hidden={!isOpen}
                      className="max-w-3xl pb-5 pr-8 text-sm leading-6 text-[#475569]"
                    >
                      {item.answer}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-[#E2E8F0] bg-[#FFFFFF]">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-7 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
          <Link
            to="/"
            aria-label="Campus Care home"
            className="inline-flex w-fit rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2563EB]"
          >
            <BrandLogo className="h-11 w-auto" />
          </Link>

          <nav
            aria-label="Footer navigation"
            className="flex flex-wrap items-center gap-x-6 gap-y-3 text-sm"
          >
            <a href="#policy" className={NAV_LINK_CLASS}>
              Privacy Policy
            </a>
            <a href="#faq" className={NAV_LINK_CLASS}>
              FAQ
            </a>
            <Link to="/login" className={NAV_LINK_CLASS}>
              Sign In
            </Link>
            <Link to="/register" className={NAV_LINK_CLASS}>
              Student Register
            </Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}
