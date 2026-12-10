import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BadgeCheck,
  BriefcaseBusiness,
  Building2,
  ClipboardCheck,
  Check,
  CheckCircle2,
  Clock3,
  FileCheck2,
  FileText,
  GraduationCap,
  History,
  Landmark,
  LockKeyhole,
  Menu,
  MessageSquare,
  Minus,
  Paperclip,
  Plus,
  Send,
  Users,
  X,
} from 'lucide-react';
import BrandLogo from '../components/BrandLogo';
import LanguageSwitcher from '../components/LanguageSwitcher';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { getDashboardPath } from '../constants/campus';

const navigation = [
  { href: '#how-it-works', label: 'How it works' },
  { href: '#features', label: 'Features' },
  { href: '#roles', label: 'Roles' },
  { href: '#privacy', label: 'Privacy' },
  { href: '#faq', label: 'FAQ' },
];

const heroCases = [
  {
    id: 'CC-2026-104',
    title: 'Lab equipment not working',
    category: 'Lab & Infrastructure',
    status: 'In Progress',
    tone: 'blue',
    authority: 'HOD – Computer Science',
    updatedAt: '10 Dec 2026 · 11:40 AM',
    remark: 'The lab has been inspected. Replacement parts are being arranged.',
    currentStep: 2,
  },
  {
    id: 'CC-2026-105',
    title: 'Hostel water supply issue',
    category: 'Hostel Maintenance',
    status: 'Under Review',
    tone: 'amber',
    authority: 'Hostel Warden',
    updatedAt: '10 Dec 2026 · 10:15 AM',
    remark: 'The maintenance team is reviewing the water supply concern.',
    currentStep: 1,
  },
];

const complaintTimeline = ['Submitted', 'Reviewed', 'Case step: Assigned', 'Resolution'];

const trustPillars = [
  { icon: LockKeyhole, title: 'Privacy First', description: 'Student identity and complaint information remain protected.' },
  { icon: History, title: 'Transparency', description: 'Students can track complaint progress and updates.' },
  { icon: Users, title: 'Accountability', description: 'Complaints are handled by the appropriate authorized college authorities.' },
  { icon: FileCheck2, title: 'Structured Resolution', description: 'A clear process guides complaints towards resolution.' },
];

const trustDividerClasses = [
  'sm:border-r sm:border-b sm:border-slate-200 lg:border-b-0 lg:border-r-0 lg:pr-6',
  'sm:border-b sm:border-slate-200 lg:border-b-0 lg:border-r-0 lg:pr-6',
  'sm:border-r sm:border-slate-200 lg:border-r-0 lg:pr-6',
  '',
];

const processSteps = [
  {
    number: '01',
    title: 'Submit a Complaint',
    description: 'Share your concern securely through the Campus Care portal.',
    icon: Send,
  },
  {
    number: '02',
    title: 'Review & Assignment',
    description: 'Your concern is reviewed and assigned to the appropriate authority.',
    icon: ClipboardCheck,
  },
  {
    number: '03',
    title: 'Resolution & Tracking',
    description: 'Track progress, receive updates and view the outcome.',
    icon: CheckCircle2,
  },
];

const featureCards = [
  {
    icon: History,
    title: 'End-to-End Complaint Tracking',
    description: 'See the current status, responsible team, and case history in one place.',
    kind: 'tracking',
  },
  {
    icon: Clock3,
    title: 'SLA & Escalation Control',
    description: 'Keep response windows and escalation paths visible to responsible roles.',
    kind: 'sla',
  },
  {
    icon: Paperclip,
    title: 'Evidence & Formal Appeals',
    description: 'Attach evidence to a complaint and request a review of its resolution.',
    kind: 'evidence',
  },
  {
    icon: MessageSquare,
    title: 'Secure Staff–Student Communication',
    description: 'Keep official remarks connected to the case and visible to the right people.',
    kind: 'communication',
  },
];

