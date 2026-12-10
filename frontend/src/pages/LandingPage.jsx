import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BadgeCheck,
  Clock3,
  History,
  LockKeyhole,
} from 'lucide-react';
import BrandLogo from '../components/BrandLogo';
import LanguageSwitcher from '../components/LanguageSwitcher';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { getDashboardPath } from '../constants/campus';

const previewCases = [
  { code: 'CC-1042', title: 'Classroom projector not working', department: 'Facilities', status: 'In Progress', sla: '18h left', tone: 'blue' },
  { code: 'CC-1038', title: 'Library access card renewal', department: 'Library', status: 'Resolved', sla: 'Closed on time', tone: 'green' },
  { code: 'CC-1031', title: 'Wi-Fi connection in hostel block', department: 'IT Services', status: 'In Progress', sla: '1d 4h left', tone: 'blue' },
];

const capabilities = [
  { icon: BadgeCheck, title: 'Accountable Routing', description: 'Every case reaches the right team.' },
  { icon: Clock3, title: 'Time-Bound SLAs', description: 'Deadlines stay visible from intake to closure.' },
  { icon: History, title: 'Verified Resolutions', description: 'Actions and outcomes stay on record.' },
];

function ProductPreview() {
  const { t } = useLanguage();

  return (
    <div className="relative isolate mx-auto w-full max-w-[600px] px-1 py-5 sm:px-5 sm:py-7 lg:px-0">
      <div aria-hidden="true" className="absolute inset-0 -z-10 opacity-70" style={{ backgroundImage: 'radial-gradient(#CBD5E1 0.8px, transparent 0.8px)', backgroundSize: '18px 18px', maskImage: 'linear-gradient(to bottom, transparent, black 14%, black 86%, transparent)' }} />
      <article className="overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white shadow-[0_20px_55px_-28px_rgba(10,25,47,0.24)]">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E8F0] px-4 py-4 sm:px-5">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#64748B]">{t('Campus Care Portal')}</p>
            <h2 className="mt-1 text-sm font-semibold text-[#0A192F] sm:text-base">{t('Student Grievance Tracker')}</h2>
          </div>
          <span className="inline-flex items-center gap-2 rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-1.5 text-[11px] font-medium text-[#475569]">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />{t('Live case view')}
          </span>
        </header>

        <div className="divide-y divide-[#E2E8F0]">
          {previewCases.map((item) => (
            <div key={item.code} className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-2 px-4 py-3.5 sm:flex-nowrap sm:px-5">
              <div className="min-w-0 flex-1 basis-[60%]">
                <p className="font-mono text-[10px] font-medium text-[#64748B]">#{item.code}</p>
                <p className="mt-0.5 truncate text-xs font-semibold text-[#0A192F] sm:text-sm">{t(item.title)}</p>
              </div>
              <span className="rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-2 py-1 text-[10px] font-medium text-[#475569]">{t(item.department)}</span>
              <div className="ml-auto flex shrink-0 flex-col items-end gap-1">
                <span className={`rounded-md border px-2 py-0.5 text-[10px] font-semibold ${item.tone === 'green' ? 'border-emerald-200 bg-emerald-50 text-emerald-800' : 'border-blue-200 bg-[#EFF6FF] text-[#1D4ED8]'}`}>{t(item.status)}</span>
                <span className="text-[10px] tabular-nums text-[#64748B]">{t(item.sla)}</span>
              </div>
            </div>
          ))}
        </div>

        <div className="border-t border-[#E2E8F0] bg-[#F8FAFC] px-4 py-3.5 sm:px-5">
          <div className="flex items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-2">
              <LockKeyhole className="h-3.5 w-3.5 shrink-0 text-[#2563EB]" />
              <p className="truncate text-[11px] font-semibold text-[#0A192F]">{t('Latest authority remark')}</p>
            </div>
            <span className="shrink-0 text-[10px] text-[#64748B]">{t('Today')}</span>
          </div>
          <p className="mt-1 pl-[22px] text-[11px] leading-5 text-[#475569]">{t('Replacement part requested; facilities team is tracking delivery.')}</p>
        </div>
      </article>

    </div>
  );
}

