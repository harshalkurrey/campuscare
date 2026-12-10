import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BadgeCheck,
  Bell,
  BriefcaseBusiness,
  Building2,
  Check,
  CheckCircle2,
  Clock3,
  FileCheck2,
  FileText,
  GraduationCap,
  History,
  Home,
  Landmark,
  LockKeyhole,
  Menu,
  MessageSquare,
  Minus,
  Paperclip,
  Plus,
  Search,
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

const showcaseTabs = [
  {
    id: 'filing',
    label: 'Student Filing',
    icon: GraduationCap,
    status: 'Submitted',
    statusTone: 'slate',
    department: 'Facilities',
    slaLabel: 'Response window',
    slaValue: 'Starts after assignment',
    progress: '18%',
    updateTitle: 'Submission received',
    update: 'Your report is in the campus queue and ready for department review.',
    timeline: ['Complaint submitted', 'Department assignment', 'Resolution recorded'],
    currentStep: 0,
  },
  {
    id: 'sla',
    label: 'Live SLA Tracking',
    icon: Clock3,
    status: 'In Progress',
    statusTone: 'blue',
    department: 'Facilities',
    slaLabel: 'Time remaining',
    slaValue: '18 hours remaining',
    progress: '54%',
    updateTitle: 'Latest staff update',
    update: 'The facilities team is arranging a replacement projector for the classroom.',
    timeline: ['Complaint submitted', 'Assigned to Facilities', 'Action in progress'],
    currentStep: 2,
  },
  {
    id: 'triage',
    label: 'Staff & HOD Triage',
    icon: Users,
    status: 'Under Review',
    statusTone: 'amber',
    department: 'Facilities',
    slaLabel: 'Time remaining',
    slaValue: '11 hours remaining',
    progress: '72%',
    updateTitle: 'Official staff reply',
    update: 'Action has been recorded. The department head can review the full case history.',
    timeline: ['Complaint submitted', 'Staff action recorded', 'HOD review available'],
    currentStep: 2,
  },
  {
    id: 'closure',
    label: 'Verified Closure & Appeals',
    icon: BadgeCheck,
    status: 'Resolved',
    statusTone: 'green',
    department: 'Facilities',
    slaLabel: 'Resolution record',
    slaValue: 'Closure recorded',
    progress: '100%',
    updateTitle: 'Resolution and appeal path',
    update: 'The outcome is on record. A student can request a review through the appeal flow.',
    timeline: ['Complaint submitted', 'Department action completed', 'Resolution recorded'],
    currentStep: 2,
  },
];

