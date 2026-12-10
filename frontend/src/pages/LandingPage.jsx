import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BadgeCheck,
  Check,
  Clock3,
  History,
  LockKeyhole,
} from 'lucide-react';
import BrandLogo from '../components/BrandLogo';
import { useAuth } from '../context/AuthContext';
import { ROLE_LABELS, getDashboardPath } from '../constants/campus';

const TRACKER_STEPS = [
  { label: 'Submitted', state: 'complete' },
  { label: 'Assigned to HOD', state: 'complete' },
  { label: 'Action Taken', state: 'current' },
  { label: 'Verified Closure', state: 'upcoming' },
];

const HIGHLIGHTS = [
  {
    icon: BadgeCheck,
    title: 'Verified Campus Access',
    detail: 'OTP-confirmed accounts.',
  },
  {
    icon: Clock3,
    title: 'SLA Deadlines Visible',
    detail: 'Know what is due next.',
  },
  {
    icon: History,
    title: 'Complete Case History',
    detail: 'Every update stays recorded.',
  },
];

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
  const portalPath = isAuthenticated ? dashboardPath : '/login';
  const portalLabel =
    isAuthenticated && user?.role
      ? 'Open ' + ROLE_LABELS[user.role] + ' Portal'
      : 'Open Portal';

  return (
    <div className="min-h-screen overflow-x-clip bg-[#FFFFFF] text-[#0A192F]">
      <header className="sticky top-0 z-30 border-b border-[#E2E8F0] bg-white/95 backdrop-blur">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between gap-4">
            <Link
              to="/"
              aria-label="Campus Care home"
              className="inline-flex shrink-0 items-center rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2563EB]"
            >
              <BrandLogo className="h-11 w-auto" />
            </Link>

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
              Every report has a clear path to resolution.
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

          </div>

          <div className="lg:col-span-6">
            <ProductPreview />
          </div>
        </section>

        <section aria-label="Campus Care highlights" className="border-y border-[#E2E8F0] bg-[#F8FAFC]">
          <ul className="mx-auto grid max-w-6xl grid-cols-1 divide-y divide-[#E2E8F0] px-4 min-[380px]:grid-cols-3 min-[380px]:divide-x min-[380px]:divide-y-0 sm:px-6 lg:px-8">
            {HIGHLIGHTS.map(({ icon: Icon, title, detail }) => (
              <li key={title} className="flex min-w-0 items-center gap-3 px-2 py-3.5 text-left min-[380px]:flex-col min-[380px]:gap-2 min-[380px]:px-1 min-[380px]:py-3 min-[380px]:text-center sm:flex-row sm:gap-3 sm:px-4 sm:py-5 sm:text-left">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-blue-100 bg-[#EFF6FF] text-[#2563EB] min-[380px]:h-8 min-[380px]:w-8 sm:h-9 sm:w-9">
                  <Icon aria-hidden="true" className="h-4 w-4" strokeWidth={1.8} />
                </span>
                <span className="min-w-0">
                  <span className="block text-xs font-semibold leading-tight text-[#0A192F] min-[380px]:text-[10px] sm:text-xs">
                    {title}
                  </span>
                  <span className="mt-1 block text-[11px] leading-tight text-[#64748B] min-[380px]:text-[9px] sm:mt-0.5 sm:text-[11px]">
                    {detail}
                  </span>
                </span>
              </li>
            ))}
          </ul>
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
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-5 sm:px-6 lg:px-8">
          <Link
            to="/"
            aria-label="Campus Care home"
            className="inline-flex w-fit shrink-0 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2563EB]"
          >
            <BrandLogo className="h-9 w-auto" />
          </Link>
          <p className="text-right text-xs text-[#64748B]">&copy; {new Date().getFullYear()} Campus Care</p>
        </div>
      </footer>
    </div>
  );
}