function CapabilityStrip() {
  const { t } = useLanguage();
  return (
    <section className="border-y border-[#E2E8F0] bg-[#F8FAFC] px-4 sm:px-6 lg:px-8">
      <ul className="mx-auto grid max-w-6xl grid-cols-1 divide-y divide-[#E2E8F0] min-[480px]:grid-cols-3 min-[480px]:divide-x min-[480px]:divide-y-0">
        {capabilities.map(({ icon: Icon, title, description }) => (
          <li key={title} className="flex min-w-0 items-center gap-3 py-3 min-[480px]:px-3 min-[480px]:py-4 sm:px-5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-blue-100 bg-[#EFF6FF] text-[#2563EB]"><Icon aria-hidden="true" className="h-4 w-4" strokeWidth={1.8} /></span>
            <span className="min-w-0"><span className="block text-xs font-semibold text-[#0A192F]">{t(title)}</span><span className="mt-0.5 block text-[11px] leading-4 text-[#64748B]">{t(description)}</span></span>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default function LandingPage() {
  const { user, isAuthenticated } = useAuth();
  const { lang, t } = useLanguage();
  const dashboardPath = getDashboardPath(user?.role);
  const portalPath = isAuthenticated ? dashboardPath : '/login';

  return (
    <div className="min-h-screen overflow-x-clip bg-white text-[#0A192F]">
      <header className="sticky top-0 z-30 border-b border-[#E2E8F0] bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <Link to="/" aria-label={t('Campus Care home')} className="inline-flex shrink-0 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2563EB]"><BrandLogo className="h-9 w-auto sm:h-10" /></Link>
          <div className="ml-auto flex shrink-0 items-center gap-2 sm:gap-3">
            <LanguageSwitcher />
            {isAuthenticated ? (
              <Link to={dashboardPath} className="inline-flex items-center gap-1.5 rounded-lg bg-[#0A192F] px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#112240] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] sm:px-4 sm:text-sm">{t('Portal')}<ArrowRight className="h-4 w-4" /></Link>
            ) : <>
              <Link to="/login" className="rounded-lg px-2.5 py-2 text-xs font-semibold text-[#475569] transition-colors hover:bg-[#F8FAFC] hover:text-[#0A192F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] sm:px-3 sm:text-sm">{t('Sign In')}</Link>
              <Link to="/register" className="whitespace-nowrap rounded-lg bg-[#0A192F] px-2.5 py-2 text-[11px] font-semibold text-white transition-colors hover:bg-[#112240] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] min-[400px]:px-3 min-[400px]:text-xs sm:px-4 sm:text-sm"><span className="min-[400px]:hidden">{t('Register')}</span><span className="hidden min-[400px]:inline">{t('Student Register')}</span></Link>
            </>}
          </div>
        </div>
      </header>

      <main>
        <section className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-5 px-4 py-10 sm:px-6 sm:py-14 lg:grid-cols-12 lg:gap-8 lg:px-8 lg:py-16">
          <div className="lg:col-span-6">
            <p className="inline-flex items-center gap-2 text-xs font-semibold text-[#2563EB] sm:text-sm"><span className="h-px w-6 bg-[#2563EB]" />{t('A clearer path from report to resolution')}</p>
            <h1 className={`mt-5 max-w-2xl font-heading text-[2.55rem] font-bold tracking-[-0.055em] text-[#0A192F] min-[380px]:text-[2.8rem] sm:text-6xl lg:text-[3.65rem] ${lang === 'hi' ? 'leading-[1.22]' : 'leading-[1.04]'}`}>{t('Campus grievances, resolved on record.')}</h1>
            <p className="mt-5 max-w-xl text-base leading-7 text-[#475569] sm:text-lg">{t('Every report has a clear path to resolution.')}</p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link to={portalPath} className="inline-flex items-center gap-2 rounded-lg bg-[#0A192F] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#112240] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]">{t('Open Portal')}<ArrowRight className="h-4 w-4" /></Link>
              {!isAuthenticated && <Link to="/register" className="inline-flex items-center rounded-lg border border-[#E2E8F0] bg-white px-5 py-3 text-sm font-semibold text-[#0A192F] transition-colors hover:bg-[#F8FAFC] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]">{t('Student Register')}</Link>}
            </div>
            <ul className="mt-6 flex flex-wrap gap-x-4 gap-y-2 text-[11px] font-medium text-[#64748B] sm:text-xs">
              {[t('OTP-Verified'), t('Automated SLA'), t('Full Audit Trail')].map((item) => <li key={item} className="inline-flex items-center gap-1.5"><span className="h-1 w-1 rounded-full bg-[#2563EB]" />{item}</li>)}
            </ul>
          </div>
          <div className="lg:col-span-6"><ProductPreview /></div>
        </section>

        <CapabilityStrip />

        <section className="px-4 pb-10 sm:px-6 sm:pb-14 lg:px-8">
          <div className="relative mx-auto flex max-w-6xl flex-col gap-6 overflow-hidden rounded-2xl bg-[#0A192F] px-6 py-8 text-white sm:px-9 sm:py-10 lg:flex-row lg:items-center lg:justify-between lg:px-12">
            <div className="pointer-events-none absolute -right-16 -top-28 h-64 w-64 rounded-full bg-[#2563EB]/20 blur-3xl" />
            <div className="relative max-w-2xl">
              <p className="text-xs font-semibold text-blue-200">Campus Care</p>
              <h2 className="mt-2 text-2xl font-bold leading-tight tracking-[-0.04em] sm:text-3xl">{t('Ready to bring transparent accountability to your campus?')}</h2>
            </div>
            <div className="relative flex shrink-0 flex-wrap items-center gap-3">
              <Link to={portalPath} className="inline-flex items-center gap-2 rounded-lg bg-white px-4 py-2.5 text-sm font-semibold text-[#0A192F] transition-colors hover:bg-[#F8FAFC] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">{t('Open Portal')}<ArrowRight className="h-4 w-4" /></Link>
              {!isAuthenticated && <Link to="/register" className="inline-flex items-center rounded-lg border border-white/35 bg-white/5 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">{t('Student Register')}</Link>}
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-[#E2E8F0] bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-5 sm:px-6 lg:px-8">
          <Link to="/" aria-label={t('Campus Care home')} className="inline-flex w-fit shrink-0 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2563EB]"><BrandLogo className="h-9 w-auto" /></Link>
          <p className="text-right text-xs text-[#64748B]">&copy; {new Date().getFullYear()} Campus Care</p>
        </div>
      </footer>
    </div>
  );
}
