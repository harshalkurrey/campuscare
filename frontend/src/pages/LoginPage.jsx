import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, Eye, EyeOff, Loader2, Lock, Mail } from 'lucide-react';
import AuthSplitLayout from '../components/AuthSplitLayout';
import GoogleSignInButton from '../components/GoogleSignInButton';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { getDashboardPath } from '../constants/campus';
import { getApiErrorMessage } from '../api/client';

const INPUT_CLASS =
  'font-sans h-10.5 w-full rounded-xl border border-slate-200 bg-white text-sm font-medium text-slate-900 placeholder:text-slate-400 transition-colors hover:border-slate-300 focus:border-[#2563EB] focus:ring-4 focus:ring-[#2563EB]/10 focus:outline-hidden';

export default function LoginPage() {
  const { t } = useLanguage();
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
    <AuthSplitLayout panelLabel={t('Sign in to your account')}>
      <header className="text-center">
        <h1
          id="login-title"
          className="font-sans text-2xl font-bold tracking-tight text-[#0A192F] sm:text-[1.75rem]"
        >
          {t('Sign in to your account')}
        </h1>
        <p className="font-sans mt-1 text-xs font-medium text-slate-500 sm:text-sm">
          {t('Enter your credentials to access your Campus Care portal')}
        </p>
      </header>

      <div className="mt-4">
        <GoogleSignInButton
          onSuccess={handleGoogleSuccess}
          onError={() => setError('Google Sign-In failed')}
        />
      </div>

      <div className="my-3 flex items-center gap-3">
        <div className="h-px flex-1 bg-slate-200/80" />
        <span className="font-mono shrink-0 text-xs font-semibold tracking-wider text-slate-500">
          {t('OR CONTINUE WITH EMAIL')}
        </span>
        <div className="h-px flex-1 bg-slate-200/80" />
      </div>

      {error ? (
        <div
          role="alert"
          className="mb-3 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-2.5 text-xs font-medium text-rose-800"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
          <span>{t(error)}</span>
        </div>
      ) : null}

      <form onSubmit={handleSubmit} className="space-y-3.5">
        <div>
          <label
            htmlFor="login-email"
            className="font-sans block text-xs font-semibold text-slate-800 sm:text-sm"
          >
            {t('Email address')}
          </label>
          <div className="relative mt-1">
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
              className={`${INPUT_CLASS} pr-3.5 pl-10`}
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="login-password"
            className="font-sans block text-xs font-semibold text-slate-800 sm:text-sm"
          >
            {t('Password')}
          </label>
          <div className="relative mt-1">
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
              className={`${INPUT_CLASS} pr-11 pl-10`}
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={t(showPassword ? 'Hide password' : 'Show password')}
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
          className="font-sans flex h-10.5 w-full items-center justify-center gap-2 rounded-xl bg-[#0A192F] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1E293B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] disabled:cursor-not-allowed disabled:opacity-60"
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

      <p className="font-sans mt-4 border-t border-slate-200/80 pt-3.5 text-center text-xs font-medium text-slate-500 sm:text-sm">
        {t('New to Campus Care?')}{' '}
        <Link
          to="/register"
          className="font-semibold text-[#2563EB] hover:underline focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
        >
          {t('Create an account')}
        </Link>
      </p>
    </AuthSplitLayout>
  );
}
