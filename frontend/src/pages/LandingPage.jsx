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
    id: 'CC-2026-108',
    title: 'Lab equipment not working',
    category: 'Academic & Lab Infrastructure',
    status: 'In Progress',
    tone: 'blue',
    authority: 'HOD - Computer Science',
    updatedAt: '10 Dec 2026 at 11:40 AM',
    remark: 'The lab has been inspected. Replacement parts are being arranged.',
    currentStep: 2,
  },
];

const complaintTimeline = ['Case submitted', 'Case reviewed', 'Case assigned', 'Case resolved'];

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
    slate: 'border-white/10 bg-white/[0.04] text-zinc-300',
    blue: 'border-blue-400/25 bg-blue-500/10 text-blue-200 shadow-[0_0_18px_rgba(37,99,235,0.14)]',
    amber: 'border-amber-400/20 bg-amber-500/10 text-amber-200',
    green: 'border-emerald-400/20 bg-emerald-500/10 text-emerald-200',
  };
  return <span className={'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-semibold ' + toneClasses[tone]}><span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-current" />{t(status)}</span>;
}

function PreviewWindow({ portalPath }) {
  const { t } = useLanguage();
  const selectedCase = heroCases[0];

  return (
    <div className="relative isolate mx-auto w-full max-w-2xl">
      <div aria-hidden="true" className="pointer-events-none absolute left-1/2 top-1/2 -z-10 h-4/5 w-4/5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(ellipse,rgba(37,99,235,0.30)_0%,rgba(124,58,237,0.18)_45%,transparent_75%)] blur-3xl" />
      <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#0B0C10]/90 shadow-[inset_0_1px_0_rgba(255,255,255,0.07),0_32px_90px_-36px_rgba(37,99,235,0.35)] backdrop-blur-xl">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] px-4 py-4 sm:px-5">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-blue-300"><Building2 aria-hidden="true" className="h-4 w-4" /></span>
            <div className="min-w-0">
              <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-zinc-500">{t('Campus Care Portal')}</p>
              <h3 className="mt-0.5 truncate text-sm font-semibold text-white sm:text-base">{t('Grievance workspace')}</h3>
            </div>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1.5 text-[10px] font-medium text-zinc-300"><span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-blue-400" />{t('Sample complaint')}</span>
        </div>

        <div className="p-4 sm:p-5 lg:p-6">
          <article role="region" aria-live="polite" aria-label={t('Complaint details')} className="mt-1 border-t border-white/[0.08] pt-4 sm:pt-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-[10px] font-medium text-zinc-500">{t('Complaint ID')}</p>
                <p className="mt-0.5 font-mono text-xs font-semibold text-zinc-300">{selectedCase.id}</p>
                <h4 className="mt-2 break-words text-base font-bold leading-6 text-white sm:text-lg">{t(selectedCase.title)}</h4>
              </div>
              <StatusBadge status={selectedCase.status} tone={selectedCase.tone} />
            </div>

            <dl className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-3">
              <div className="min-w-0 rounded-xl border border-white/[0.08] bg-white/[0.025] px-3 py-3">
                <dt className="text-[10px] font-medium text-zinc-500">{t('Complaint Category')}</dt>
                <dd className="mt-1 break-words text-xs font-semibold leading-5 text-zinc-100">{t(selectedCase.category)}</dd>
              </div>
              <div className="min-w-0 rounded-xl border border-white/[0.08] bg-white/[0.025] px-3 py-3">
                <dt className="text-[10px] font-medium text-zinc-500">{t('Current Complaint Status')}</dt>
                <dd className="mt-1"><StatusBadge status={selectedCase.status} tone={selectedCase.tone} /></dd>
              </div>
              <div className="min-w-0 rounded-xl border border-white/[0.08] bg-white/[0.025] px-3 py-3">
                <dt className="text-[10px] font-medium text-zinc-500">{t('Assigned Authority')}</dt>
                <dd className="mt-1 break-words text-xs font-semibold leading-5 text-zinc-100">{t(selectedCase.authority)}</dd>
              </div>
            </dl>

            <section aria-label={t('Complaint Progress Timeline')} className="mt-4 rounded-xl border border-white/[0.08] bg-white/[0.025] p-3 sm:mt-5 sm:p-4">
              <h5 className="flex items-center gap-2 text-xs font-semibold text-zinc-100"><History aria-hidden="true" className="h-4 w-4 text-blue-300" />{t('Complaint Progress Timeline')}</h5>
              <div className="relative mt-4">
                <span aria-hidden="true" className="absolute inset-x-[12.5%] top-[11px] h-px bg-white/10"><span className="block h-px w-2/3 bg-gradient-to-r from-blue-500 to-violet-400" /></span>
                <ol className="relative grid grid-cols-4 gap-1.5 sm:gap-2">
                  {complaintTimeline.map((step, index) => {
                    const isComplete = index <= selectedCase.currentStep;
                    return (
                      <li key={step} aria-current={index === selectedCase.currentStep ? 'step' : undefined} className="flex min-w-0 flex-col items-center gap-1.5 text-center">
                        <span className={'relative z-10 flex h-6 w-6 items-center justify-center rounded-full border ' + (isComplete ? 'border-blue-400/30 bg-[#101B31] text-blue-200' : 'border-white/10 bg-[#0B0C10] text-zinc-600')}>{isComplete ? <Check aria-hidden="true" className="h-3.5 w-3.5" /> : <span className="h-1.5 w-1.5 rounded-full bg-current" />}</span>
                        <span className={'break-words text-[9px] leading-4 sm:text-[10px] ' + (isComplete ? 'font-semibold text-zinc-200' : 'font-medium text-zinc-500')}>{t(step)}</span>
                      </li>
                    );
                  })}
                </ol>
              </div>
            </section>

            <section aria-label={t('Recent status update')} className="mt-4 rounded-xl border border-blue-400/10 bg-blue-500/[0.045] px-3 py-3 sm:mt-5 sm:px-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h5 className="flex items-center gap-2 text-xs font-semibold text-zinc-100"><MessageSquare aria-hidden="true" className="h-4 w-4 text-blue-300" />{t('Recent status update')}</h5>
                <time className="text-[10px] font-medium text-zinc-500">{t(selectedCase.updatedAt)}</time>
              </div>
              <p className="mt-2 break-words text-xs leading-5 text-zinc-300">{t(selectedCase.remark)}</p>
              <p className="mt-2 text-[10px] font-semibold text-zinc-500">{t('Assigned Authority')}: {t(selectedCase.authority)}</p>
            </section>

            <div className="mt-4 flex justify-end border-t border-white/[0.08] pt-3">
              <Link to={portalPath} className="inline-flex items-center gap-1 text-xs font-semibold text-blue-300 transition-colors hover:text-white focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-400">{t('View in portal')}<ArrowRight aria-hidden="true" className="h-3.5 w-3.5" /></Link>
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
  const { t, lang, setLang } = useLanguage();
  const [openFaq, setOpenFaq] = useState(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const dashboardPath = getDashboardPath(user?.role);
  const portalPath = isAuthenticated ? dashboardPath : '/login';
  const getStartedPath = isAuthenticated ? dashboardPath : '/register';

  const closeMobileMenu = () => setMobileMenuOpen(false);

  return (
    <div className="min-h-screen overflow-x-clip bg-transparent text-[#0A192F]">
      <header className="sticky top-0 z-40 border-b border-white/[0.08] bg-[#050608] text-white backdrop-blur-xl">
        <div className="relative mx-auto flex h-[68px] max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <Link to="/" aria-label={t('Campus Care home')} className="inline-flex shrink-0 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-400">
            <BrandLogo className="h-9 w-auto grayscale invert mix-blend-screen" />
          </Link>

          <nav aria-label={t('Main navigation')} className="absolute left-1/2 top-1/2 hidden -translate-x-1/2 -translate-y-1/2 items-center gap-5 lg:flex xl:gap-7">
            {navigation.map(({ href, label }) => <a key={href} href={href} className="whitespace-nowrap text-xs font-medium text-zinc-400 transition-colors hover:text-white focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-400 xl:text-sm">{t(label)}</a>)}
          </nav>

          <div className="ml-auto flex shrink-0 items-center gap-1.5 sm:gap-2">
            <div role="group" aria-label={t('Language')} className="inline-flex shrink-0 items-center gap-1 rounded-full border border-white/10 px-1.5 py-1 text-[11px] font-semibold">
              <button type="button" aria-pressed={lang === 'en'} onClick={() => setLang('en')} className={`rounded-full px-1.5 py-0.5 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-400 ${lang === 'en' ? 'text-white' : 'text-zinc-500 hover:text-zinc-200'}`}>EN</button>
              <span aria-hidden="true" className="text-zinc-600">|</span>
              <button type="button" aria-pressed={lang === 'hi'} onClick={() => setLang('hi')} className={`rounded-full px-1.5 py-0.5 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-400 ${lang === 'hi' ? 'text-white' : 'text-zinc-500 hover:text-zinc-200'}`}>&#2361;&#2367;&#2306;</button>
            </div>
            {!isAuthenticated && <Link to="/login" className="hidden rounded-full px-3 py-2 text-sm font-medium text-zinc-300 transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-400 lg:inline-flex">{t('Sign In')}</Link>}
            <Link to={getStartedPath} className="inline-flex min-h-9 items-center justify-center gap-1 whitespace-nowrap rounded-full bg-white px-3 py-2 text-[11px] font-semibold text-[#09090B] transition-colors hover:bg-zinc-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-400 sm:px-4 sm:text-xs">{t(isAuthenticated ? 'Open Portal' : 'Get Started')}<ArrowRight aria-hidden="true" className="h-3.5 w-3.5" /></Link>
            <button type="button" onClick={() => setMobileMenuOpen((open) => !open)} aria-label={mobileMenuOpen ? t('Close menu') : t('Open menu')} aria-expanded={mobileMenuOpen} className="ml-0.5 inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/10 text-zinc-300 transition-colors hover:bg-white/[0.06] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-400 lg:hidden">
              {mobileMenuOpen ? <X aria-hidden="true" className="h-4 w-4" /> : <Menu aria-hidden="true" className="h-4 w-4" />}
            </button>
          </div>
        </div>
        {mobileMenuOpen && <nav aria-label={t('Main navigation')} className="absolute inset-x-0 top-full border-b border-white/10 bg-[#08090C] px-4 py-3 shadow-2xl lg:hidden"><div className="mx-auto grid max-w-7xl grid-cols-1 gap-1 sm:grid-cols-2">{navigation.map(({ href, label }) => <a key={href} href={href} onClick={closeMobileMenu} className="rounded-lg px-3 py-2.5 text-sm font-medium text-zinc-400 transition-colors hover:bg-white/[0.04] hover:text-white">{t(label)}</a>)}<div className="mt-2 flex items-center gap-2 border-t border-white/[0.08] pt-3 sm:col-span-2">{!isAuthenticated && <Link to="/login" onClick={closeMobileMenu} className="rounded-full px-4 py-2.5 text-sm font-semibold text-zinc-300 hover:text-white">{t('Sign In')}</Link>}<Link to={getStartedPath} onClick={closeMobileMenu} className="inline-flex items-center gap-1 rounded-full bg-white px-4 py-2.5 text-sm font-semibold text-zinc-950">{t(isAuthenticated ? 'Open Portal' : 'Get Started')}<ArrowRight aria-hidden="true" className="h-4 w-4" /></Link></div></div></nav>}
      </header>

      <main>
        <section id="hero" className="relative isolate scroll-mt-20 overflow-hidden bg-[#050608] px-4 text-white sm:px-6 lg:px-8">
          <div
            aria-hidden="true"
            className="animate-arch-grid pointer-events-none absolute -inset-8 -z-10"
            style={{
              backgroundImage: [
                'radial-gradient(circle at 0.5px 0.5px, rgba(148, 163, 184, 0.14) 1px, transparent 1px)',
                'linear-gradient(to right, rgba(148, 163, 184, 0.08) 1px, transparent 1px)',
                'linear-gradient(to bottom, rgba(148, 163, 184, 0.08) 1px, transparent 1px)',
              ].join(', '),
              backgroundSize: '32px 32px',
              maskImage:
                'radial-gradient(ellipse 85% 80% at 50% 40%, black 45%, transparent 100%)',
              WebkitMaskImage:
                'radial-gradient(ellipse 85% 80% at 50% 40%, black 45%, transparent 100%)',
            }}
          />
          <div
            aria-hidden="true"
            className="animate-hero-glow pointer-events-none absolute -inset-8 -z-10"
            style={{
              background:
                'radial-gradient(ellipse at 80% 14%, rgba(37, 99, 235, 0.22), transparent 40%), radial-gradient(ellipse at 90% 60%, rgba(124, 58, 237, 0.16), transparent 38%), radial-gradient(ellipse at 16% 24%, rgba(59, 130, 246, 0.10), transparent 42%)',
            }}
          />
          <div className="relative mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 py-14 sm:gap-14 sm:py-20 lg:grid-cols-12 lg:gap-8 lg:py-24 xl:py-28">
            <div className="min-w-0 lg:col-span-6">
              <p className="inline-flex max-w-full items-center gap-1 rounded-full border border-white/[0.12] bg-white/[0.04] px-3 py-2 text-[9px] font-semibold uppercase tracking-[0.11em] text-zinc-200 sm:text-[10px] sm:tracking-[0.14em]">{t('CAMPUS GRIEVANCE MANAGEMENT PLATFORM')} <span aria-hidden="true">&#8250;</span></p>
              <h1 className="mt-7 max-w-[620px] font-heading text-[clamp(2.2rem,4vw,3.25rem)] font-bold leading-[1.05] tracking-[-0.055em] text-white sm:mt-8 sm:leading-[1.04]">
                <span className="block">{t('Your Voice Matters.')}</span>
                <span className="mt-1 block">{t('Your Campus Should Listen.')}</span>
              </h1>
              <p className="mt-5 max-w-xl text-sm leading-6 text-zinc-400 sm:mt-6 sm:text-base sm:leading-7">{t('A smarter way to raise campus concerns, track every update, and connect with the right college authorities \u2014 all in one secure platform.')}</p>
              <div className="mt-7 flex flex-wrap items-center gap-3 sm:mt-8">
                <Link to={getStartedPath} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-semibold text-[#09090B] transition-colors hover:bg-zinc-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-400">{t('Get Started')}<ArrowRight aria-hidden="true" className="h-4 w-4" /></Link>
                <a href="#how-it-works" onClick={(event) => { const target = document.getElementById('how-it-works'); if (target) { event.preventDefault(); target.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); } }} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-3 py-3 text-sm font-semibold text-zinc-300 transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-400">{t('Explore How It Works')}<ArrowRight aria-hidden="true" className="h-4 w-4" /></a>
              </div>
            </div>

            <div className="min-w-0 lg:col-span-6">
              <PreviewWindow portalPath={portalPath} />
            </div>
          </div>
        </section>

        <section id="trust" aria-label={t('Trust principles')} className="border-y border-slate-200/80 bg-white/75 px-4 py-8 backdrop-blur-sm sm:px-6 sm:py-10 lg:px-8">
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

        <section id="how-it-works" className="scroll-mt-24 bg-white/75 px-4 py-14 backdrop-blur-sm sm:px-6 sm:py-20 lg:px-8">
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

        <section id="features" className="scroll-mt-24 border-y border-slate-200/80 bg-[#F8FAFC]/65 px-4 py-14 backdrop-blur-sm sm:px-6 sm:py-20 lg:px-8">
          <div className="mx-auto max-w-6xl">
            <div className="max-w-2xl"><p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#2563EB]">{t('04 · Features')}</p><h2 className="mt-3 font-heading text-2xl font-bold tracking-[-0.04em] text-[#0A192F] sm:text-3xl">{t('Everything stays connected to the case')}</h2><p className="mt-2 text-sm leading-6 text-[#475569]">{t('A shared record for the report, the work, and the outcome.')}</p></div>
            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              {featureCards.map(({ icon: Icon, title, description, kind }) => <article key={kind} className="rounded-2xl border border-slate-200/80 bg-white/90 p-4 backdrop-blur-sm transition-shadow hover:shadow-[0_12px_30px_-24px_rgba(10,25,47,0.35)] sm:p-5"><div className="flex h-9 w-9 items-center justify-center rounded-lg border border-blue-100 bg-[#EFF6FF] text-[#2563EB]"><Icon aria-hidden="true" className="h-4 w-4" /></div><h3 className="mt-4 text-sm font-semibold text-[#0A192F]">{t(title)}</h3><p className="mt-1.5 max-w-xl text-xs leading-5 text-[#475569]">{t(description)}</p><div className="mt-5"><FeatureDiagram kind={kind} /></div></article>)}
            </div>
          </div>
        </section>

        <section id="roles" className="scroll-mt-24 bg-white/75 px-4 py-14 backdrop-blur-sm sm:px-6 sm:py-20 lg:px-8">
          <div className="mx-auto max-w-6xl">
            <div className="max-w-2xl"><p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#2563EB]">{t('05 · Roles')}</p><h2 className="mt-3 font-heading text-2xl font-bold tracking-[-0.04em] text-[#0A192F] sm:text-3xl">{t('Built for the entire campus')}</h2><p className="mt-2 text-sm leading-6 text-[#475569]">{t('One shared process, with clear workspaces for each role.')}</p></div>
            <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
              {roleCards.map(({ icon: Icon, title, description }) => <article key={title} className="flex min-h-[190px] flex-col rounded-2xl border border-slate-200/80 bg-white/90 p-4 backdrop-blur-sm"><span className="flex h-9 w-9 items-center justify-center rounded-lg border border-blue-100 bg-[#EFF6FF] text-[#2563EB]"><Icon aria-hidden="true" className="h-4 w-4" /></span><h3 className="mt-4 text-sm font-semibold text-[#0A192F]">{t(title)}</h3><p className="mt-1.5 flex-1 text-xs leading-5 text-[#475569]">{t(description)}</p><Link to={portalPath} className="mt-4 inline-flex w-fit items-center gap-1 text-xs font-semibold text-[#2563EB] hover:text-[#1D4ED8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]">{t('Continue')}<ArrowRight aria-hidden="true" className="h-3.5 w-3.5" /></Link></article>)}
            </div>
          </div>
        </section>

        <section id="privacy" className="scroll-mt-24 border-y border-slate-200/80 bg-[#F8FAFC]/65 px-4 py-14 backdrop-blur-sm sm:px-6 sm:py-20 lg:px-8">
          <div className="mx-auto max-w-6xl">
            <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:items-center">
              <div><p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#2563EB]">{t('06 · Privacy')}</p><h2 className="mt-3 font-heading text-2xl font-bold tracking-[-0.04em] text-[#0A192F] sm:text-3xl">{t('Privacy and security, built into the process')}</h2><p className="mt-2 max-w-lg text-sm leading-6 text-[#475569]">{t('Access follows role. Sensitive reports are handled with care at every step.')}</p></div>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {privacyBadges.map(({ icon: Icon, title, description }) => <div key={title} className="rounded-xl border border-slate-200/80 bg-white/90 p-3 backdrop-blur-sm"><span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#EFF6FF] text-[#2563EB]"><Icon aria-hidden="true" className="h-4 w-4" /></span><p className="mt-3 text-[11px] font-semibold text-[#0A192F]">{t(title)}</p><p className="mt-1 text-[10px] leading-4 text-[#64748B]">{t(description)}</p></div>)}
              </div>
            </div>
            <div className="mt-8 grid gap-3 border-t border-slate-200/80 pt-6 md:grid-cols-3">
              {privacyPillars.map(({ title, description }) => <article key={title} className="flex gap-3"><span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-blue-200 bg-[#EFF6FF] text-[#2563EB]"><Check aria-hidden="true" className="h-3.5 w-3.5" /></span><div><h3 className="text-xs font-semibold text-[#0A192F]">{t(title)}</h3><p className="mt-1 text-[11px] leading-5 text-[#64748B]">{t(description)}</p></div></article>)}
            </div>
          </div>
        </section>

        <section id="faq" className="scroll-mt-24 bg-white/75 px-4 py-14 backdrop-blur-sm sm:px-6 sm:py-20 lg:px-8">
          <div className="mx-auto max-w-6xl">
            <div className="max-w-2xl"><p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#2563EB]">{t('07 · FAQ')}</p><h2 className="mt-3 font-heading text-2xl font-bold tracking-[-0.04em] text-[#0A192F] sm:text-3xl">{t('Questions, answered')}</h2><p className="mt-2 text-sm leading-6 text-[#475569]">{t('A few details about submitting, tracking, and resolving a grievance.')}</p></div>
            <div className="mt-8 grid gap-x-8 md:grid-cols-2">
              {faqs.map(({ question, answer }, index) => {
                const expanded = openFaq === index;
                const answerId = `faq-answer-${index}`;
                return <article key={question} className="border-t border-slate-200/80 py-1"><h3><button type="button" aria-expanded={expanded} aria-controls={answerId} onClick={() => setOpenFaq(expanded ? null : index)} className="flex w-full items-start justify-between gap-4 py-4 text-left text-sm font-semibold leading-5 text-[#0A192F] hover:text-[#2563EB] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"><span>{t(question)}</span><span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border border-slate-200/80 bg-white/90 text-[#2563EB]">{expanded ? <Minus aria-hidden="true" className="h-3 w-3" /> : <Plus aria-hidden="true" className="h-3 w-3" />}</span></button></h3><div id={answerId} hidden={!expanded}><p className="pb-4 pr-9 text-xs leading-5 text-[#475569]">{t(answer)}</p></div></article>;
              })}
            </div>
          </div>
        </section>

        <section id="get-started" className="bg-white/65 px-4 pt-6 pb-14 backdrop-blur-sm sm:px-6 sm:pb-20 lg:px-8">
          <div className="mx-auto max-w-5xl rounded-2xl border border-slate-200/80 bg-white/90 px-5 py-10 text-center backdrop-blur-md sm:px-10 sm:py-14">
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
