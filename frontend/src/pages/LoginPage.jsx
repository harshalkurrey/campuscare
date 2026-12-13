import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  Check,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
  Shuffle,
} from 'lucide-react';
import BrandLogo from '../components/BrandLogo';
import GoogleSignInButton from '../components/GoogleSignInButton';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { getDashboardPath } from '../constants/campus';
import { getApiErrorMessage } from '../api/client';

const PROGRESS_STEPS = [
  { key: 'Submitted', state: 'done' },
  { key: 'Reviewed', state: 'done' },
  { key: 'Assigned', state: 'active' },
  { key: 'Resolved', state: 'pending' },
];

export default function LoginPage() {
  const { t, lang, setLang } = useLanguage();
  const { login, loginWithGoogle } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const user = await login(email.trim(), password);
      navigate(getDashboardPath(user.role), { replace: true });
    } catch (err) {
      setError(getApiErrorMessage(err, 'Invalid email or password'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleSuccess = async (credentialResponse) => {
    if (!credentialResponse?.credential) {
      setError('Google Sign-In failed');
      return;
    }
    setError('');
    setSubmitting(true);
    try {
      const user = await loginWithGoogle({
        credential: credentialResponse.credential,
      });
      navigate(getDashboardPath(user.role), { replace: true });
    } catch (err) {
      setError(getApiErrorMessage(err, 'Google Sign-In failed'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="login-split-shell relative isolate flex min-h-screen flex-col justify-between overflow-x-clip bg-transparent px-4 py-5 text-[#0A192F] sm:px-6 lg:px-10">
      {/* Top Utility Bar */}
      <header className="mx-auto mb-4 flex w-full max-w-[1280px] items-center justify-between gap-3">
        <Link
          to="/"
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200/90 bg-white/95 px-4 py-2 text-sm font-semibold text-slate-800 shadow-xs backdrop-blur-sm transition-colors hover:text-[#0A192F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
        >
          <ArrowLeft aria-hidden="true" className="h-4 w-4" />
          <span>{t('Back to Home')}</span>
        </Link>

        <div
          role="group"
          aria-label={t('Language')}
          className="inline-flex shrink-0 items-center gap-1 rounded-full border border-slate-200/90 bg-white/95 px-2 py-1 text-xs font-semibold shadow-xs backdrop-blur-sm"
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

      {/* Wide Split-Screen SaaS Card */}
      <main className="my-auto flex w-full items-center justify-center py-2">
        <div className="mx-auto grid w-full max-w-[1180px] grid-cols-1 overflow-hidden rounded-2xl border border-slate-200/90 bg-white/95 shadow-[0_24px_60px_-15px_rgba(15,23,42,0.10)] backdrop-blur-md lg:grid-cols-12">
          {/* Left Showcase Panel */}
          <section
            aria-label={t('Campus Care Portal')}
            className="relative flex flex-col justify-between gap-6 overflow-hidden border-b border-slate-200/80 bg-gradient-to-br from-[#EEF5FF]/95 via-[#F5F9FF]/95 to-[#E1EDFF]/90 p-7 sm:p-9 lg:col-span-6 lg:border-r lg:border-b-0 lg:p-11"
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

            <div className="relative z-10 flex h-full flex-col justify-between gap-6">
              {/* Showcase Brand Header */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <Link
                  to="/"
                  className="inline-flex items-center gap-2.5 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2563EB]"
                >
                  <BrandLogo className="h-8 w-auto" />
                  <span className="font-sans text-lg font-bold tracking-tight text-[#0A192F]">
                    Campus Care
                  </span>
                </Link>
                <span className="font-mono text-xs font-semibold tracking-wider text-slate-600">
                  [ {t('CAMPUS CARE PORTAL')} ]
                </span>
              </div>

              {/* Hero Messaging */}
              <div>
                <h2 className="font-sans text-3xl leading-[1.12] font-bold tracking-tight text-[#0A192F] sm:text-4xl">
                  {t('Your Voice Deserves Transparent Action.')}
                </h2>
                <p className="font-sans mt-2.5 text-sm leading-relaxed font-medium text-slate-600 sm:text-base">
                  {t(
                    'One secure platform to report concerns, track updates, and connect with authorities.'
                  )}
                </p>
              </div>

              {/* Floating White Live Ticket Preview Card */}
              <article
                aria-label={t('Complaint details')}
                className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-sm"
              >
                <div className="flex flex-wrap items-center justify-between gap-2.5">
                  <span className="font-mono tabular-nums text-xs font-semibold text-slate-600">
                    {t('Complaint ID')}: CC-2026-108
                  </span>
                  <span className="font-mono inline-flex items-center gap-1.5 rounded-full bg-[#2563EB] px-3 py-1 text-[11px] font-semibold text-white">
                    <span
                      aria-hidden="true"
                      className="h-1.5 w-1.5 rounded-full bg-white"
                    />
                    {t('Assigned to HOD')}
                  </span>
                </div>

                <h3 className="font-sans mt-3 text-base font-bold text-[#0A192F]">
                  {t('Lab Equipment Issue')}
                </h3>
                <p className="font-sans mt-1 text-xs font-medium text-slate-500">
                  {t('Physics Lab 3 · workbench power supply failure')}
                </p>

                {/* 4-Step Cobalt Progress Tracker */}
                <div className="relative mt-5">
                  <div
                    aria-hidden="true"
                    className="absolute inset-x-[12.5%] top-3 h-0.5 bg-slate-200"
                  >
                    <div className="h-0.5 w-2/3 bg-[#2563EB]" />
                  </div>
                  <ol className="relative grid grid-cols-4 gap-1">
                    {PROGRESS_STEPS.map((step) => (
                      <li
                        key={step.key}
                        className="flex min-w-0 flex-col items-center gap-1.5 text-center"
                      >
                        {step.state === 'done' ? (
                          <span className="relative z-10 flex h-6 w-6 items-center justify-center rounded-full bg-[#2563EB] text-white shadow-xs">
                            <Check aria-hidden="true" className="h-3.5 w-3.5" />
                          </span>
                        ) : step.state === 'active' ? (
                          <span className="relative z-10 flex h-6 w-6 items-center justify-center rounded-full border-2 border-[#2563EB] bg-white shadow-xs">
                            <span className="h-2.5 w-2.5 rounded-full bg-[#2563EB]" />
                          </span>
                        ) : (
                          <span className="relative z-10 flex h-6 w-6 items-center justify-center rounded-full border border-slate-200 bg-white">
                            <span className="h-1.5 w-1.5 rounded-full bg-slate-300" />
                          </span>
                        )}
                        <span
                          className={`font-sans break-words text-[11px] leading-tight ${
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

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/80 pt-3 text-[11px]">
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

              {/* 2-Column Capability Cards */}
              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                <div className="rounded-xl border border-slate-200/85 bg-white/85 p-3.5 shadow-2xs backdrop-blur-xs">
                  <Shuffle
                    aria-hidden="true"
                    className="h-4 w-4 text-[#2563EB]"
                    strokeWidth={2}
                  />
                  <h4 className="font-sans mt-2 text-xs font-bold text-[#0A192F]">
                    {t('Direct HOD & Warden Routing')}
                  </h4>
                  <p className="font-sans mt-1 text-[11px] leading-relaxed font-medium text-slate-500">
                    {t(
                      'Concerns routed instantly to departmental heads and hostel wardens.'
                    )}
                  </p>
                </div>

                <div className="rounded-xl border border-slate-200/85 bg-white/85 p-3.5 shadow-2xs backdrop-blur-xs">
                  <ShieldCheck
                    aria-hidden="true"
                    className="h-4 w-4 text-[#2563EB]"
                    strokeWidth={2}
                  />
                  <h4 className="font-sans mt-2 text-xs font-bold text-[#0A192F]">
                    {t('Encrypted Student Identity')}
                  </h4>
                  <p className="font-sans mt-1 text-[11px] leading-relaxed font-medium text-slate-500">
                    {t(
                      'Submit issues securely with privacy-first confidentiality.'
                    )}
                  </p>
                </div>
              </div>

              {/* Bottom Official Pill */}
              <div>
                <span className="font-sans inline-flex items-center gap-2 rounded-full border border-slate-200/90 bg-white/90 px-3.5 py-1.5 text-xs font-semibold text-slate-700 shadow-2xs">
                  <Check aria-hidden="true" className="h-3.5 w-3.5 text-[#2563EB]" />
                  {t('Official University Grievance Platform')}
                </span>
              </div>
            </div>
          </section>

          {/* Right Login Form Panel */}
          <section
            aria-labelledby="login-title"
            className="flex flex-col justify-center bg-white p-7 sm:p-10 lg:col-span-6 lg:p-12"
          >
            <div className="mx-auto w-full max-w-[420px]">
              <header className="text-center">
                <h1
                  id="login-title"
                  className="font-sans text-2xl font-bold tracking-tight text-[#0A192F] sm:text-3xl"
                >
                  {t('Sign in to your account')}
                </h1>
                <p className="font-sans mt-1.5 text-sm font-medium text-slate-500">
                  {t('Enter your credentials to access your Campus Care portal')}
                </p>
              </header>

              {/* Google OAuth Button */}
              <div className="mt-6">
                <GoogleSignInButton
                  onSuccess={handleGoogleSuccess}
                  onError={() => setError('Google Sign-In failed')}
                />
              </div>

              <div className="my-5 flex items-center gap-3">
                <div className="h-px flex-1 bg-slate-200/80" />
                <span className="font-mono shrink-0 text-xs font-semibold tracking-wider text-slate-500">
                  {t('OR CONTINUE WITH EMAIL')}
                </span>
                <div className="h-px flex-1 bg-slate-200/80" />
              </div>

              {error ? (
                <div
                  role="alert"
                  className="mb-4 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-medium text-rose-800"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                  <span>{t(error)}</span>
                </div>
              ) : null}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label
                    htmlFor="login-email"
                    className="font-sans block text-sm font-semibold text-slate-800"
                  >
                    {t('Email address')}
                  </label>
                  <div className="relative mt-1.5">
                    <Mail
                      aria-hidden="true"
                      className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
                    />
                    <input
                      id="login-email"
                      type="email"
                      required
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder={t('you@campus.edu')}
                      className="font-sans h-11 w-full rounded-xl border border-slate-200 bg-white pr-3.5 pl-10 text-sm font-medium text-slate-900 transition-colors placeholder:text-slate-400 hover:border-slate-300 focus:border-[#2563EB] focus:ring-4 focus:ring-[#2563EB]/10 focus:outline-hidden"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="login-password"
                    className="font-sans block text-sm font-semibold text-slate-800"
                  >
                    {t('Password')}
                  </label>
                  <div className="relative mt-1.5">
                    <Lock
                      aria-hidden="true"
                      className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
                    />
                    <input
                      id="login-password"
                      type={showPassword ? 'text' : 'password'}
                      required
                      autoComplete="current-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder={t('Enter your password')}
                      className="font-sans h-11 w-full rounded-xl border border-slate-200 bg-white pr-11 pl-10 text-sm font-medium text-slate-900 transition-colors placeholder:text-slate-400 hover:border-slate-300 focus:border-[#2563EB] focus:ring-4 focus:ring-[#2563EB]/10 focus:outline-hidden"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={t(
                        showPassword ? 'Hide password' : 'Show password'
                      )}
                      className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-slate-100 hover:text-[#0A192F] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#2563EB]"
                    >
                      {showPassword ? (
                        <EyeOff aria-hidden="true" className="h-4 w-4" />
                      ) : (
                        <Eye aria-hidden="true" className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="font-sans flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#0A192F] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#1E293B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {submitting ? (
                    <>
                      <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />
                      <span>{t('Signing in...')}</span>
                    </>
                  ) : (
                    t('Sign in')
                  )}
                </button>
              </form>

              <p className="font-sans mt-6 border-t border-slate-200/80 pt-5 text-center text-sm font-medium text-slate-500">
                {t('New to Campus Care?')}{' '}
                <Link
                  to="/register"
                  className="font-semibold text-[#2563EB] hover:underline focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
                >
                  {t('Create an account')}
                </Link>
              </p>
            </div>
          </section>
        </div>
      </main>

      {/* Bottom spacer so flex-col justify-between keeps split card vertically centered */}
      <div aria-hidden="true" className="h-2" />
    </div>
  );
}
