import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUp,
  Building2,
  Check,
  FileCheck2,
  GraduationCap,
  History,
  Landmark,
  Languages,
  Menu,
  MessageSquare,
  Minus,
  Paperclip,
  Plus,
  Send,
  Server,
  ShieldCheck,
  UserCheck,
  Users,
  Wrench,
  X,
} from 'lucide-react';
import BrandLogo from '../components/BrandLogo';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { getDashboardPath } from '../constants/campus';

const PRIMARY_NAV = [
  { href: '#portals', label: 'Portals' },
  { href: '#how-it-works', label: 'How It Works' },
  { href: '#workflows', label: 'Workflows' },
  { href: '#access-matrix', label: 'Access Matrix' },
  { href: '#faq', label: 'FAQ' },
];

const QUICK_JUMP_PILLS = [
  { href: '#portals', label: 'Portals' },
  { href: '#how-it-works', label: 'How It Works' },
  { href: '#workflows', label: 'Workflows' },
  { href: '#capabilities', label: 'Capabilities' },
  { href: '#access-matrix', label: 'Access Matrix' },
  { href: '#faq', label: 'FAQ' },
];

const HERO_ARCHITECTURAL_METRICS = [
  { key: '5 Portals', sub: 'Student to Director' },
  { key: '3-Step Flow', sub: 'Submit · Route · Verify' },
  { key: 'EN · हिं', sub: 'Full Bilingual UI', literal: true },
];

const WORKBENCH_SCENARIOS = [
  {
    key: 'lab',
    tabLabel: 'Lab Equipment',
    id: 'CC-2026-108',
    status: 'In Progress',
    tone: 'blue',
    authority: 'HOD – Computer Science',
    title: 'Lab equipment power fault',
    category: 'Academic & Lab Infrastructure',
    currentStep: 2,
    updatedAt: '10 Dec 2026 · 11:40 AM',
    remark: 'The lab has been inspected. Replacement parts are being arranged.',
  },
  {
    key: 'hostel',
    tabLabel: 'Hostel Wi-Fi',
    id: 'CC-2026-114',
    status: 'Assigned to Warden',
    tone: 'amber',
    authority: 'Chief Hostel Warden',
    title: 'Block B wireless router outage',
    category: 'Hostel & Mess Maintenance',
    currentStep: 2,
    updatedAt: '11 Dec 2026 · 04:15 PM',
    remark: 'Network engineering scheduled floor access point replacement today.',
  },
  {
    key: 'exam',
    tabLabel: 'Exam Records',
    id: 'CC-2026-121',
    status: 'Under Review',
    tone: 'indigo',
    authority: 'Exam Controller',
    title: 'Semester grade card discrepancy',
    category: 'Examination & Academic Records',
    currentStep: 1,
    updatedAt: '12 Dec 2026 · 09:30 AM',
    remark: 'Examination cell verified internal marks sheet for correction.',
  },
];

const TIMELINE_STEPS = ['Submitted', 'Reviewed', 'Assigned', 'Resolved'];

const PORTAL_CARDS = [
  {
    id: 'student-staff',
    icon: GraduationCap,
    tag: 'STUDENT & STAFF',
    title: 'Student & Staff Desk',
    description:
      'Raise categorized grievances with attachments and live status alerts.',
    chips: ['15 Categories', 'Evidence PDF/IMG', '14-Day Appeal'],
  },
  {
    id: 'hod-dept',
    icon: UserCheck,
    tag: 'HOD & WARDEN',
    title: 'HOD & Department Routing',
    description:
      'Automatic departmental triage, remark logging, and escalation control.',
    chips: ['Department Queue', 'Staff Assign', 'SLA Timers'],
  },
  {
    id: 'admin-director',
    icon: Landmark,
    tag: 'ADMIN & DIRECTOR',
    title: 'Admin & Director Oversight',
    description:
      'Campus-wide SLA monitoring, resolution audit logs, and institutional visibility.',
    chips: ['Campus Analytics', 'CSV Exports', 'Final Closure'],
  },
];

const PROCESS_STEPS = [
  {
    badge: 'STEP 01',
    icon: Send,
    title: 'Submit Your Concern',
    description:
      'Sign in, pick a campus category, attach supporting files, and optionally mask your identity as sensitive.',
  },
  {
    badge: 'STEP 02',
    icon: Users,
    title: 'Direct Authority Routing',
    description:
      'Each ticket is assigned to the responsible department head, hostel warden, or central committee with clear SLA windows.',
  },
  {
    badge: 'STEP 03',
    icon: FileCheck2,
    title: 'Track & Verify Closure',
    description:
      'Follow every chronological remark on the live timeline, verify the resolution note, or file a formal appeal within 14 days.',
  },
];

const WORKFLOW_SHOWCASE = [
  {
    code: 'CC-LAB · Dept HOD',
    icon: Wrench,
    title: 'Academic & Lab Infrastructure',
    description:
      'Track workstation faults, projector downtime, and laboratory equipment maintenance from inspection to repair.',
    sampleId: 'CC-2026-108',
    sampleState: 'In Progress',
  },
  {
    code: 'CC-HST · Warden Desk',
    icon: Building2,
    title: 'Hostel & Mess Maintenance',
    description:
      'Report water supply, room electrical repairs, hygiene, and dining quality concerns directly to hostel wardens.',
    sampleId: 'CC-2026-114',
    sampleState: 'Assigned to Warden',
  },
  {
    code: 'CC-EXM · Registrar Cell',
    icon: FileCheck2,
    title: 'Examination & Academic Records',
    description:
      'Resolve marksheet discrepancies, revaluation updates, and attendance record corrections under registrar oversight.',
    sampleId: 'CC-2026-121',
    sampleState: 'Under Review',
  },
  {
    code: 'CC-UTL · IT & Estate',
    icon: Server,
    title: 'Campus Network & Safety Utilities',
    description:
      'Coordinate Wi-Fi access outages, classroom power backup, CCTV safety coverage, and urgent facility escalations.',
    sampleId: 'CC-2026-129',
    sampleState: 'SLA On Track',
  },
];

