import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { GoogleLogin } from '@react-oauth/google';
import {
  AlertCircle,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import AuthShell from '../components/AuthShell';
import { useAuth } from '../context/AuthContext';
import { DEMO_ACCOUNTS, getDashboardPath } from '../constants/campus';
import { getApiErrorMessage } from '../api/client';

export default function LoginPage() {
  const { login, loginWithGoogle } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [selectedDemo, setSelectedDemo] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleDemoFill = (account) => {
    setEmail(account.email);
    setPassword('123456');
    setSelectedDemo(account.role);
    setError('');
  };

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
      headline="Structured Accountability Across Every Department."
      description="Sign in with your institutional email or Google account to file grievances, monitor SLA deadlines, exchange replies, and track resolutions."
      highlights={[
        '12 tracked lifecycle statuses with step-by-step audit timelines',
        'Private internal staff investigation notes hidden from students',
        'Sensitive identity protection and 14-day formal appeals',
      ]}
      pageTag="Institutional Sign In"
    >
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#0F172A] text-white lg:hidden">
          <ShieldCheck className="h-5 w-5 text-blue-400" />
        </div>
        <div>
          <h1 className="font-heading text-xl font-bold text-slate-900">
            Sign in to Campus Care
          </h1>
          <p className="text-xs text-slate-500">
            Access your role-scoped grievance dashboard
          </p>
        </div>
      </div>

      <div className="mt-5 flex w-full justify-center overflow-hidden">
        <GoogleLogin
          onSuccess={handleGoogleSuccess}
          onError={() => setError('Google Sign-In failed')}
          text="continue_with"
          theme="outline"
          size="large"
          shape="rectangular"
        />
      </div>

      <div className="relative my-5">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-slate-200" />
        </div>
        <div className="relative flex justify-center">
          <span className="bg-white px-2.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Or sign in with email
          </span>
        </div>
      </div>

      {/* Compact 1-click Demo Role Pills */}
      <div className="rounded-xl border border-slate-200 bg-slate-50/90 p-3.5">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700">
            <Sparkles className="h-3.5 w-3.5 text-[#1D4ED8]" />
            Quick Demo Accounts
          </span>
          <span className="tabular-nums font-mono text-[11px] text-slate-500">
            pass: 123456
          </span>
        </div>
        <div className="mt-2.5 grid grid-cols-3 gap-1.5 sm:grid-cols-5">
          {DEMO_ACCOUNTS.map((acc) => {
            const active = selectedDemo === acc.role;
            return (
              <button
                key={acc.role}
                type="button"
                onClick={() => handleDemoFill(acc)}
                className={`rounded-lg border px-2 py-1.5 text-xs font-semibold transition-all ${
                  active
                    ? 'border-[#0F172A] bg-[#0F172A] text-white ring-2 ring-slate-900/15'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-100'
                }`}
              >
                {acc.label}
              </button>
            );
          })}
        </div>
        <p className="mt-2 text-[11px] text-slate-500">
          {selectedDemo ? (
            <>
              Loaded{' '}
              <span className="font-mono font-semibold text-slate-900">
                {email}
              </span>{' '}
              ({selectedDemo}).
            </>
          ) : (
            'Click any role pill above to autofill demo credentials.'
          )}
        </p>
      </div>

      {error ? (
        <div
          role="alert"
          className="mt-4 flex items-start gap-2.5 rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs font-medium text-rose-800"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
          <span>{error}</span>
        </div>
      ) : null}

      <form onSubmit={handleSubmit} className="mt-4 space-y-4">
        <div>
          <label
            htmlFor="login-email"
            className="block text-xs font-semibold uppercase tracking-wide text-slate-700"
          >
            Institutional Email
          </label>
          <div className="relative mt-1.5">
            <Mail className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              id="login-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setSelectedDemo(null);
              }}
              placeholder="name@campuscare.edu"
              className="w-full rounded-lg border border-slate-300 bg-white py-2 pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#1D4ED8] focus:ring-2 focus:ring-blue-600/15 focus:outline-hidden"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="login-password"
            className="block text-xs font-semibold uppercase tracking-wide text-slate-700"
          >
            Password
          </label>
          <div className="relative mt-1.5">
            <Lock className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              id="login-password"
              type={showPassword ? 'text' : 'password'}
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              className="w-full rounded-lg border border-slate-300 bg-white py-2 pr-10 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#1D4ED8] focus:ring-2 focus:ring-blue-600/15 focus:outline-hidden"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="absolute right-2.5 top-2 rounded p-0.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#0F172A] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Signing in...
            </>
          ) : (
            'Sign In'
          )}
        </button>
      </form>

      <p className="mt-6 border-t border-slate-200 pt-4 text-center text-xs text-slate-600">
        New student or need a test account?{' '}
        <Link
          to="/register"
          className="font-semibold text-[#1D4ED8] hover:underline"
        >
          Create an account
        </Link>
      </p>
    </AuthShell>
  );
}