const roleCards = [
  { icon: GraduationCap, title: 'Student', description: 'Submit, track, and appeal a grievance.' },
  { icon: BriefcaseBusiness, title: 'Staff', description: 'Review assigned cases and record action.' },
  { icon: Users, title: 'HOD', description: 'Monitor department cases and escalate when needed.' },
  { icon: Building2, title: 'Admin', description: 'Manage campus queues, access, and reports.' },
  { icon: Landmark, title: 'Higher Authority', description: 'Review escalations and support accountability.' },
];

const privacyBadges = [
  { icon: BadgeCheck, title: 'OTP Verified', description: 'Verified campus email' },
  { icon: Users, title: 'RBAC Access', description: 'Role-based permissions' },
  { icon: History, title: 'Audit Logged', description: 'Recorded case history' },
  { icon: LockKeyhole, title: 'Confidential', description: 'Protected sensitive details' },
];

const privacyPillars = [
  { title: 'Student Identity Protection', description: 'Sensitive cases hide student details from Staff and HOD views.' },
  { title: 'Controlled Role Access', description: 'Each role sees the cases and actions needed for its work.' },
  { title: 'Confidential Resolution Records', description: 'Remarks, evidence, and outcomes stay linked to the case record.' },
];

const faqs = [
  {
    question: 'Who can submit a campus grievance?',
    answer: 'Students can register with a campus email, verify it with an OTP, and submit a grievance from their portal.',
  },
  {
    question: 'How do I follow a submitted complaint?',
    answer: 'Sign in to the student portal to see its status, department, official updates, and recorded timeline.',
  },
  {
    question: 'Can I appeal a resolution?',
    answer: 'Yes. Open the resolved complaint in your portal and use the appeal flow to request a review.',
  },
  {
    question: 'Who can see sensitive complaint details?',
    answer: 'Sensitive complaints hide student identity from Staff and HOD views. Admin and Director roles retain access for oversight.',
  },
];

function StatusBadge({ status, tone }) {
  const { t } = useLanguage();
  const toneClasses = {
    slate: 'border-[#E2E8F0] bg-[#F8FAFC] text-[#475569]',
    blue: 'border-blue-200 bg-[#EFF6FF] text-[#1D4ED8]',
    amber: 'border-amber-200 bg-amber-50 text-amber-800',
    green: 'border-emerald-200 bg-emerald-50 text-emerald-800',
  };
  return <span className={`inline-flex rounded-md border px-2 py-1 text-[10px] font-semibold ${toneClasses[tone]}`}>{t(status)}</span>;
}

