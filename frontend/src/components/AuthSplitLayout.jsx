import { ArrowLeft, Check, ShieldCheck, Shuffle } from 'lucide-react';
import { Link } from 'react-router-dom';
import BrandLogo from './BrandLogo';
import { useLanguage } from '../context/LanguageContext';

const PROGRESS_STEPS = [
  { key: 'Submitted', state: 'done' },
  { key: 'Reviewed', state: 'done' },
  { key: 'Assigned', state: 'active' },
  { key: 'Resolved', state: 'pending' },
];

export default function AuthSplitLayout({ panelLabel, children }) {
  const { t, lang, setLang } = useLanguage();

  return (
    <div className="login-split-shell relative isolate flex min-h-screen flex-col justify-center overflow-x-hidden bg-transparent px-4 py-2.5 text-[#0A192F] sm:px-6 lg:h-screen lg:max-h-screen lg:overflow-hidden lg:px-8 lg:py-3">
      {/* Top Utility Bar */}
      <header className="mx-auto mb-2 flex w-full max-w-[1160px] shrink-0 items-center justify-between gap-3">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300/90 bg-white/95 px-3.5 py-1.5 text-sm font-semibold text-slate-800 shadow-xs backdrop-blur-sm transition-colors hover:border-slate-400 hover:text-[#0A192F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
        >
          <ArrowLeft aria-hidden="true" className="h-4 w-4" />
          <span>{t('Back to Home')}</span>
        </Link>

        <div
          role="group"
          aria-label={t('Language')}
          className="inline-flex shrink-0 items-center gap-1 rounded-full border border-slate-300/90 bg-white/95 px-2 py-1 text-xs font-semibold shadow-xs backdrop-blur-sm"
        >
          <button
            type="button"
            aria-pressed={lang === 'en'}
            onClick={() => setLang('en')}
            className={`rounded-full px-2.5 py-0.5 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] ${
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
            className={`rounded-full px-2.5 py-0.5 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] ${
              lang === 'hi'
                ? 'bg-[#EFF6FF] text-[#2563EB]'
                : 'text-[#64748B] hover:text-[#0A192F]'
            }`}
          >
            &#2361;&#2367;&#2306;
          </button>
        </div>
      </header>

      {/* Identical Wide Split Rectangle with Crisp Stroke Border */}
      <main className="mx-auto grid w-full max-w-[1160px] grid-cols-1 overflow-hidden rounded-2xl border-[1.5px] border-slate-300/95 bg-white/95 shadow-[0_22px_55px_-15px_rgba(15,23,42,0.12)] ring-1 ring-slate-900/[0.04] backdrop-blur-md lg:h-[min(595px,calc(100vh-4.25rem))] lg:grid-cols-12">
        {/* Left Ice-Blue Showcase Panel */}
        <section
          aria-label={t('Campus Care Portal')}
          className="relative flex min-w-0 flex-col justify-between overflow-hidden border-b border-slate-300/85 bg-gradient-to-br from-[#EEF5FF]/95 via-[#F5F9FF]/95 to-[#E1EDFF]/90 p-5 sm:p-6 lg:col-span-6 lg:h-full lg:border-r lg:border-b-0 lg:border-slate-300/85 lg:px-7 lg:py-5"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              backgroundImage:
                'linear-gradient(to right, rgba(37, 99, 235, 0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(37, 99, 235, 0.06) 1px, transparent 1px)',
              backgroundSize: '32px 32px',
            }}
          />

          <div className="relative z-10 flex h-full flex-col justify-between gap-2.5">
            {/* Showcase Brand Header */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Link
                to="/"
                className="inline-flex items-center gap-2 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2563EB]"
              >
                <BrandLogo className="h-7 w-auto" />
                <span className="font-heading text-base font-bold tracking-tight text-[#0A192F] sm:text-lg">
                  Campus Care
                </span>
              </Link>
              <span className="font-mono text-xs font-semibold tracking-wider text-slate-600">
                [ {t('CAMPUS CARE PORTAL')} ]
              </span>
            </div>

            {/* Compact Hero Messaging */}
            <div>
              <h2 className="font-heading text-2xl leading-[1.1] font-bold tracking-tight text-[#0A192F] lg:text-[1.8rem]">
                {t('Your Voice Deserves Transparent Action.')}
              </h2>
              <p className="font-sans mt-1 text-xs leading-snug font-medium text-slate-600 sm:text-sm">
                {t(
                  'One secure platform to report concerns, track updates, and connect with authorities.'
                )}
              </p>
            </div>

            {/* Compact Live Ticket Preview Card */}
            <article
              aria-label={t('Complaint details')}
              className="rounded-xl border border-slate-200/95 bg-white p-3.5 shadow-2xs"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono tabular-nums text-xs font-semibold text-slate-600">
                  {t('Complaint ID')}: CC-2026-108
                </span>
                <span className="font-mono inline-flex items-center gap-1.5 rounded-full bg-[#2563EB] px-2.5 py-0.5 text-xs font-semibold text-white">
                  <span
                    aria-hidden="true"
                    className="h-1.5 w-1.5 rounded-full bg-white"
                  />
                  {t('Assigned to HOD')}
                </span>
              </div>

              <h3 className="font-heading mt-1.5 text-base font-bold tracking-tight text-[#0A192F]">
                {t('Lab Equipment Issue')}
              </h3>
              <p className="font-sans mt-0.5 text-xs font-medium text-slate-500">
                {t('Physics Lab 3 · workbench power supply failure')}
              </p>

              {/* Compact 4-Step Cobalt Progress Tracker */}
              <div className="relative mt-2.5">
                <div
                  aria-hidden="true"
                  className="absolute inset-x-[12.5%] top-[10px] h-0.5 bg-slate-200"
                >
                  <div className="h-0.5 w-2/3 bg-[#2563EB]" />
                </div>
                <ol className="relative grid grid-cols-4 gap-1">
                  {PROGRESS_STEPS.map((step) => (
                    <li
                      key={step.key}
                      className="flex min-w-0 flex-col items-center gap-1 text-center"
                    >
                      {step.state === 'done' ? (
                        <span className="relative z-10 flex h-5 w-5 items-center justify-center rounded-full bg-[#2563EB] text-white shadow-xs">
                          <Check aria-hidden="true" className="h-3 w-3" />
                        </span>
                      ) : step.state === 'active' ? (
                        <span className="relative z-10 flex h-5 w-5 items-center justify-center rounded-full border-2 border-[#2563EB] bg-white shadow-xs">
                          <span className="h-2 w-2 rounded-full bg-[#2563EB]" />
                        </span>
                      ) : (
                        <span className="relative z-10 flex h-5 w-5 items-center justify-center rounded-full border border-slate-200 bg-white">
                          <span className="h-1.5 w-1.5 rounded-full bg-slate-300" />
                        </span>
                      )}
                      <span
                        className={`font-sans break-words text-xs leading-tight ${
                          step.state === 'active'
                            ? 'font-bold text-[#0A192F]'
                            : step.state === 'done'
                              ? 'font-semibold text-slate-700'
                              : 'font-medium text-slate-500'
                        }`}
                      >
                        {t(step.key)}
                      </span>
                    </li>
                  ))}
                </ol>
              </div>

              <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/80 pt-2 text-xs">
                <span className="font-sans font-medium text-slate-600">
                  <strong className="font-semibold text-slate-800">
                    {t('Assigned')}:
                  </strong>{' '}
                  {t('HOD – Computer Science')}
                </span>
                <span className="font-mono tabular-nums font-medium text-slate-500">
                  {t('Last update: 10 Dec 2026 · 11:40 AM')}
                </span>
              </div>
            </article>

            {/* Compact 2-Column Feature Cards */}
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <div className="rounded-xl border border-slate-200/90 bg-white/85 p-2.5 shadow-2xs backdrop-blur-xs">
                <div className="flex items-center gap-1.5">
                  <Shuffle
                    aria-hidden="true"
                    className="h-3.5 w-3.5 shrink-0 text-[#2563EB]"
                    strokeWidth={2}
                  />
                  <h4 className="font-heading text-xs font-bold text-[#0A192F] sm:text-sm">
                    {t('Direct HOD & Warden Routing')}
                  </h4>
                </div>
                <p className="font-sans mt-1 line-clamp-2 text-xs leading-snug font-medium text-slate-500">
                  {t(
                    'Concerns routed instantly to departmental heads and hostel wardens.'
                  )}
                </p>
              </div>

              <div className="rounded-xl border border-slate-200/90 bg-white/85 p-2.5 shadow-2xs backdrop-blur-xs">
                <div className="flex items-center gap-1.5">
                  <ShieldCheck
                    aria-hidden="true"
                    className="h-3.5 w-3.5 shrink-0 text-[#2563EB]"
                    strokeWidth={2}
                  />
                  <h4 className="font-heading text-xs font-bold text-[#0A192F] sm:text-sm">
                    {t('Encrypted Student Identity')}
                  </h4>
                </div>
                <p className="font-sans mt-1 line-clamp-2 text-xs leading-snug font-medium text-slate-500">
                  {t(
                    'Submit issues securely with privacy-first confidentiality.'
                  )}
                </p>
              </div>
            </div>

            {/* Compact Bottom Official Pill */}
            <div>
              <span className="font-sans inline-flex w-fit items-center gap-2 rounded-lg border border-slate-200/95 bg-white/95 px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-2xs">
                <Check aria-hidden="true" className="h-3.5 w-3.5 text-[#2563EB]" />
                {t('Official University Grievance Platform')}
              </span>
            </div>
          </div>
        </section>

        {/* Right Form Panel (Equal Height, Zero Scroll on Desktop) */}
        <section
          aria-label={panelLabel}
          className="flex min-w-0 flex-col justify-center overflow-hidden bg-white p-5 sm:p-7 lg:col-span-6 lg:h-full lg:px-9 lg:py-5"
        >
          <div className="mx-auto w-full max-w-[420px]">{children}</div>
        </section>
      </main>
    </div>
  );
}