const CAPABILITY_STRIP = [
  {
    icon: Users,
    title: 'Role-Based Portals',
    description:
      'Dedicated workspaces scoped cleanly for Student, Staff, HOD, Admin, and Director responsibilities.',
  },
  {
    icon: History,
    title: 'Real-Time Timeline',
    description:
      'Every assignment, priority shift, official remark, and closure timestamp stays on one immutable audit log.',
  },
  {
    icon: ShieldCheck,
    title: 'Privacy-First Identity',
    description:
      'Sensitive grievances mask student names and emails at staff and department levels while preserving admin oversight.',
  },
  {
    icon: Languages,
    title: 'Bilingual EN / हिं Support',
    description:
      'Switch cleanly between English and everyday Hindi across landing workflows, forms, status labels, and dashboards.',
  },
];

const ACCESS_MATRIX_ROWS = [
  {
    capability: 'Case conversation & evidence attachments',
    studentStaff: true,
    hodWarden: true,
    adminDirector: true,
  },
  {
    capability: 'Assign staff & manage department queues',
    studentStaff: false,
    hodWarden: true,
    adminDirector: true,
  },
  {
    capability: 'SLA escalation & appeal resolution control',
    studentStaff: false,
    hodWarden: true,
    adminDirector: true,
  },
  {
    capability: 'Campus-wide CSV exports & analytics',
    studentStaff: false,
    hodWarden: true,
    adminDirector: true,
  },
  {
    capability: 'View full identity on sensitive cases',
    studentStaff: false,
    hodWarden: false,
    adminDirector: true,
  },
  {
    capability: 'Cross-department governance & closure',
    studentStaff: false,
    hodWarden: false,
    adminDirector: true,
  },
];

const FAQ_ITEMS = [
  {
    question: 'Who can submit a complaint and how is identity protected?',
    answer:
      'Verified students can submit grievances after signing in via Google or OTP-verified registration. Marking a complaint as sensitive masks student identity details from Staff and HOD views while keeping Admin and Director oversight intact.',
  },
  {
    question: 'How fast are grievances routed to the right authority?',
    answer:
      'Every complaint carries a selected category, department, and priority-based SLA deadline (24 hours for Urgent, 48 hours for High, 5 days for Normal, and 7 days for Low), making overdue queues immediately visible to department heads.',
  },
  {
    question: 'Can escalated or resolved issues be appealed?',
    answer:
      'Yes. Unresolved SLA breaches can be escalated to Admin and Director views, and students can open any resolved case within the 14-day window to file a formal appeal with their reason.',
  },
  {
    question: 'Does Campus Care support bilingual EN / हिं switching everywhere?',
    answer:
      'Yes. The EN | हिं switcher translates public guides, login/registration screens, status badges, and role dashboards without losing active filters or page context.',
  },
];

function smoothScrollTo(href) {
  const id = href.replace(/^#/, '');
  const target = document.getElementById(id);
  if (!target) return;
  const reducedMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
  ).matches;
  target.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
}

function WorkbenchStatusPill({ label, tone }) {
  const { t } = useLanguage();
  const styles = {
    blue: 'border-[#2563EB]/30 bg-[#2563EB] text-white shadow-[0_0_18px_rgba(37,99,235,0.28)]',
    amber:
      'border-amber-300 bg-amber-50 text-amber-800 shadow-[0_0_16px_rgba(245,158,11,0.18)]',
    indigo:
      'border-indigo-200 bg-indigo-50 text-indigo-700 shadow-[0_0_16px_rgba(79,70,229,0.16)]',
  };

  return (
    <span
      className={`font-mono tabular-nums inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${
        styles[tone] || styles.blue
      }`}
    >
      <span
        aria-hidden="true"
        className="h-1.5 w-1.5 rounded-full bg-current"
      />
      {t(label)}
    </span>
  );
}