const sampleCases = [
  { code: 'CC-1042', title: 'Classroom projector not working', department: 'Facilities', status: 'In Progress', tone: 'blue' },
  { code: 'CC-1038', title: 'Library access card renewal', department: 'Library', status: 'Resolved', tone: 'green' },
  { code: 'CC-1031', title: 'Wi-Fi connection in hostel block', department: 'IT Services', status: 'Submitted', tone: 'slate' },
];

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
    title: 'Submit',
    description: 'Describe the issue, choose a department, and attach supporting details.',
    icon: FileText,
    diagramTitle: 'Describe the issue',
    diagramLineOne: 'Add a clear summary',
    diagramLineTwo: 'Attach supporting evidence',
  },
  {
    number: '02',
    title: 'Review & Assignment',
    description: 'The complaint moves to the responsible team with a visible review path.',
    icon: Building2,
    diagramTitle: 'Department routing',
    diagramLineOne: 'Assigned to campus staff',
    diagramLineTwo: 'HOD oversight available',
  },
  {
    number: '03',
    title: 'Resolution',
    description: 'Actions are recorded, and the student can review the outcome or appeal.',
    icon: CheckCircle2,
    diagramTitle: 'Resolution recorded',
    diagramLineOne: 'Review the official update',
    diagramLineTwo: 'Confirm or request review',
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

function PreviewWindow({ activeTab, portalPath }) {
  const { t } = useLanguage();
  const stage = showcaseTabs.find((tab) => tab.id === activeTab) || showcaseTabs[0];
  const progressWidth = stage.progress;

  return (
    <div className="mx-auto max-w-6xl rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-2 shadow-[0_24px_70px_-38px_rgba(10,25,47,0.26)] sm:p-3">
      <div role="tabpanel" id="campus-preview-panel" aria-live="polite" aria-labelledby={`preview-tab-${stage.id}`} className="overflow-hidden rounded-xl border border-[#E2E8F0] bg-white">
        <div className="flex min-h-[460px] sm:min-h-[430px]">
          <aside aria-label={t('Preview navigation')} className="flex w-12 shrink-0 flex-col items-center gap-3 bg-[#0A192F] py-4 sm:w-14 sm:gap-4 sm:py-5">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-white text-[#0A192F]"><Building2 aria-hidden="true" className="h-4 w-4" /></span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#2563EB] text-white"><Home aria-hidden="true" className="h-4 w-4" /></span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-300"><FileText aria-hidden="true" className="h-4 w-4" /></span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-300"><Bell aria-hidden="true" className="h-4 w-4" /></span>
            <span className="mt-auto flex h-8 w-8 items-center justify-center rounded-full border border-white/20 text-white"><GraduationCap aria-hidden="true" className="h-4 w-4" /></span>
          </aside>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E8F0] px-3 py-3 sm:px-5 sm:py-4">
              <div className="min-w-0">
                <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#64748B]">{t('Product preview')}</p>
                <h3 className="mt-0.5 truncate text-sm font-semibold text-[#0A192F] sm:text-base">{t('Student Grievance Tracker')}</h3>
              </div>
              <div className="flex items-center gap-2">
                <span className="hidden items-center gap-1.5 rounded-md border border-[#E2E8F0] px-2 py-1.5 text-[10px] text-[#64748B] sm:inline-flex"><Search aria-hidden="true" className="h-3 w-3" />{t('Search cases')}</span>
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#EFF6FF] text-[#2563EB]"><GraduationCap aria-hidden="true" className="h-4 w-4" /></span>
              </div>
            </div>

            <div className="grid min-w-0 md:grid-cols-[230px_minmax(0,1fr)]">
              <section aria-label={t('Sample cases')} className="min-w-0 border-b border-[#E2E8F0] p-3 md:border-b-0 md:border-r sm:p-4">
                <div className="mb-2 flex items-center justify-between gap-2">
                  <h4 className="text-xs font-semibold text-[#0A192F]">{t('My Grievances')}</h4>
                  <span className="text-[10px] text-[#64748B]">{t('Sample cases')}</span>
                </div>
                <div className="flex gap-2 overflow-x-auto pb-1 md:block md:space-y-2 md:overflow-visible md:pb-0">
                  {sampleCases.map((item, index) => (
                    <article key={item.code} className={`min-w-[168px] flex-1 rounded-lg border p-2.5 md:min-w-0 ${index === 0 ? 'border-blue-200 bg-[#EFF6FF]/60' : 'border-[#E2E8F0] bg-white'}`}>
                      <p className="font-mono text-[9px] font-medium text-[#64748B]">#{item.code}</p>
                      <p className="mt-1 line-clamp-2 text-[11px] font-semibold leading-4 text-[#0A192F]">{t(item.title)}</p>
                      <div className="mt-2 flex flex-wrap items-center justify-between gap-1.5">
                        <span className="text-[9px] text-[#64748B]">{t(item.department)}</span>
                        <StatusBadge status={item.status} tone={item.tone} />
                      </div>
                    </article>
                  ))}
                </div>
              </section>

              <section aria-label={t('Complaint details')} className="min-w-0 p-3 sm:p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-mono text-[10px] font-medium text-[#64748B]">#{sampleCases[0].code}</p>
                    <h4 className="mt-1 max-w-xl text-base font-bold leading-6 text-[#0A192F] sm:text-lg">{t(sampleCases[0].title)}</h4>
                  </div>
                  <StatusBadge status={stage.status} tone={stage.statusTone} />
                </div>

                <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
                  <div className="rounded-lg border border-[#E2E8F0] px-2.5 py-2"><p className="text-[9px] font-medium text-[#64748B]">{t('Department')}</p><p className="mt-1 truncate text-[11px] font-semibold text-[#0A192F]">{t(stage.department)}</p></div>
                  <div className="rounded-lg border border-[#E2E8F0] px-2.5 py-2"><p className="text-[9px] font-medium text-[#64748B]">{t('Priority')}</p><p className="mt-1 text-[11px] font-semibold text-[#0A192F]">{t('Normal')}</p></div>
                  <div className="col-span-2 rounded-lg border border-[#E2E8F0] px-2.5 py-2 sm:col-span-1"><p className="text-[9px] font-medium text-[#64748B]">{t(stage.slaLabel)}</p><p className="mt-1 truncate text-[11px] font-semibold text-[#0A192F]">{t(stage.slaValue)}</p></div>
                </div>

                <div className="mt-4 rounded-lg border border-[#E2E8F0] p-3">
                  <div className="flex items-center justify-between gap-2"><p className="text-[10px] font-semibold text-[#0A192F]">{t('SLA timeline')}</p><span className="text-[9px] font-medium text-[#64748B]">{t('Campus policy')}</span></div>
                  <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[#E2E8F0]"><div className="h-full rounded-full bg-[#2563EB]" style={{ width: progressWidth }} /></div>
                </div>

                <div className="mt-4 grid gap-4 sm:grid-cols-[minmax(0,1fr)_minmax(160px,0.8fr)]">
                  <div>
                    <div className="flex items-center gap-2"><MessageSquare aria-hidden="true" className="h-3.5 w-3.5 text-[#2563EB]" /><p className="text-[10px] font-semibold text-[#0A192F]">{t(stage.updateTitle)}</p></div>
                    <p className="mt-1.5 text-[10px] leading-4 text-[#475569]">{t(stage.update)}</p>
                  </div>
                  <div>
                    <p className="text-[10px] font-semibold text-[#0A192F]">{t('Case activity')}</p>
                    <ol className="mt-2 space-y-2">
                      {stage.timeline.map((entry, index) => (
                        <li key={entry} className="flex items-center gap-2 text-[9px] leading-4 text-[#475569]">
                          <span className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${index <= stage.currentStep ? 'border-blue-200 bg-[#EFF6FF] text-[#2563EB]' : 'border-[#E2E8F0] bg-white text-[#94A3B8]'}`}>{index <= stage.currentStep ? <Check aria-hidden="true" className="h-2.5 w-2.5" /> : <span className="h-1 w-1 rounded-full bg-current" />}</span>
                          {t(entry)}
                        </li>
                      ))}
                    </ol>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#E2E8F0] pt-3">
                  <span className="inline-flex items-center gap-1.5 text-[9px] text-[#64748B]"><LockKeyhole aria-hidden="true" className="h-3 w-3 text-[#2563EB]" />{t('Official case record')}</span>
                  <Link to={portalPath} className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#2563EB] hover:text-[#1D4ED8]">{t('View in portal')}<ArrowRight aria-hidden="true" className="h-3 w-3" /></Link>
                </div>
              </section>
            </div>
          </div>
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
  const [activeTab, setActiveTab] = useState('filing');
  const [openFaq, setOpenFaq] = useState(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const dashboardPath = getDashboardPath(user?.role);
  const portalPath = isAuthenticated ? dashboardPath : '/login';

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
        <section id="hero" className="scroll-mt-20 px-4 pb-12 pt-12 sm:px-6 sm:pb-16 sm:pt-16 lg:px-8 lg:pb-20 lg:pt-20">
          <div className="mx-auto max-w-4xl text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#2563EB] sm:text-sm">{t('01 · Campus Care')}</p>
            <h1 className={`mx-auto mt-5 max-w-4xl font-heading text-[2.35rem] font-bold tracking-[-0.055em] text-[#0A192F] min-[380px]:text-[2.7rem] sm:text-6xl lg:text-7xl ${lang === 'hi' ? 'leading-[1.2]' : 'leading-[1.02]'}`}>{t('Campus grievances, resolved on record.')}</h1>
            <p className="mx-auto mt-5 max-w-2xl text-sm leading-6 text-[#475569] sm:text-base sm:leading-7">{t('Report a campus issue, follow every update, and see how it was resolved—all in one clear place.')}</p>
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <Link to={portalPath} className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#0A192F] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#112240] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]">{t('Open Portal')}<ArrowRight aria-hidden="true" className="h-4 w-4" /></Link>
              {!isAuthenticated && <Link to="/register" className="inline-flex items-center justify-center rounded-lg border border-[#CBD5E1] bg-white px-5 py-3 text-sm font-semibold text-[#0A192F] transition-colors hover:bg-[#F8FAFC] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]">{t('Student Register')}</Link>}
            </div>
            <p className="mt-5 text-[11px] font-medium text-[#64748B] sm:text-xs">{t('OTP-Verified Access')} <span aria-hidden="true" className="mx-1.5 text-[#2563EB]">·</span> {t('SLA Tracking')} <span aria-hidden="true" className="mx-1.5 text-[#2563EB]">·</span> {t('Recorded Resolution')}</p>
          </div>

          <div className="mx-auto mt-10 max-w-6xl sm:mt-12">
            <div role="tablist" aria-label={t('Product preview steps')} className="grid grid-cols-2 border-x border-t border-[#E2E8F0] bg-white sm:grid-cols-4 sm:rounded-t-xl sm:overflow-hidden">
              {showcaseTabs.map(({ id, label, icon: Icon }) => (
                <button key={id} id={`preview-tab-${id}`} type="button" role="tab" aria-selected={activeTab === id} aria-controls="campus-preview-panel" onClick={() => setActiveTab(id)} className={`flex min-h-[58px] items-center gap-2 border-b border-r border-[#E2E8F0] border-t-2 px-2.5 py-2 text-left text-[10px] font-semibold transition-colors last:border-r-0 sm:min-h-[64px] sm:justify-center sm:px-3 sm:text-xs ${activeTab === id ? 'border-t-[#2563EB] bg-[#F8FAFC] text-[#0A192F]' : 'border-t-transparent bg-white text-[#64748B] hover:bg-[#F8FAFC] hover:text-[#0A192F]'}`}>
                  <Icon aria-hidden="true" className={`h-4 w-4 shrink-0 ${activeTab === id ? 'text-[#2563EB]' : 'text-[#64748B]'}`} />
                  <span>{t(label)}</span>
                </button>
              ))}
            </div>
            <PreviewWindow activeTab={activeTab} portalPath={portalPath} />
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

        <section id="how-it-works" className="scroll-mt-24 px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
          <div className="mx-auto max-w-6xl">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
              <div className="max-w-2xl"><p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#2563EB]">{t('03 · How it works')}</p><h2 className="mt-3 font-heading text-2xl font-bold tracking-[-0.04em] text-[#0A192F] sm:text-3xl">{t('A clear path from report to resolution')}</h2><p className="mt-2 text-sm leading-6 text-[#475569]">{t('Three steps keep each campus grievance moving and visible.')}</p></div>
              <Link to={portalPath} className="inline-flex w-fit items-center gap-2 rounded-lg bg-[#2563EB] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1D4ED8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A192F]">{t('Submit a Grievance')}<ArrowRight aria-hidden="true" className="h-4 w-4" /></Link>
            </div>

            <div className="mt-8 grid gap-4 md:grid-cols-3">
              {processSteps.map(({ number, title, description, icon: Icon, diagramTitle, diagramLineOne, diagramLineTwo }) => <article key={number} className="rounded-2xl border border-[#E2E8F0] bg-white p-4 sm:p-5"><div className="flex items-center justify-between"><span className="text-[10px] font-bold tracking-[0.14em] text-[#64748B]">{t('STEP')} {number}: {t(title)}</span><span className="flex h-9 w-9 items-center justify-center rounded-lg border border-blue-100 bg-[#EFF6FF] text-[#2563EB]"><Icon aria-hidden="true" className="h-4 w-4" /></span></div><p className="mt-3 min-h-12 text-xs leading-5 text-[#475569]">{t(description)}</p><div className="mt-4 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3"><p className="text-[10px] font-semibold text-[#0A192F]">{t(diagramTitle)}</p><div className="mt-2 space-y-2"><div className="flex items-center gap-2 rounded-md border border-[#E2E8F0] bg-white px-2.5 py-2 text-[10px] text-[#475569]"><Check aria-hidden="true" className="h-3 w-3 text-[#2563EB]" />{t(diagramLineOne)}</div><div className="flex items-center gap-2 rounded-md border border-[#E2E8F0] bg-white px-2.5 py-2 text-[10px] text-[#475569]"><span className="h-3 w-3 rounded-full border border-[#CBD5E1]" />{t(diagramLineTwo)}</div></div></div></article>)}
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
