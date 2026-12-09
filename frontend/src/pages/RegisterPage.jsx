import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { GoogleLogin } from '@react-oauth/google';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Mail,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';
import AuthShell from '../components/AuthShell';
import { useAuth } from '../context/AuthContext';
import {
  DEPARTMENTS,
  ROLE_LABELS,
  ROLES,
  getDashboardPath,
} from '../constants/campus';
import { getApiErrorMessage } from '../api/client';

const REGISTER_ROLES = [
  ROLES.STUDENT,
  ROLES.STAFF,
  ROLES.HOD,
  ROLES.ADMIN,
  ROLES.DIRECTOR,
];

const RESEND_COOLDOWN_SECONDS = 60;

export default function RegisterPage() {
  const { sendOtp, register, loginWithGoogle } = useAuth();
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [role, setRole] = useState(ROLES.STUDENT);
  const [department, setDepartment] = useState('CSE');

  const [otp, setOtp] = useState('');
  const [resendSeconds, setResendSeconds] = useState(0);
  const [otpInfo, setOtpInfo] = useState('');
  const [fallbackLogged, setFallbackLogged] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [resending, setResending] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (resendSeconds <= 0) return undefined;
    const timer = window.setInterval(() => {
      setResendSeconds((prev) => (prev > 1 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [resendSeconds]);

  const requestVerificationOtp = async () => {
    const data = await sendOtp({
      name: name.trim(),
      email: email.trim(),
      password,
      role,
    });
    setOtpInfo(
      data?.message || `Verification OTP sent to ${email.trim().toLowerCase()}.`
    );
    setFallbackLogged(Boolean(data?.fallbackLogged));
    setResendSeconds(RESEND_COOLDOWN_SECONDS);
  };

  const handleSendOtp = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await requestVerificationOtp();
      setOtp('');
      setStep(2);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to send verification OTP'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleResendOtp = async () => {
    if (resendSeconds > 0 || resending || submitting) return;
    setError('');
    setResending(true);
    try {
      await requestVerificationOtp();
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to resend verification OTP'));
    } finally {
      setResending(false);
    }
  };

  const handleVerifyAndRegister = async (e) => {
    e.preventDefault();
    setError('');

    const cleanOtp = otp.trim();
    if (!/^\d{6}$/.test(cleanOtp)) {
      setError('Please enter the 6-digit numeric verification code.');
      return;
    }

    setSubmitting(true);
    try {
      const user = await register({
        name: name.trim(),
        email: email.trim(),
        password,
        role,
        department: department || null,
        otp: cleanOtp,
      });
      navigate(getDashboardPath(user.role), { replace: true });
    } catch (err) {
      setError(getApiErrorMessage(err, 'OTP verification or registration failed'));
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
      headline="Create Your Verified Campus Care Account."
      description="Students register with verified email OTP or instant Google Sign-In to file grievances, upload evidence, and track every milestone."
      highlights={[
        '6-digit Gmail OTP verification prevents spoofed registrations',
        'Instant 1-click Google Sign-In with no separate OTP required',
        'Auto-generated complaint code, tracking secret, and recovery key',
      ]}
      pageTag="Account Registration"
    >
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#0F172A] text-white lg:hidden">
          <ShieldCheck className="h-5 w-5 text-blue-400" />
        </div>
        <div>
          <h1 className="font-heading text-xl font-bold text-slate-900">
            Register for Campus Care
          </h1>
          <p className="text-xs text-slate-500">
            Defaults to Student role · Choose role/dept for testing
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
            Or register with Email OTP
          </span>
        </div>
      </div>

      <div className="mb-4 grid grid-cols-2 gap-2 rounded-lg border border-slate-200 bg-slate-50 p-1">
        <div
          className={`flex items-center justify-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors ${
            step === 1
              ? 'bg-white text-slate-900 shadow-2xs'
              : 'text-emerald-700'
          }`}
        >
          <span className="tabular-nums inline-flex h-4 w-4 items-center justify-center rounded-full bg-slate-900 text-[10px] font-bold text-white">
            1
          </span>
          <span>Account Details</span>
        </div>
        <div
          className={`flex items-center justify-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors ${
            step === 2
              ? 'bg-white text-slate-900 shadow-2xs'
              : 'text-slate-400'
          }`}
        >
          <span
            className={`tabular-nums inline-flex h-4 w-4 items-center justify-center rounded-full text-[10px] font-bold ${
              step === 2
                ? 'bg-[#1D4ED8] text-white'
                : 'bg-slate-200 text-slate-600'
            }`}
          >
            2
          </span>
          <span>Verify OTP</span>
        </div>
      </div>

      {error ? (
        <div
          role="alert"
          className="mb-4 flex items-start gap-2.5 rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs font-medium text-rose-800"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
          <span>{error}</span>
        </div>
      ) : null}

      {step === 1 ? (
        <form onSubmit={handleSendOtp} className="space-y-4">
          <div>
            <label
              htmlFor="reg-name"
              className="block text-xs font-semibold uppercase tracking-wide text-slate-700"
            >
              Full Name
            </label>
            <input
              id="reg-name"
              type="text"
              required
              minLength={2}
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Priya Nair"
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#1D4ED8] focus:ring-2 focus:ring-blue-600/15 focus:outline-hidden"
            />
          </div>

          <div>
            <label
              htmlFor="reg-email"
              className="block text-xs font-semibold uppercase tracking-wide text-slate-700"
            >
              Email Address
            </label>
            <input
              id="reg-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@gmail.com or name@campuscare.edu"
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#1D4ED8] focus:ring-2 focus:ring-blue-600/15 focus:outline-hidden"
            />
          </div>

          <div>
            <label
              htmlFor="reg-password"
              className="block text-xs font-semibold uppercase tracking-wide text-slate-700"
            >
              Password
            </label>
            <div className="relative mt-1.5">
              <input
                id="reg-password"
                type={showPassword ? 'text' : 'password'}
                required
                minLength={6}
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                className="w-full rounded-lg border border-slate-300 bg-white py-2 pr-10 pl-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#1D4ED8] focus:ring-2 focus:ring-blue-600/15 focus:outline-hidden"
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

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="reg-role"
                className="block text-xs font-semibold uppercase tracking-wide text-slate-700"
              >
                Role
              </label>
              <select
                id="reg-role"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="ui-select mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#1D4ED8] focus:outline-hidden"
              >
                {REGISTER_ROLES.map((r) => (
                  <option key={r} value={r}>
                    {ROLE_LABELS[r]} ({r})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="reg-dept"
                className="block text-xs font-semibold uppercase tracking-wide text-slate-700"
              >
                Department
              </label>
              <select
                id="reg-dept"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="ui-select mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#1D4ED8] focus:outline-hidden"
              >
                <option value="">None / Central</option>
                {DEPARTMENTS.map((dept) => (
                  <option key={dept} value={dept}>
                    {dept}
                  </option>
                ))}
              </select>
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
                Sending Verification OTP...
              </>
            ) : (
              <>
                <Mail className="h-4 w-4" />
                Send Verification OTP
              </>
            )}
          </button>
        </form>
      ) : (
        <form onSubmit={handleVerifyAndRegister} className="space-y-4">
          <div
            className={`rounded-lg border p-3 text-xs ${
              fallbackLogged
                ? 'border-amber-200 bg-amber-50/80 text-amber-900'
                : 'border-emerald-200 bg-emerald-50/70 text-emerald-900'
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-start gap-2">
                <CheckCircle2
                  className={`mt-0.5 h-4 w-4 shrink-0 ${
                    fallbackLogged ? 'text-amber-600' : 'text-emerald-600'
                  }`}
                />
                <div>
                  <p className="font-semibold">
                    {fallbackLogged
                      ? 'Local Dev OTP Fallback Active'
                      : 'Verification Code Sent'}
                  </p>
                  <p className="mt-0.5 leading-relaxed opacity-90">
                    {otpInfo || `Enter the 6-digit code sent to ${email.trim()}.`}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setError('');
                  setStep(1);
                }}
                className="inline-flex shrink-0 items-center gap-1 rounded px-2 py-1 text-[11px] font-semibold underline hover:bg-white/60"
              >
                <ArrowLeft className="h-3 w-3" />
                Edit
              </button>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between">
              <label
                htmlFor="reg-otp"
                className="block text-xs font-semibold uppercase tracking-wide text-slate-700"
              >
                6-Digit Verification OTP
              </label>
              <span className="text-[11px] font-medium text-slate-500">
                Expires in 5 min
              </span>
            </div>
            <input
              id="reg-otp"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              required
              autoFocus
              value={otp}
              onChange={(e) =>
                setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))
              }
              placeholder="000000"
              className="tabular-nums mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-center font-mono text-2xl font-bold tracking-[0.45em] text-slate-900 placeholder:text-slate-300 focus:border-[#1D4ED8] focus:ring-2 focus:ring-blue-600/15 focus:outline-hidden"
            />
          </div>

          <button
            type="submit"
            disabled={submitting || otp.length !== 6}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#1D4ED8] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Verifying & Creating Account...
              </>
            ) : (
              <>
                <KeyRound className="h-4 w-4" />
                Verify & Create Account
              </>
            )}
          </button>

          <div className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs">
            <span className="text-slate-600">
              Didn&apos;t receive the code?
            </span>
            <button
              type="button"
              onClick={handleResendOtp}
              disabled={resendSeconds > 0 || resending || submitting}
              className="tabular-nums inline-flex items-center gap-1.5 font-semibold text-[#1D4ED8] transition-colors hover:text-blue-800 disabled:cursor-not-allowed disabled:text-slate-400"
            >
              {resending ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  Sending...
                </>
              ) : resendSeconds > 0 ? (
                <span>Resend OTP in {resendSeconds}s</span>
              ) : (
                <>
                  <RefreshCw className="h-3.5 w-3.5" />
                  Resend OTP
                </>
              )}
            </button>
          </div>
        </form>
      )}

      <p className="mt-6 border-t border-slate-200 pt-4 text-center text-xs text-slate-600">
        Already registered?{' '}
        <Link
          to="/login"
          className="font-semibold text-[#1D4ED8] hover:underline"
        >
          Sign in here
        </Link>
      </p>
    </AuthShell>
  );
}