function PortalHeaderIllustration({ id }) {
  const { t } = useLanguage();

  if (id === 'student-staff') {
    return (
      <div className="border-b border-slate-300/85 bg-gradient-to-br from-[#EFF6FF]/90 to-[#F8FAFC] p-4">
        <div className="rounded-xl border border-slate-300/90 bg-white p-3 shadow-2xs">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-xs font-semibold text-slate-600">
              CC-2026-108
            </span>
            <span className="font-mono rounded-full bg-[#EFF6FF] px-2 py-0.5 text-xs font-semibold text-[#2563EB]">
              {t('Verified Student')}
            </span>
          </div>
          <div className="mt-2.5 flex items-center gap-2 text-sm font-medium text-slate-600">
            <Paperclip aria-hidden="true" className="h-3.5 w-3.5 text-[#2563EB]" />
            <span>{t('Evidence PDF attached')}</span>
          </div>
        </div>
      </div>
    );
  }

  if (id === 'hod-dept') {
    return (
      <div className="border-b border-slate-300/85 bg-gradient-to-br from-[#EFF6FF]/90 to-[#F8FAFC] p-4">
        <div className="rounded-xl border border-slate-300/90 bg-white p-3 shadow-2xs">
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="font-mono font-semibold text-[#0A192F]">
              {t('Dept HOD')}
            </span>
            <ArrowRight aria-hidden="true" className="h-3.5 w-3.5 text-[#2563EB]" />
            <span className="font-mono rounded bg-slate-100 px-2 py-0.5 font-semibold text-slate-700">
              {t('Staff Queue')}
            </span>
          </div>
          <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-slate-100">
            <div className="h-full w-3/4 rounded-full bg-[#2563EB]" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="border-b border-slate-200/80 bg-gradient-to-br from-[#EFF6FF]/90 to-[#F8FAFC] p-4">
      <div className="rounded-xl border border-slate-200/90 bg-white p-3 shadow-2xs">
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono text-xs font-semibold text-[#0A192F]">
            {t('SLA Compliance')}
          </span>
          <span className="font-mono rounded bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-700">
            {t('Audit Active')}
          </span>
        </div>
        <div className="mt-2.5 grid grid-cols-3 gap-1.5">
          <span className="h-2 rounded-full bg-[#2563EB]" />
          <span className="h-2 rounded-full bg-[#3B82F6]/60" />
          <span className="h-2 rounded-full bg-slate-200" />
        </div>
      </div>
    </div>
  );
}

export default function LandingPage() {
  const { user, isAuthenticated } = useAuth();
  const { t, lang, setLang } = useLanguage();
  const [activeScenarioIdx, setActiveScenarioIdx] = useState(0);
  const [openFaq, setOpenFaq] = useState(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const dashboardPath = getDashboardPath(user?.role);
  const portalPath = isAuthenticated ? dashboardPath : '/login';
  const primaryCtaPath = isAuthenticated ? dashboardPath : '/register';
  const activeCase = WORKBENCH_SCENARIOS[activeScenarioIdx];

  const handleAnchorClick = (event, href) => {
    event.preventDefault();
    setMobileMenuOpen(false);
    smoothScrollTo(href);
  };

  const handleBackToTop = () => {
    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
  };

  return (
    <div className="landing-workbench-shell min-h-screen overflow-x-clip bg-transparent text-[#0A192F]">
      {/* Sticky Single-Row Glass Navigation */}
      <header className="sticky top-0 z-40 w-full border-b-[1.5px] border-slate-300/90 bg-white/92 shadow-[0_4px_20px_-8px_rgba(15,23,42,0.08)] backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-3 sm:gap-3 sm:px-6 lg:px-8">
          <Link
            to="/"
            aria-label={t('Campus Care home')}
            className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2563EB] sm:gap-2.5"
          >
            <BrandLogo className="h-7 w-auto sm:h-8" />
            <span className="font-heading hidden text-base font-bold tracking-tight whitespace-nowrap text-[#0A192F] min-[370px]:inline sm:text-lg">
              Campus Care
            </span>
          </Link>

          <nav
            aria-label={t('Main navigation')}
            className="hidden items-center lg:flex lg:gap-5 xl:gap-7"
          >
            {PRIMARY_NAV.map(({ href, label }) => (
              <a
                key={href}
                href={href}
                onClick={(e) => handleAnchorClick(e, href)}
                className="font-sans shrink-0 whitespace-nowrap text-sm font-semibold text-slate-700 transition-colors hover:text-[#2563EB] focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2563EB]"
              >
                {t(label)}
              </a>
            ))}
          </nav>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2.5">
            <div
              role="group"
              aria-label={t('Language')}
              className="inline-flex shrink-0 items-center gap-0.5 rounded-full border-[1.5px] border-slate-300/90 bg-white/95 px-1.5 py-0.5 text-xs font-semibold backdrop-blur-sm transition-colors hover:border-[#2563EB]/60 sm:gap-1 sm:px-2 sm:py-1"
            >
              <button
                type="button"
                aria-pressed={lang === 'en'}
                onClick={() => setLang('en')}
                className={`whitespace-nowrap rounded-full px-1.5 py-0.5 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] sm:px-2 ${
                  lang === 'en'
                    ? 'bg-[#EFF6FF] text-[#2563EB]'
                    : 'text-[#64748B] hover:text-[#0A192F]'
                }`}
              >
                EN
              </button>
              <span aria-hidden="true" className="text-slate-300">
                |
              </span>
              <button
                type="button"
                aria-pressed={lang === 'hi'}
                onClick={() => setLang('hi')}
                className={`whitespace-nowrap rounded-full px-1.5 py-0.5 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] sm:px-2 ${
                  lang === 'hi'
                    ? 'bg-[#EFF6FF] text-[#2563EB]'
                    : 'text-[#64748B] hover:text-[#0A192F]'
                }`}
              >
                &#2361;&#2367;&#2306;
              </button>
            </div>

            {!isAuthenticated ? (
              <Link
                to="/login"
                className="font-sans hidden shrink-0 whitespace-nowrap rounded-xl px-2.5 py-2 text-sm font-semibold text-slate-800 transition-colors hover:text-[#2563EB] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] sm:inline-flex lg:px-3"
              >
                {t('Sign In')}
              </Link>
            ) : null}

            <Link
              to={primaryCtaPath}
              className="font-sans inline-flex min-h-9 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl bg-[#0A192F] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#1E293B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] sm:min-h-10 sm:px-4 sm:py-2 sm:text-sm"
            >
              <span>{t('Open Portal')}</span>
              <ArrowRight aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
            </Link>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((open) => !open)}
              aria-label={mobileMenuOpen ? t('Close menu') : t('Open menu')}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-nav-menu"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border-[1.5px] border-slate-300/90 bg-white text-slate-600 transition-colors hover:border-[#2563EB]/75 hover:bg-slate-50 hover:text-[#0A192F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] lg:hidden"
            >
              {mobileMenuOpen ? (
                <X aria-hidden="true" className="h-4 w-4" />
              ) : (
                <Menu aria-hidden="true" className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Drawer Menu */}
        {mobileMenuOpen ? (
          <nav
            id="mobile-nav-menu"
            aria-label={t('Mobile navigation')}
            className="border-t border-slate-200/90 border-b-[1.5px] border-b-slate-300/90 bg-white/98 px-4 py-3 shadow-lg backdrop-blur-md lg:hidden"
          >
            <div className="mx-auto grid max-w-7xl grid-cols-1 gap-1 sm:grid-cols-2">
              {QUICK_JUMP_PILLS.map(({ href, label }) => (
                <a
                  key={href}
                  href={href}
                  onClick={(e) => handleAnchorClick(e, href)}
                  className="rounded-lg px-3 py-2 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 hover:text-[#2563EB]"
                >
                  {t(label)}
                </a>
              ))}
              {!isAuthenticated ? (
                <div className="mt-2 flex flex-wrap items-center gap-2 border-t border-slate-200/80 pt-3 sm:col-span-2">
                  <Link
                    to="/login"
                    onClick={() => setMobileMenuOpen(false)}
                    className="whitespace-nowrap rounded-xl border-[1.5px] border-slate-300/90 bg-white px-4 py-2 text-sm font-semibold text-slate-800 transition-colors hover:border-[#2563EB]/75 hover:text-[#2563EB]"
                  >
                    {t('Sign In')}
                  </Link>
                  <Link
                    to="/register"
                    onClick={() => setMobileMenuOpen(false)}
                    className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl bg-[#0A192F] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#1E293B]"
                  >
                    {t('Raise a Concern')}
                    <ArrowRight aria-hidden="true" className="h-4 w-4" />
                  </Link>
                </div>
              ) : null}
            </div>
          </nav>
        ) : null}
      </header>

      {/* Natural-Flow Secondary Quick-Jump Bar */}
      <div className="relative z-30 hidden border-b border-slate-300/80 bg-slate-50/85 backdrop-blur-sm md:block">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-2 sm:px-6 lg:px-8">
          <span className="font-mono text-xs font-semibold uppercase tracking-wider text-slate-500">
            {t('Quick Jump')}
          </span>
          <nav
            aria-label={t('Quick section jump')}
            className="flex flex-wrap items-center gap-1.5"
          >
            {QUICK_JUMP_PILLS.map(({ href, label }) => (
              <a
                key={href}
                href={href}
                onClick={(e) => handleAnchorClick(e, href)}
                className="font-sans whitespace-nowrap rounded-full border-[1.5px] border-slate-300/90 bg-white/95 px-3 py-1 text-xs font-medium text-slate-600 transition-colors hover:border-[#2563EB]/75 hover:text-[#2563EB] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
              >
                {t(label)}
              </a>
            ))}
          </nav>
        </div>
      </div>

      <main>
        {/* Hero + Interactive Workbench */}
        <section
          id="hero"
          className="relative isolate scroll-mt-24 overflow-hidden bg-transparent px-4 py-10 sm:px-6 sm:py-12 lg:px-8 lg:py-14"
        >
          <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-10">
            {/* Left Column */}
            <div className="min-w-0 lg:col-span-6">
              <p className="font-mono inline-flex max-w-full items-center gap-1.5 rounded-full border-[1.5px] border-[#2563EB]/30 bg-[#EFF6FF]/95 px-3.5 py-1.5 text-xs font-semibold tracking-wider text-[#2563EB] backdrop-blur-sm">
                <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[#2563EB]" />
                <span>{t('VERIFIED CAMPUS GRIEVANCE SYSTEM')}</span>
              </p>

              <h1 className="font-heading mt-5 text-3xl leading-[1.1] font-bold tracking-tight text-[#0A192F] sm:text-4xl lg:text-[2.75rem]">
                {t('Campus grievances,')}{' '}
                <span className="text-[#2563EB]">
                  {t('resolved transparently.')}
                </span>
              </h1>

              <p className="font-sans mt-4 max-w-xl text-sm leading-relaxed font-medium text-slate-600 sm:text-base">
                {t(
                  'Submit academic, hostel, or facility concerns, track real-time authority updates, and verify closure — all in one secure workspace.'
                )}
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <Link
                  to={primaryCtaPath}
                  className="font-sans inline-flex items-center justify-center gap-2 rounded-xl bg-[#0A192F] px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-[#1E293B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
                >
                  <span>{t('Raise a Concern')}</span>
                  <ArrowRight aria-hidden="true" className="h-4 w-4" />
                </Link>

                <a
                  href="#workflows"
                  onClick={(e) => handleAnchorClick(e, '#workflows')}
                  className="font-sans inline-flex items-center justify-center gap-2 rounded-xl border-[1.5px] border-slate-300/90 bg-white/95 px-6 py-3.5 text-sm font-semibold text-[#0A192F] backdrop-blur-sm transition-colors hover:border-[#2563EB]/75 hover:text-[#2563EB] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
                >
                  <span>{t('Explore Workflows')}</span>
                  <ArrowRight aria-hidden="true" className="h-4 w-4" />
                </a>
              </div>

              {/* 3-Column Architectural Strip */}
              <dl className="mt-6 grid grid-cols-1 gap-2.5 border-t border-slate-200/80 pt-5 sm:grid-cols-3 sm:gap-3">
                {HERO_ARCHITECTURAL_METRICS.map((item) => (
                  <div
                    key={item.key}
                    className="min-w-0 rounded-xl border-[1.5px] border-slate-300/90 bg-white/90 px-3.5 py-2.5 backdrop-blur-sm transition-colors hover:border-[#2563EB]/70"
                  >
                    <dt className="font-heading text-sm font-bold text-[#0A192F] sm:text-base">
                      {item.literal ? item.key : t(item.key)}
                    </dt>
                    <dd className="font-sans mt-0.5 text-xs font-medium text-slate-500">
                      {t(item.sub)}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            {/* Right Column: Interactive Grievance Workbench Card */}
            <div className="min-w-0 lg:col-span-6">
              <div className="relative isolate mx-auto w-full max-w-2xl">
                <div
                  aria-hidden="true"
                  className="animate-hero-glow pointer-events-none absolute top-1/2 left-1/2 -z-10 h-5/6 w-5/6 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(ellipse,rgba(37,99,235,0.14)_0%,rgba(59,130,246,0.06)_50%,transparent_75%)] blur-2xl"
                />

                <div className="rounded-2xl border-[1.5px] border-slate-300/95 bg-white/95 p-5 shadow-[0_18px_45px_-15px_rgba(15,23,42,0.10)] backdrop-blur-md transition-colors hover:border-[#2563EB]/60 sm:p-6">
                  {/* Interactive Scenario Selector Pills */}
                  <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-slate-300/80 pb-4">
                    <span className="font-mono text-xs font-semibold uppercase tracking-wider text-slate-500">
                      {t('Interactive Workbench')}
                    </span>
                    <div
                      role="tablist"
                      aria-label={t('Select sample scenario')}
                      className="flex flex-wrap items-center gap-1.5"
                    >
                      {WORKBENCH_SCENARIOS.map((scenario, idx) => {
                        const selected = idx === activeScenarioIdx;
                        return (
                          <button
                            key={scenario.key}
                            type="button"
                            role="tab"
                            aria-selected={selected}
                            onClick={() => setActiveScenarioIdx(idx)}
                            className={`font-sans rounded-full border-[1.5px] px-3 py-1 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] ${
                              selected
                                ? 'border-[#2563EB] bg-[#2563EB] text-white'
                                : 'border-slate-300/90 bg-slate-50 text-slate-600 hover:border-[#2563EB]/70 hover:text-[#0A192F]'
                            }`}
                          >
                            {t(scenario.tabLabel)}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Active Case Panel */}
                  <div
                    role="tabpanel"
                    aria-live="polite"
                    className="mt-4 space-y-4"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2.5">
                      <div className="min-w-0">
                        <p className="font-mono tabular-nums text-xs font-semibold text-slate-500">
                          {t('Complaint ID')}: {activeCase.id}
                        </p>
                        <h2 className="font-heading mt-1 text-lg font-bold tracking-tight text-[#0A192F] sm:text-xl">
                          {t(activeCase.title)}
                        </h2>
                      </div>
                      <WorkbenchStatusPill
                        label={activeCase.status}
                        tone={activeCase.tone}
                      />
                    </div>

                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                      <div className="rounded-xl border border-slate-300/85 bg-[#F8FAFC]/95 px-3.5 py-2.5">
                        <p className="font-mono text-xs font-semibold uppercase tracking-wider text-slate-500">
                          {t('Category')}
                        </p>
                        <p className="font-sans mt-0.5 text-sm font-semibold text-[#0A192F]">
                          {t(activeCase.category)}
                        </p>
                      </div>
                      <div className="rounded-xl border border-slate-300/85 bg-[#F8FAFC]/95 px-3.5 py-2.5">
                        <p className="font-mono text-xs font-semibold uppercase tracking-wider text-slate-500">
                          {t('Assigned Authority')}
                        </p>
                        <p className="font-sans mt-0.5 text-sm font-semibold text-[#0A192F]">
                          {t(activeCase.authority)}
                        </p>
                      </div>
                    </div>

                    {/* 4-Node Cobalt Timeline */}
                    <div className="rounded-xl border border-slate-300/85 bg-[#F8FAFC]/95 p-3.5">
                      <p className="font-mono flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-600">
                        <History aria-hidden="true" className="h-3.5 w-3.5 text-[#2563EB]" />
                        {t('Resolution Progress')}
                      </p>
                      <div className="relative mt-3.5">
                        <span
                          aria-hidden="true"
                          className="absolute inset-x-[12.5%] top-3 h-0.5 bg-slate-200"
                        >
                          <span
                            className="block h-0.5 bg-[#2563EB] transition-all duration-200"
                            style={{
                              width:
                                activeCase.currentStep === 1 ? '34%' : '67%',
                            }}
                          />
                        </span>
                        <ol className="relative grid grid-cols-4 gap-1">
                          {TIMELINE_STEPS.map((step, index) => {
                            const done = index < activeCase.currentStep;
                            const active = index === activeCase.currentStep;
                            return (
                              <li
                                key={step}
                                className="flex min-w-0 flex-col items-center gap-1.5 text-center"
                              >
                                {done ? (
                                  <span className="relative z-10 flex h-6 w-6 items-center justify-center rounded-full bg-[#2563EB] text-white">
                                    <Check aria-hidden="true" className="h-3.5 w-3.5" />
                                  </span>
                                ) : active ? (
                                  <span className="relative z-10 flex h-6 w-6 items-center justify-center rounded-full border-2 border-[#2563EB] bg-white">
                                    <span className="h-2.5 w-2.5 rounded-full bg-[#2563EB]" />
                                  </span>
                                ) : (
                                  <span className="relative z-10 flex h-6 w-6 items-center justify-center rounded-full border border-slate-200 bg-white">
                                    <span className="h-1.5 w-1.5 rounded-full bg-slate-300" />
                                  </span>
                                )}
                                <span
                                  className={`font-sans text-xs leading-tight ${
                                    active
                                      ? 'font-bold text-[#0A192F]'
                                      : done
                                        ? 'font-semibold text-slate-700'
                                        : 'font-medium text-slate-500'
                                  }`}
                                >
                                  {t(step)}
                                </span>
                              </li>
                            );
                          })}
                        </ol>
                      </div>
                    </div>

                    {/* Official Remark Box */}
                    <div className="rounded-xl border border-slate-300/85 bg-[#F8FAFC]/95 px-3.5 py-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-mono flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#0A192F]">
                          <MessageSquare aria-hidden="true" className="h-3.5 w-3.5 text-[#2563EB]" />
                          {t('Official Remark')}
                        </span>
                        <time className="font-mono tabular-nums text-xs font-medium text-slate-600">
                          {t(activeCase.updatedAt)}
                        </time>
                      </div>
                      <p className="font-sans mt-1.5 text-sm leading-relaxed text-slate-700">
                        {t(activeCase.remark)}
                      </p>
                    </div>

                    <div className="flex items-center justify-end border-t border-slate-300/80 pt-3">
                      <Link
                        to={portalPath}
                        className="font-sans inline-flex items-center gap-1.5 text-sm font-semibold text-[#2563EB] hover:text-[#1D4ED8] focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
                      >
                        <span>{t('View in portal')}</span>
                        <ArrowRight aria-hidden="true" className="h-4 w-4" />
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Section A — Choose Your Portal (3-Card Visual Grid) */}
        <section
          id="portals"
          className="scroll-mt-24 border-t border-slate-200/80 px-4 py-12 sm:px-6 sm:py-14 lg:px-8"
        >
          <div className="mx-auto max-w-7xl">
            <header className="mb-8 max-w-2xl">
              <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
                {t('SECTION 01 · PORTALS')}
              </p>
              <h2 className="font-heading mt-2 text-2xl leading-tight font-bold tracking-tight text-[#0A192F] sm:text-[1.75rem]">
                {t('Choose Your Portal')}
              </h2>
              <p className="font-sans mt-2 text-sm leading-relaxed text-slate-600">
                {t(
                  'One accountable workflow tailored for every campus stakeholder role.'
                )}
              </p>
            </header>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
              {PORTAL_CARDS.map((card) => {
                const Icon = card.icon;
                return (
                  <article
                    key={card.id}
                    className="group flex flex-col overflow-hidden rounded-2xl border-[1.5px] border-slate-300/90 bg-white/95 shadow-[0_4px_18px_-6px_rgba(15,23,42,0.06)] backdrop-blur-md transition-all duration-200 hover:border-[#2563EB]/75 hover:shadow-[0_12px_28px_-10px_rgba(37,99,235,0.14)]"
                  >
                    <PortalHeaderIllustration id={card.id} />

                    <div className="flex flex-1 flex-col p-5 sm:p-6">
                      <div className="flex items-center gap-2">
                        <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-[#EFF6FF] text-[#2563EB]">
                          <Icon aria-hidden="true" className="h-4 w-4" />
                        </span>
                        <span className="font-mono text-xs font-semibold uppercase tracking-wider text-slate-500">
                          {t(card.tag)}
                        </span>
                      </div>

                      <h3 className="font-heading mt-3.5 text-lg font-bold tracking-tight text-[#0A192F] sm:text-xl">
                        {t(card.title)}
                      </h3>
                      <p className="font-sans mt-1.5 flex-1 text-sm leading-relaxed text-slate-600">
                        {t(card.description)}
                      </p>

                      <div className="mt-4 flex flex-wrap gap-1.5">
                        {card.chips.map((chip) => (
                          <span
                            key={chip}
                            className="font-mono rounded-md border border-slate-300/85 bg-slate-50 px-2.5 py-0.5 text-xs font-semibold text-slate-600"
                          >
                            {t(chip)}
                          </span>
                        ))}
                      </div>

                      <Link
                        to={portalPath}
                        className="font-sans mt-5 inline-flex w-fit items-center gap-1.5 text-sm font-semibold text-[#2563EB] transition-colors group-hover:text-[#1D4ED8]"
                      >
                        <span>{t('Open workspace')}</span>
                        <ArrowRight aria-hidden="true" className="h-4 w-4" />
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* Section B — How Campus Care Works in 3 Steps */}
        <section
          id="how-it-works"
          className="scroll-mt-24 border-y border-slate-200/80 bg-white/70 px-4 py-12 backdrop-blur-[2px] sm:px-6 sm:py-14 lg:px-8"
        >
          <div className="mx-auto max-w-7xl">
            <header className="mb-8 max-w-2xl">
              <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
                {t('SECTION 02 · WORKFLOW OVERVIEW')}
              </p>
              <h2 className="font-heading mt-2 text-2xl leading-tight font-bold tracking-tight text-[#0A192F] sm:text-[1.75rem]">
                {t('How Campus Care Works in 3 Steps')}
              </h2>
              <p className="font-sans mt-2 text-sm leading-relaxed text-slate-600">
                {t(
                  'From initial submission to verified closure on record.'
                )}
              </p>
            </header>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
              {PROCESS_STEPS.map((step) => {
                const Icon = step.icon;
                return (
                  <article
                    key={step.badge}
                    className="rounded-2xl border-[1.5px] border-slate-300/90 bg-white/95 p-5 shadow-[0_4px_18px_-6px_rgba(15,23,42,0.06)] backdrop-blur-md transition-all duration-200 hover:border-[#2563EB]/75 hover:shadow-[0_12px_28px_-10px_rgba(37,99,235,0.14)] sm:p-6"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono rounded-full border border-[#DBEAFE] bg-[#EFF6FF] px-3 py-1 text-xs font-semibold tracking-wider text-[#2563EB]">
                        {t(step.badge)}
                      </span>
                      <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-300/85 bg-slate-50 text-[#0A192F]">
                        <Icon aria-hidden="true" className="h-4 w-4" />
                      </span>
                    </div>
                    <h3 className="font-heading mt-4 text-lg font-bold tracking-tight text-[#0A192F] sm:text-xl">
                      {t(step.title)}
                    </h3>
                    <p className="font-sans mt-2 text-sm leading-relaxed text-slate-600">
                      {t(step.description)}
                    </p>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* Section C — Featured Campus Workflows (2x2 Studio Preview Grid) */}
        <section
          id="workflows"
          className="scroll-mt-24 px-4 py-12 sm:px-6 sm:py-14 lg:px-8"
        >
          <div className="mx-auto max-w-7xl">
            <header className="mb-8 max-w-2xl">
              <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
                {t('SECTION 03 · FEATURED WORKFLOWS')}
              </p>
              <h2 className="font-heading mt-2 text-2xl leading-tight font-bold tracking-tight text-[#0A192F] sm:text-[1.75rem]">
                {t('Featured Campus Workflows')}
              </h2>
              <p className="font-sans mt-2 text-sm leading-relaxed text-slate-600">
                {t(
                  'Pre-configured routing pipelines mapped to real university departments.'
                )}
              </p>
            </header>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              {WORKFLOW_SHOWCASE.map((wf) => {
                const Icon = wf.icon;
                return (
                  <article
                    key={wf.code}
                    className="overflow-hidden rounded-2xl border-[1.5px] border-slate-300/90 bg-white/95 shadow-[0_4px_18px_-6px_rgba(15,23,42,0.06)] backdrop-blur-md transition-all duration-200 hover:border-[#2563EB]/75 hover:shadow-[0_12px_28px_-10px_rgba(37,99,235,0.14)]"
                  >
                    {/* Studio Schema Header */}
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/90 bg-[#F8FAFC] px-5 py-3">
                      <span className="font-mono text-xs font-semibold text-[#2563EB]">
                        {t(wf.code)}
                      </span>
                      <div className="flex items-center gap-2">
                        <span className="font-mono tabular-nums text-xs font-semibold text-slate-600">
                          {wf.sampleId}
                        </span>
                        <span className="font-mono rounded-full border border-blue-200 bg-[#EFF6FF] px-2.5 py-0.5 text-xs font-semibold text-[#1D4ED8]">
                          {t(wf.sampleState)}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-start gap-3 p-5 sm:p-6">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-[#EFF6FF] text-[#2563EB]">
                        <Icon aria-hidden="true" className="h-5 w-5" />
                      </span>
                      <div className="min-w-0">
                        <h3 className="font-heading text-lg font-bold tracking-tight text-[#0A192F] sm:text-xl">
                          {t(wf.title)}
                        </h3>
                        <p className="font-sans mt-1.5 text-sm leading-relaxed text-slate-600">
                          {t(wf.description)}
                        </p>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* Section D — Built for Students & Administration (4-Column Strip) */}
        <section
          id="capabilities"
          className="scroll-mt-24 border-y border-slate-200/80 bg-white/70 px-4 py-12 backdrop-blur-[2px] sm:px-6 sm:py-14 lg:px-8"
        >
          <div className="mx-auto max-w-7xl">
            <header className="mb-8 max-w-2xl">
              <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
                {t('SECTION 04 · PLATFORM CAPABILITIES')}
              </p>
              <h2 className="font-heading mt-2 text-2xl leading-tight font-bold tracking-tight text-[#0A192F] sm:text-[1.75rem]">
                {t('Built for Students & Administration')}
              </h2>
            </header>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {CAPABILITY_STRIP.map((cap) => {
                const Icon = cap.icon;
                return (
                  <article
                    key={cap.title}
                    className="rounded-2xl border-[1.5px] border-slate-300/90 bg-white/95 p-5 shadow-[0_4px_18px_-6px_rgba(15,23,42,0.06)] backdrop-blur-md transition-all duration-200 hover:border-[#2563EB]/75 hover:shadow-[0_12px_28px_-10px_rgba(37,99,235,0.14)]"
                  >
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-[#EFF6FF] text-[#2563EB]">
                      <Icon aria-hidden="true" className="h-5 w-5" />
                    </span>
                    <h3 className="font-heading mt-4 text-lg font-bold tracking-tight text-[#0A192F] sm:text-xl">
                      {t(cap.title)}
                    </h3>
                    <p className="font-sans mt-1.5 text-sm leading-relaxed text-slate-600">
                      {t(cap.description)}
                    </p>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* Section E — Role Permissions & Access Matrix */}
        <section
          id="access-matrix"
          className="scroll-mt-24 px-4 py-12 sm:px-6 sm:py-14 lg:px-8"
        >
          <div className="mx-auto max-w-7xl">
            <header className="mb-8 max-w-2xl">
              <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
                {t('SECTION 05 · GOVERNANCE')}
              </p>
              <h2 className="font-heading mt-2 text-2xl leading-tight font-bold tracking-tight text-[#0A192F] sm:text-[1.75rem]">
                {t('Role Permissions & Access Matrix')}
              </h2>
              <p className="font-sans mt-2 text-sm leading-relaxed text-slate-600">
                {t(
                  'Strict role-based access enforces privacy, triage responsibility, and institutional accountability.'
                )}
              </p>
            </header>

            <div className="overflow-x-auto rounded-2xl border-[1.5px] border-slate-300/95 bg-white/95 shadow-[0_4px_18px_-6px_rgba(15,23,42,0.06)] backdrop-blur-md">
              <table className="w-full min-w-[600px] text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-300/85 bg-[#F8FAFC]">
                    <th className="font-mono px-5 py-3.5 text-xs font-semibold uppercase tracking-wider text-slate-600">
                      {t('Capability')}
                    </th>
                    <th className="font-mono px-5 py-3.5 text-center text-xs font-semibold uppercase tracking-wider text-slate-700">
                      {t('Student / Staff')}
                    </th>
                    <th className="font-mono px-5 py-3.5 text-center text-xs font-semibold uppercase tracking-wider text-slate-700">
                      {t('HOD / Warden')}
                    </th>
                    <th className="font-mono px-5 py-3.5 text-center text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
                      {t('Admin / Director')}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/90">
                  {ACCESS_MATRIX_ROWS.map((row) => (
                    <tr
                      key={row.capability}
                      className="transition-colors hover:bg-[#F8FAFC]"
                    >
                      <td className="font-sans px-5 py-3.5 font-medium text-[#0A192F]">
                        {t(row.capability)}
                      </td>
                      {[row.studentStaff, row.hodWarden, row.adminDirector].map(
                        (allowed, i) => (
                          <td key={i} className="px-5 py-3.5 text-center">
                            {allowed ? (
                              <span
                                aria-label={t('Included')}
                                className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#EFF6FF] text-xs font-bold text-[#2563EB]"
                              >
                                <Check aria-hidden="true" className="h-3.5 w-3.5" />
                              </span>
                            ) : (
                              <span
                                aria-label={t('Restricted')}
                                className="font-mono text-sm font-medium text-slate-300"
                              >
                                &#8212;
                              </span>
                            )}
                          </td>
                        )
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* Section F — FAQ Accordion */}
        <section
          id="faq"
          className="scroll-mt-24 border-t border-slate-200/80 bg-white/70 px-4 py-12 backdrop-blur-[2px] sm:px-6 sm:py-14 lg:px-8"
        >
          <div className="mx-auto max-w-4xl">
            <header className="mb-8 text-center">
              <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
                {t('SECTION 06 · FAQ')}
              </p>
              <h2 className="font-heading mt-2 text-2xl leading-tight font-bold tracking-tight text-[#0A192F] sm:text-[1.75rem]">
                {t('Frequently Asked Questions')}
              </h2>
            </header>

            <div className="space-y-3">
              {FAQ_ITEMS.map((item, idx) => {
                const expanded = openFaq === idx;
                const answerId = `faq-panel-${idx}`;
                return (
                  <article
                    key={item.question}
                    className="overflow-hidden rounded-2xl border-[1.5px] border-slate-300/90 bg-white/95 shadow-[0_4px_18px_-6px_rgba(15,23,42,0.06)] backdrop-blur-md transition-colors hover:border-[#2563EB]/75"
                  >
                    <h3>
                      <button
                        type="button"
                        aria-expanded={expanded}
                        aria-controls={answerId}
                        onClick={() => setOpenFaq(expanded ? null : idx)}
                        className="font-sans flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-semibold text-[#0A192F] transition-colors hover:text-[#2563EB] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
                      >
                        <span>{t(item.question)}</span>
                        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border border-slate-300/85 bg-slate-50 text-[#2563EB]">
                          {expanded ? (
                            <Minus aria-hidden="true" className="h-3.5 w-3.5" />
                          ) : (
                            <Plus aria-hidden="true" className="h-3.5 w-3.5" />
                          )}
                        </span>
                      </button>
                    </h3>
                    <div id={answerId} hidden={!expanded}>
                      <p className="font-sans border-t border-slate-200/90 px-5 py-3.5 text-sm leading-relaxed text-slate-600">
                        {t(item.answer)}
                      </p>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>
      </main>

      {/* Compact Soft Ice-Blue Footer */}
      <footer className="relative z-10 w-full border-t-[1.5px] border-slate-300/90 bg-gradient-to-br from-[#EEF5FF]/95 via-[#F5F9FF]/95 to-[#E1EDFF]/90 text-[#0A192F] backdrop-blur-md">
        <div className="mx-auto max-w-7xl px-4 pt-8 pb-6 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
            {/* Left Brand Column */}
            <div className="flex flex-col justify-between gap-3 lg:col-span-5">
              <Link
                to="/"
                onClick={handleBackToTop}
                className="inline-flex w-fit items-center gap-2.5 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2563EB]"
              >
                <BrandLogo className="h-8 w-auto" />
                <span className="font-heading text-lg font-bold tracking-tight text-[#0A192F]">
                  Campus Care
                </span>
              </Link>
              <p className="font-sans max-w-sm text-sm font-medium leading-relaxed text-slate-600">
                {t(
                  'Campus grievances, resolved on record with transparent authority routing.'
                )}
              </p>
              <span className="inline-flex w-fit items-center gap-2 rounded-lg border border-slate-300/90 bg-white/90 px-3 py-1.5 text-xs font-semibold text-slate-800">
                <ShieldCheck aria-hidden="true" className="h-3.5 w-3.5 shrink-0 text-[#2563EB]" />
                <span>{t('Official University Grievance Platform')}</span>
              </span>
            </div>

            {/* Right-Side Aligned Link Columns */}
            <div className="grid grid-cols-2 gap-8 sm:grid-cols-2 lg:col-span-7 lg:justify-items-end lg:pl-16">
              <div className="min-w-0">
                <p className="font-mono mb-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  {t('Platform')}
                </p>
                <ul className="space-y-2 text-sm font-semibold text-slate-700">
                  {PRIMARY_NAV.map(({ href, label }) => (
                    <li key={href}>
                      <a
                        href={href}
                        onClick={(e) => handleAnchorClick(e, href)}
                        className="transition-colors hover:text-[#2563EB]"
                      >
                        {t(label)}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="min-w-0">
                <p className="font-mono mb-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  {t('Portals & Access')}
                </p>
                <ul className="space-y-2 text-sm font-semibold text-slate-700">
                  <li>
                    <Link
                      to="/login"
                      className="transition-colors hover:text-[#2563EB]"
                    >
                      {t('Sign In')}
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/register"
                      className="transition-colors hover:text-[#2563EB]"
                    >
                      {t('Student Register')}
                    </Link>
                  </li>
                  <li>
                    <Link
                      to={primaryCtaPath}
                      className="inline-flex items-center gap-1 text-[#2563EB] transition-colors hover:text-[#1D4ED8]"
                    >
                      <span>{t('Open Portal')}</span>
                      <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
                    </Link>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Utility Bar */}
        <div className="border-t border-slate-300/80 bg-white/55">
          <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 py-3.5 text-xs sm:flex-row sm:px-6 lg:px-8">
            <p className="font-mono tabular-nums text-center font-medium text-slate-600 sm:text-left">
              &copy; {new Date().getFullYear()} Campus Care.{' '}
              {t('All rights reserved.')}
            </p>

            <div className="flex items-center gap-4">
              <div
                role="group"
                aria-label={t('Language')}
                className="inline-flex shrink-0 items-center gap-1 rounded-full border-[1.5px] border-slate-300/90 bg-white/95 px-2 py-0.5 text-xs font-semibold"
              >
                <button
                  type="button"
                  aria-pressed={lang === 'en'}
                  onClick={() => setLang('en')}
                  className={`rounded-full px-1.5 py-0.5 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] ${
                    lang === 'en'
                      ? 'bg-[#EFF6FF] text-[#2563EB]'
                      : 'text-[#64748B] hover:text-[#0A192F]'
                  }`}
                >
                  EN
                </button>
                <span aria-hidden="true" className="text-slate-300">
                  |
                </span>
                <button
                  type="button"
                  aria-pressed={lang === 'hi'}
                  onClick={() => setLang('hi')}
                  className={`rounded-full px-1.5 py-0.5 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] ${
                    lang === 'hi'
                      ? 'bg-[#EFF6FF] text-[#2563EB]'
                      : 'text-[#64748B] hover:text-[#0A192F]'
                  }`}
                >
                  &#2361;&#2367;&#2306;
                </button>
              </div>

              <button
                type="button"
                onClick={handleBackToTop}
                className="inline-flex items-center gap-1 font-semibold text-slate-700 transition-colors hover:text-[#2563EB] focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
              >
                <span>{t('Back to top')}</span>
                <ArrowUp aria-hidden="true" className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
