import { TranslationText as Tx } from '../context/LanguageContext';
import { useLanguage } from '../context/LanguageContext';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
} from 'lucide-react';
import AuthShell from '../components/AuthShell';
import GoogleSignInButton from '../components/GoogleSignInButton';
import { useAuth } from '../context/AuthContext';
import { getDashboardPath } from '../constants/campus';
import { getApiErrorMessage } from '../api/client';

const INPUT_CLASS =
  'w-full rounded-lg border border-[#CBD5E1] bg-white py-2.5 text-sm text-[#0A192F] placeholder:text-[#94A3B8] transition-colors hover:border-[#94A3B8] focus:border-[#2563EB] focus:ring-2 focus:ring-blue-600/15 focus:outline-hidden';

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
    <AuthShell
      badge="Institutional Portal"
      title="Welcome back"
      subtitle="Sign in to your campus account."
    >
      <GoogleSignInButton
        onSuccess={handleGoogleSuccess}
        onError={() => setError('Google Sign-In failed')}
      />

      <div className="relative my-5">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-[#E2E8F0]" />
        </div>
        <div className="relative flex justify-center">
          <span className="bg-white px-2.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#64748B]"><Tx>
            Or continue with email
          </Tx></span>
        </div>
      </div>

      {error ? (
        <div
          role="alert"
          className="mb-4 flex items-start gap-2.5 rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs font-medium text-rose-800"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
          <span>{t(error)}</span>
        </div>
      ) : null}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label
            htmlFor="login-email"
            className="block text-xs font-semibold text-[#334155]"
          ><Tx>
            Email address
          </Tx></label>
          <div className="relative mt-1.5">
            <Mail
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-[#94A3B8]"
            />
            <input
              id="login-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={t('you@campus.edu')}
              className={`${INPUT_CLASS} pl-10 pr-3`}
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="login-password"
            className="block text-xs font-semibold text-[#334155]"
          ><Tx>
            Password
          </Tx></label>
          <div className="relative mt-1.5">
            <Lock
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-[#94A3B8]"
            />
            <input
              id="login-password"
              type={showPassword ? 'text' : 'password'}
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={t('Enter your password')}
              className={`${INPUT_CLASS} pl-10 pr-10`}
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={t(showPassword ? 'Hide password' : 'Show password')}
              className="absolute right-2.5 top-2 rounded-md p-1 text-[#64748B] transition-colors hover:bg-[#F8FAFC] hover:text-[#0A192F] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#2563EB]"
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
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#0A192F] px-4 py-2.5 text-sm font-semibold text-white transition-all duration-150 hover:-translate-y-px hover:bg-[#112240] hover:shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting ? (
            <>
              <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" /><Tx>
              Signing in...
            </Tx></>
          ) : (
            t('Sign in')
          )}
        </button>
      </form>

      <p className="mt-6 border-t border-[#E2E8F0] pt-4 text-center text-xs text-[#475569]">
        {t('New student?')}{' '}
        <Link
          to="/register"
          className="font-semibold text-[#2563EB] hover:underline focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
        ><Tx>
          Create a verified account
        </Tx></Link>
      </p>
    </AuthShell>
  );
}