function PreviewWindow({ activeCaseId, onSelectCase, portalPath }) {
  const { t } = useLanguage();
  const selectedCase = heroCases.find((item) => item.id === activeCaseId) || heroCases[0];

  return (
    <div className="mx-auto max-w-5xl rounded-[14px] border border-[#E2E8F0] bg-[#F8FAFC] p-1.5 shadow-[0_24px_60px_-42px_rgba(10,25,47,0.24)] sm:p-2.5">
      <div className="overflow-hidden rounded-[10px] border border-[#E2E8F0] bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E8F0] px-3 py-3 sm:px-5 sm:py-4">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] text-[#2563EB]"><Building2 aria-hidden="true" className="h-4 w-4" /></span>
            <div className="min-w-0">
              <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#64748B]">{t('Campus Care Portal')}</p>
              <h3 className="mt-0.5 truncate text-sm font-semibold text-[#0A192F] sm:text-base">{t('Grievance workspace')}</h3>
            </div>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-1.5 text-[10px] font-medium text-[#475569]"><span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[#2563EB]" />{t('Sample case')}</span>
        </div>

        <div className="p-3 sm:p-5 lg:p-6">
          <div role="group" aria-label={t('Select sample case')} className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {heroCases.map((item) => (
              <button key={item.id} type="button" aria-pressed={activeCaseId === item.id} onClick={() => onSelectCase(item.id)} className={`min-w-0 rounded-lg border p-3 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] ${activeCaseId === item.id ? 'border-[#2563EB] bg-[#EFF6FF]/50' : 'border-[#E2E8F0] bg-white hover:bg-[#F8FAFC]'}`}>
                <span className="flex min-w-0 items-center justify-between gap-2">
                  <span className="truncate font-mono text-[10px] font-medium text-[#64748B]">{item.id}</span>
                  <StatusBadge status={item.status} tone={item.tone} />
                </span>
                <span className="mt-1.5 block line-clamp-1 text-xs font-semibold text-[#0A192F]">{t(item.title)}</span>
                <span className="mt-1 block truncate text-[10px] text-[#64748B]">{t(item.category)}</span>
              </button>
            ))}
          </div>

          <article role="region" aria-live="polite" aria-label={t('Complaint details')} className="mt-4 border-t border-[#E2E8F0] pt-4 sm:mt-5 sm:pt-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-[10px] font-medium text-[#64748B]">{t('Complaint ID')}</p>
                <p className="mt-0.5 font-mono text-xs font-semibold text-[#0A192F]">{selectedCase.id}</p>
                <h4 className="mt-2 text-base font-bold leading-6 text-[#0A192F] sm:text-lg">{t(selectedCase.title)}</h4>
              </div>
              <StatusBadge status={selectedCase.status} tone={selectedCase.tone} />
            </div>

            <dl className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-3">
              <div className="min-w-0 rounded-lg border border-[#E2E8F0] px-3 py-2.5">
                <dt className="text-[10px] font-medium text-[#64748B]">{t('Complaint Category')}</dt>
                <dd className="mt-1 break-words text-xs font-semibold text-[#0A192F]">{t(selectedCase.category)}</dd>
              </div>
              <div className="min-w-0 rounded-lg border border-[#E2E8F0] px-3 py-2.5">
                <dt className="text-[10px] font-medium text-[#64748B]">{t('Current Complaint Status')}</dt>
                <dd className="mt-1 text-xs font-semibold text-[#0A192F]">{t(selectedCase.status)}</dd>
              </div>
              <div className="min-w-0 rounded-lg border border-[#E2E8F0] px-3 py-2.5">
                <dt className="text-[10px] font-medium text-[#64748B]">{t('Assigned Authority')}</dt>
                <dd className="mt-1 break-words text-xs font-semibold text-[#0A192F]">{t(selectedCase.authority)}</dd>
              </div>
            </dl>

            <section aria-label={t('Complaint Progress Timeline')} className="mt-4 rounded-lg border border-[#E2E8F0] p-3 sm:mt-5 sm:p-4">
              <h5 className="flex items-center gap-2 text-xs font-semibold text-[#0A192F]"><History aria-hidden="true" className="h-4 w-4 text-[#2563EB]" />{t('Complaint Progress Timeline')}</h5>
              <div className="relative mt-4">
                <span aria-hidden="true" className="absolute inset-x-[12.5%] top-[11px] hidden h-px bg-[#E2E8F0] sm:block">
                  <span className="block h-px bg-[#2563EB]" style={{ width: `${(selectedCase.currentStep / (complaintTimeline.length - 1)) * 100}%` }} />
                </span>
                <ol className="relative grid grid-cols-2 gap-x-3 gap-y-4 sm:grid-cols-4 sm:gap-2">
                  {complaintTimeline.map((step, index) => {
                    const isComplete = index <= selectedCase.currentStep;
                    return (
                      <li key={step} aria-current={index === selectedCase.currentStep ? 'step' : undefined} className="flex min-w-0 flex-col items-center gap-1.5 text-center">
                        <span className={`flex h-6 w-6 items-center justify-center rounded-full border ${isComplete ? 'border-blue-200 bg-[#EFF6FF] text-[#2563EB]' : 'border-[#E2E8F0] bg-white text-[#94A3B8]'}`}>{isComplete ? <Check aria-hidden="true" className="h-3.5 w-3.5" /> : <span className="h-1.5 w-1.5 rounded-full bg-current" />}</span>
                        <span className={`text-[10px] leading-4 ${isComplete ? 'font-semibold text-[#0A192F]' : 'font-medium text-[#64748B]'}`}>{t(step)}</span>
                      </li>
                    );
                  })}
                </ol>
              </div>
            </section>

            <section aria-label={t('Recent status update')} className="mt-4 rounded-lg bg-[#F8FAFC] px-3 py-3 sm:mt-5 sm:px-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h5 className="flex items-center gap-2 text-xs font-semibold text-[#0A192F]"><MessageSquare aria-hidden="true" className="h-4 w-4 text-[#2563EB]" />{t('Recent status update')}</h5>
                <time className="text-[10px] font-medium text-[#64748B]">{t(selectedCase.updatedAt)}</time>
              </div>
              <p className="mt-2 text-xs leading-5 text-[#475569]">{t(selectedCase.remark)}</p>
              <p className="mt-2 text-[10px] font-semibold text-[#64748B]">{t('Assigned Authority')}: {t(selectedCase.authority)}</p>
            </section>

            <div className="mt-4 flex justify-end border-t border-[#E2E8F0] pt-3">
              <Link to={portalPath} className="inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB] hover:text-[#1D4ED8] focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]">{t('View in portal')}<ArrowRight aria-hidden="true" className="h-3.5 w-3.5" /></Link>
            </div>
          </article>
        </div>
      </div>
    </div>
  );
}

function FeatureDiagram({ kind }) {
  const { t } = useLanguage();
  if (kind === 'tracking') {
    return <div className="space-y-2 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3"><div className="flex items-center justify-between gap-2"><span className="text-[10px] font-semibold text-[#0A192F]">CC-1042</span><span className="rounded border border-blue-200 bg-[#EFF6FF] px-1.5 py-0.5 text-[9px] font-medium text-[#1D4ED8]">{t('In Progress')}</span></div><div className="h-px bg-[#E2E8F0]" /><div className="flex items-center gap-2 text-[10px] text-[#64748B]"><History aria-hidden="true" className="h-3.5 w-3.5 text-[#2563EB]" />{t('Assigned to Facilities')}</div></div>;
  }
  if (kind === 'sla') {
    return <div className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3"><div className="flex items-center justify-between gap-2 text-[10px]"><span className="font-semibold text-[#0A192F]">{t('Response window')}</span><span className="text-[#64748B]">{t('On track')}</span></div><div className="mt-3 h-1.5 rounded-full bg-[#E2E8F0]"><div className="h-1.5 w-2/3 rounded-full bg-[#2563EB]" /></div><div className="mt-2 flex items-center gap-1.5 text-[9px] text-[#64748B]"><Clock3 aria-hidden="true" className="h-3 w-3" />{t('Escalation path visible')}</div></div>;
  }
  if (kind === 'evidence') {
    return <div className="flex items-center gap-3 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3"><span className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#E2E8F0] bg-white text-[#2563EB]"><FileText aria-hidden="true" className="h-4 w-4" /></span><span className="min-w-0"><span className="block truncate text-[10px] font-semibold text-[#0A192F]">{t('Supporting document')}</span><span className="mt-0.5 block text-[9px] text-[#64748B]">{t('Evidence attached to case')}</span></span><BadgeCheck aria-hidden="true" className="ml-auto h-4 w-4 shrink-0 text-[#2563EB]" /></div>;
  }
  return <div className="space-y-2 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3"><div className="flex items-center gap-2"><span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#EFF6FF] text-[#2563EB]"><Users aria-hidden="true" className="h-3.5 w-3.5" /></span><span className="text-[10px] font-semibold text-[#0A192F]">{t('Official staff reply')}</span></div><p className="text-[9px] leading-4 text-[#64748B]">{t('Reply recorded on the complaint timeline.')}</p></div>;
}

export default function LandingPage() {
  const { user, isAuthenticated } = useAuth();
  const { lang, t } = useLanguage();
  const [activeCaseId, setActiveCaseId] = useState(heroCases[0].id);
  const [openFaq, setOpenFaq] = useState(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const dashboardPath = getDashboardPath(user?.role);
  const portalPath = isAuthenticated ? dashboardPath : '/login';
  const getStartedPath = isAuthenticated ? dashboardPath : '/register';

  const closeMobileMenu = () => setMobileMenuOpen(false);

  return (
    <div className="min-h-screen overflow-x-clip bg-white text-[#0A192F]">
      <div className="border-b border-[#E2E8F0] bg-[#F8FAFC] px-4 py-1.5 text-center text-[10px] font-medium leading-4 text-[#475569] sm:text-xs">
        {t('Structured campus grievance resolution with OTP verification & SLA tracking')}
      </div>

      <header className="sticky top-0 z-40 border-b border-[#E2E8F0] bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <Link to="/" aria-label={t('Campus Care home')} className="inline-flex shrink-0 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2563EB]">
            <BrandLogo className="h-9 w-auto" />
          </Link>

          <nav aria-label={t('Main navigation')} className="hidden items-center gap-5 lg:flex xl:gap-7">
            {navigation.map(({ href, label }) => <a key={href} href={href} className="text-xs font-medium text-[#64748B] transition-colors hover:text-[#0A192F] focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2563EB] xl:text-sm">{t(label)}</a>)}
          </nav>

          <div className="ml-auto flex shrink-0 items-center gap-1.5 sm:gap-2">
            <LanguageSwitcher />
            {isAuthenticated ? (
              <Link to={dashboardPath} className="inline-flex items-center gap-1.5 rounded-lg bg-[#0A192F] px-2.5 py-2 text-[11px] font-semibold text-white transition-colors hover:bg-[#112240] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] sm:px-4 sm:text-sm">{t('Open Portal')}<ArrowRight aria-hidden="true" className="h-3.5 w-3.5" /></Link>
            ) : <>
              <Link to="/login" className="rounded-lg px-2 py-2 text-[11px] font-semibold text-[#475569] transition-colors hover:bg-[#F8FAFC] hover:text-[#0A192F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] sm:px-3 sm:text-sm">{t('Sign In')}</Link>
              <Link to="/register" className="whitespace-nowrap rounded-lg bg-[#0A192F] px-2.5 py-2 text-[10px] font-semibold text-white transition-colors hover:bg-[#112240] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] min-[400px]:px-3 min-[400px]:text-xs sm:px-4 sm:text-sm"><span className="min-[400px]:hidden">{t('Register')}</span><span className="hidden min-[400px]:inline">{t('Student Register')}</span></Link>
            </>}
            <button type="button" onClick={() => setMobileMenuOpen((open) => !open)} aria-label={mobileMenuOpen ? t('Close menu') : t('Open menu')} aria-expanded={mobileMenuOpen} className="ml-0.5 inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#E2E8F0] text-[#475569] hover:bg-[#F8FAFC] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] lg:hidden">
              {mobileMenuOpen ? <X aria-hidden="true" className="h-4 w-4" /> : <Menu aria-hidden="true" className="h-4 w-4" />}
            </button>
          </div>
        </div>
        {mobileMenuOpen && <nav aria-label={t('Main navigation')} className="border-t border-[#E2E8F0] bg-white px-4 py-2 lg:hidden"><div className="mx-auto grid max-w-7xl grid-cols-2 gap-1">{navigation.map(({ href, label }) => <a key={href} href={href} onClick={closeMobileMenu} className="rounded-lg px-3 py-2.5 text-sm font-medium text-[#475569] hover:bg-[#F8FAFC] hover:text-[#0A192F]">{t(label)}</a>)}</div></nav>}
      </header>

      <main>
        <section id="hero" className="scroll-mt-20 px-4 pb-14 pt-16 sm:px-6 sm:pb-20 sm:pt-24 lg:px-8 lg:pb-24 lg:pt-28">
          <div className="mx-auto max-w-5xl text-center">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#2563EB] sm:text-xs">{t('A BETTER CAMPUS EXPERIENCE')}</p>
            <h1 className={`mx-auto mt-5 max-w-5xl font-heading text-[2.15rem] font-bold text-[#0A192F] min-[380px]:text-[2.5rem] sm:mt-6 sm:text-5xl lg:text-6xl ${lang === 'hi' ? 'leading-[1.3] tracking-[-0.02em]' : 'leading-[1.06] tracking-[-0.055em]'}`}>{t('Your voice matters. Your concerns deserve resolution.')}</h1>
            <p className="mx-auto mt-5 max-w-3xl text-sm leading-6 text-[#475569] sm:mt-6 sm:text-base sm:leading-7">{t('One platform to report campus concerns, track every update and connect with the right college authorities.')}</p>
            <div className="mt-7 flex flex-wrap justify-center gap-3 sm:mt-8">
              <Link to={getStartedPath} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-[#0A192F] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#112240] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]">{t('Get Started')}<ArrowRight aria-hidden="true" className="h-4 w-4" /></Link>
              <a href="#how-it-works" onClick={(event) => { const target = document.getElementById('how-it-works'); if (target) { event.preventDefault(); target.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); } }} className="inline-flex min-h-11 items-center justify-center rounded-lg border border-[#CBD5E1] bg-white px-5 py-3 text-sm font-semibold text-[#0A192F] transition-colors hover:bg-[#F8FAFC] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]">{t('Explore How It Works')}</a>
            </div>
          </div>

          <div className="mx-auto mt-12 max-w-5xl sm:mt-16 lg:mt-20">
            <PreviewWindow activeCaseId={activeCaseId} onSelectCase={setActiveCaseId} portalPath={portalPath} />
          </div>
        </section>

        <section id="trust" aria-label={t('Trust principles')} className="border-y border-[#E2E8F0] bg-white px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
          <div className="mx-auto max-w-6xl">
            <p className="text-center text-xs font-semibold uppercase tracking-wider text-[#64748B]">{t('BUILT ON FOUR CORE PRINCIPLES')}</p>
            <ul className="mt-4 grid grid-cols-1 divide-y divide-slate-200 sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x lg:divide-slate-200">
              {trustPillars.map(({ icon: Icon, title, description }, index) => (
                <li key={title} className={`flex min-w-0 items-start gap-3 px-2 py-5 sm:px-5 ${trustDividerClasses[index]}`}>
                  <Icon aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-[#2563EB]" strokeWidth={1.8} />
                  <div className="min-w-0">
                    <h2 className="font-heading text-sm font-semibold text-[#0A192F]">{t(title)}</h2>
                    <p className="mt-1 text-xs leading-5 text-[#475569]">{t(description)}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section id="how-it-works" className="scroll-mt-24 bg-white px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
          <div className="mx-auto max-w-6xl">
            <header className="mx-auto max-w-3xl text-center">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#2563EB]">{t('HOW IT WORKS')}</p>
              <h2 className="mt-3 font-heading text-2xl font-bold tracking-[-0.04em] text-[#0A192F] sm:text-3xl">{t('Resolve grievances in three clear steps')}</h2>
              <p className="mx-auto mt-2 max-w-2xl text-sm leading-6 text-[#475569]">{t('A clear process from your first report to the final outcome.')}</p>
            </header>

            <div className="relative mt-10 md:mt-12">
              <div aria-hidden="true" className="pointer-events-none absolute left-[16.6667%] right-[16.6667%] top-[22px] hidden h-px bg-[#E2E8F0] md:block" />
              <ol className="relative grid list-none grid-cols-1 md:grid-cols-3">
                {processSteps.map(({ number, title, description, icon: Icon }, index) => (
                  <li key={number} className={`relative flex gap-4 pb-8 last:pb-0 md:flex-col md:items-center md:px-5 md:pb-0 md:text-center ${index < processSteps.length - 1 ? 'after:absolute after:left-[21px] after:top-11 after:bottom-0 after:w-px after:bg-[#E2E8F0] after:content-[""] md:after:hidden' : ''}`}>
                    <span className="relative z-10 flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#E2E8F0] bg-[#EFF6FF] text-[#2563EB]">
                      <Icon aria-hidden="true" className="h-5 w-5" strokeWidth={1.8} />
                    </span>
                    <div className="min-w-0 pt-0.5 md:pt-4">
                      <p className="text-xs font-bold tracking-[0.12em] text-[#2563EB]">{number}</p>
                      <h3 className="mt-1 font-heading text-base font-semibold text-[#0A192F]">{t(title)}</h3>
                      <p className="mt-1.5 text-sm leading-6 text-[#475569]">{t(description)}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>

        <section id="features" className="scroll-mt-24 border-y border-[#E2E8F0] bg-[#F8FAFC] px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
          <div className="mx-auto max-w-6xl">
            <div className="max-w-2xl"><p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#2563EB]">{t('04 · Features')}</p><h2 className="mt-3 font-heading text-2xl font-bold tracking-[-0.04em] text-[#0A192F] sm:text-3xl">{t('Everything stays connected to the case')}</h2><p className="mt-2 text-sm leading-6 text-[#475569]">{t('A shared record for the report, the work, and the outcome.')}</p></div>
            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              {featureCards.map(({ icon: Icon, title, description, kind }) => <article key={kind} className="rounded-2xl border border-[#E2E8F0] bg-white p-4 transition-shadow hover:shadow-[0_12px_30px_-24px_rgba(10,25,47,0.35)] sm:p-5"><div className="flex h-9 w-9 items-center justify-center rounded-lg border border-blue-100 bg-[#EFF6FF] text-[#2563EB]"><Icon aria-hidden="true" className="h-4 w-4" /></div><h3 className="mt-4 text-sm font-semibold text-[#0A192F]">{t(title)}</h3><p className="mt-1.5 max-w-xl text-xs leading-5 text-[#475569]">{t(description)}</p><div className="mt-5"><FeatureDiagram kind={kind} /></div></article>)}
            </div>
          </div>
        </section>

        <section id="roles" className="scroll-mt-24 px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
          <div className="mx-auto max-w-6xl">
            <div className="max-w-2xl"><p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#2563EB]">{t('05 · Roles')}</p><h2 className="mt-3 font-heading text-2xl font-bold tracking-[-0.04em] text-[#0A192F] sm:text-3xl">{t('Built for the entire campus')}</h2><p className="mt-2 text-sm leading-6 text-[#475569]">{t('One shared process, with clear workspaces for each role.')}</p></div>
            <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
              {roleCards.map(({ icon: Icon, title, description }) => <article key={title} className="flex min-h-[190px] flex-col rounded-2xl border border-[#E2E8F0] bg-white p-4"><span className="flex h-9 w-9 items-center justify-center rounded-lg border border-blue-100 bg-[#EFF6FF] text-[#2563EB]"><Icon aria-hidden="true" className="h-4 w-4" /></span><h3 className="mt-4 text-sm font-semibold text-[#0A192F]">{t(title)}</h3><p className="mt-1.5 flex-1 text-xs leading-5 text-[#475569]">{t(description)}</p><Link to={portalPath} className="mt-4 inline-flex w-fit items-center gap-1 text-xs font-semibold text-[#2563EB] hover:text-[#1D4ED8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]">{t('Continue')}<ArrowRight aria-hidden="true" className="h-3.5 w-3.5" /></Link></article>)}
            </div>
          </div>
        </section>

        <section id="privacy" className="scroll-mt-24 border-y border-[#E2E8F0] bg-[#F8FAFC] px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
          <div className="mx-auto max-w-6xl">
            <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:items-center">
              <div><p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#2563EB]">{t('06 · Privacy')}</p><h2 className="mt-3 font-heading text-2xl font-bold tracking-[-0.04em] text-[#0A192F] sm:text-3xl">{t('Privacy and security, built into the process')}</h2><p className="mt-2 max-w-lg text-sm leading-6 text-[#475569]">{t('Access follows role. Sensitive reports are handled with care at every step.')}</p></div>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {privacyBadges.map(({ icon: Icon, title, description }) => <div key={title} className="rounded-xl border border-[#E2E8F0] bg-white p-3"><span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#EFF6FF] text-[#2563EB]"><Icon aria-hidden="true" className="h-4 w-4" /></span><p className="mt-3 text-[11px] font-semibold text-[#0A192F]">{t(title)}</p><p className="mt-1 text-[10px] leading-4 text-[#64748B]">{t(description)}</p></div>)}
              </div>
            </div>
            <div className="mt-8 grid gap-3 border-t border-[#E2E8F0] pt-6 md:grid-cols-3">
              {privacyPillars.map(({ title, description }) => <article key={title} className="flex gap-3"><span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-blue-200 bg-[#EFF6FF] text-[#2563EB]"><Check aria-hidden="true" className="h-3.5 w-3.5" /></span><div><h3 className="text-xs font-semibold text-[#0A192F]">{t(title)}</h3><p className="mt-1 text-[11px] leading-5 text-[#64748B]">{t(description)}</p></div></article>)}
            </div>
          </div>
        </section>

        <section id="faq" className="scroll-mt-24 px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
          <div className="mx-auto max-w-6xl">
            <div className="max-w-2xl"><p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#2563EB]">{t('07 · FAQ')}</p><h2 className="mt-3 font-heading text-2xl font-bold tracking-[-0.04em] text-[#0A192F] sm:text-3xl">{t('Questions, answered')}</h2><p className="mt-2 text-sm leading-6 text-[#475569]">{t('A few details about submitting, tracking, and resolving a grievance.')}</p></div>
            <div className="mt-8 grid gap-x-8 md:grid-cols-2">
              {faqs.map(({ question, answer }, index) => {
                const expanded = openFaq === index;
                const answerId = `faq-answer-${index}`;
                return <article key={question} className="border-t border-[#E2E8F0] py-1"><h3><button type="button" aria-expanded={expanded} aria-controls={answerId} onClick={() => setOpenFaq(expanded ? null : index)} className="flex w-full items-start justify-between gap-4 py-4 text-left text-sm font-semibold leading-5 text-[#0A192F] hover:text-[#2563EB] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"><span>{t(question)}</span><span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border border-[#E2E8F0] text-[#2563EB]">{expanded ? <Minus aria-hidden="true" className="h-3 w-3" /> : <Plus aria-hidden="true" className="h-3 w-3" />}</span></button></h3><div id={answerId} hidden={!expanded}><p className="pb-4 pr-9 text-xs leading-5 text-[#475569]">{t(answer)}</p></div></article>;
              })}
            </div>
          </div>
        </section>

        <section id="get-started" className="px-4 pb-14 sm:px-6 sm:pb-20 lg:px-8">
          <div className="mx-auto max-w-5xl rounded-2xl border border-[#E2E8F0] bg-white px-5 py-10 text-center sm:px-10 sm:py-14">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#2563EB]">{t('08 · Start here')}</p>
            <h2 className="mx-auto mt-3 max-w-3xl font-heading text-2xl font-bold leading-tight tracking-[-0.04em] text-[#0A192F] sm:text-4xl">{t('Make campus issue resolution easier to follow.')}</h2>
            <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-[#475569]">{t('Start with a clear report. Keep every next step on record.')}</p>
            <div className="mt-6 flex flex-wrap justify-center gap-3"><Link to={portalPath} className="inline-flex items-center gap-2 rounded-lg bg-[#0A192F] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#112240] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]">{t('Open Portal')}<ArrowRight aria-hidden="true" className="h-4 w-4" /></Link>{!isAuthenticated && <Link to="/register" className="inline-flex items-center rounded-lg border border-[#CBD5E1] bg-white px-5 py-3 text-sm font-semibold text-[#0A192F] hover:bg-[#F8FAFC] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]">{t('Student Register')}</Link>}</div>
          </div>
        </section>
      </main>

      <footer className="bg-[#0A192F] text-white">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-8 sm:px-6 md:grid-cols-[1fr_auto] md:items-center lg:px-8">
          <div><Link to="/" aria-label={t('Campus Care home')} className="inline-flex rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"><BrandLogo className="h-10 w-auto brightness-0 invert" /></Link><p className="mt-2 text-xs text-slate-300">{t('Campus grievances, resolved on record.')}</p></div>
          <nav aria-label={t('Footer navigation')} className="grid grid-cols-2 gap-x-6 gap-y-3 text-xs font-medium text-slate-200 sm:grid-cols-3 md:justify-items-end">{navigation.map(({ href, label }) => <a key={href} href={href} className="transition-colors hover:text-white focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white">{t(label)}</a>)}</nav>
          <p className="border-t border-white/15 pt-4 text-[11px] text-slate-300 md:col-span-2">&copy; {new Date().getFullYear()} Campus Care. {t('All rights reserved.')}</p>
        </div>
      </footer>
    </div>
  );
}
