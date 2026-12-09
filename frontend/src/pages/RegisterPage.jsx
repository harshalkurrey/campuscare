import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { GoogleLogin } from '@react-oauth/google';
import {
  AlertCircle,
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
  ROLES,
  getDashboardPath,
} from '../constants/campus';
import { getApiErrorMessage } from '../api/client';

const RESEND_COOLDOWN_SECONDS = 30;
const RFC_EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
const BLOCKED_FAKE_DOMAINS = new Set([
  'test.com',
  'example.com',
  'mailinator.com',
  'tempmail.com',
  'fake.com',
]);

function checkEmailValidity(rawEmail) {
  const normalized = String(rawEmail || '')
    .trim()
    .toLowerCase();

  if (!normalized) {
    return { valid: false, normalized: '', reason: '' };
  }

  if (normalized.includes('..') || !RFC_EMAIL_REGEX.test(normalized)) {
    return {
      valid: false,
      normalized,
      reason: 'Enter a valid email address (e.g., name@rungta.org or name@gmail.com).',
    };
  }

  const [localPart, domain] = normalized.split('@');
  if (
    !localPart ||
    localPart.startsWith('.') ||
    localPart.endsWith('.') ||
    !domain ||
    domain.startsWith('-') ||
    domain.endsWith('-') ||
    domain.startsWith('.') ||
    domain.endsWith('.')
  ) {
    return {
      valid: false,
      normalized,
      reason: 'Enter a valid email address.',
    };
  }

  for (const blocked of BLOCKED_FAKE_DOMAINS) {
    if (domain === blocked || domain.endsWith(`.${blocked}`)) {
      return {
        valid: false,
        normalized,
        reason: `Disposable/test domain "${blocked}" is not allowed.`,
      };
    }
  }

  return { valid: true, normalized, reason: '' };
}

export default function RegisterPage() {
  const { sendOtp, verifyOtp, register, loginWithGoogle } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [department, setDepartment] = useState('CSE');

  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otpSentForEmail, setOtpSentForEmail] = useState('');
  const [otpVerified, setOtpVerified] = useState(false);
  const [otpVerifiedForEmail, setOtpVerifiedForEmail] = useState('');
  const [devOtpHint, setDevOtpHint] = useState('');
  const [resendSeconds, setResendSeconds] = useState(0);

  const [sendingOtp, setSendingOtp] = useState(false);
  const [verifyingOtp, setVerifyingOtp] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const emailValidation = useMemo(() => checkEmailValidity(email), [email]);
  const emailIsVerified =
    otpVerified &&
    emailValidation.valid &&
    emailValidation.normalized === otpVerifiedForEmail;

  useEffect(() => {
    if (resendSeconds <= 0) return undefined;
    const timer = window.setInterval(() => {
      setResendSeconds((prev) => (prev > 1 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [resendSeconds]);

  const handleEmailChange = (value) => {
    setError('');
    setEmail(value);
    const nextNormalized = value.trim().toLowerCase();
    if (
      (otpSentForEmail && nextNormalized !== otpSentForEmail) ||
      (otpVerifiedForEmail && nextNormalized !== otpVerifiedForEmail)
    ) {
      setOtpSent(false);
      setOtpSentForEmail('');
      setOtp('');
      setOtpVerified(false);
      setOtpVerifiedForEmail('');
      setDevOtpHint('');
      setResendSeconds(0);
    }
  };

  const handleSendOtp = async () => {
    if (!emailValidation.valid || sendingOtp || submitting) {
      if (emailValidation.reason) {
        setError(emailValidation.reason);
      }
      return;
    }

    setError('');
    setSendingOtp(true);
    try {
      const data = await sendOtp({
        name: name.trim(),
        email: emailValidation.normalized,
      });
      setOtpSent(true);
      setOtpSentForEmail(emailValidation.normalized);
      setOtp('');
      setOtpVerified(false);
      setOtpVerifiedForEmail('');
      setDevOtpHint(data?.devOtp ? String(data.devOtp) : '');
      setResendSeconds(RESEND_COOLDOWN_SECONDS);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to send verification OTP'));
    } finally {
      setSendingOtp(false);
    }
  };

  const handleVerifyOtp = async () => {
    const cleanOtp = otp.trim();
    if (
      !otpSent ||
      emailValidation.normalized !== otpSentForEmail ||
      !/^\d{6}$/.test(cleanOtp) ||
      verifyingOtp ||
      submitting
    ) {
      if (!/^\d{6}$/.test(cleanOtp)) {
        setError('Please enter the 6-digit numeric OTP sent to your email.');
      }
      return;
    }

    setError('');
    setVerifyingOtp(true);
    try {
      await verifyOtp({ email: emailValidation.normalized, otp: cleanOtp });
      setOtpVerified(true);
      setOtpVerifiedForEmail(emailValidation.normalized);
    } catch (err) {
      setOtpVerified(false);
      setOtpVerifiedForEmail('');
      setError(getApiErrorMessage(err, 'Unable to verify this email OTP.'));
    } finally {
      setVerifyingOtp(false);
    }
  };

  const handleChangeVerifiedEmail = () => {
    setOtpVerified(false);
    setOtpVerifiedForEmail('');
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!emailValidation.valid) {
      setError(emailValidation.reason || 'Please enter a valid email address.');
      return;
    }

    if (
      !emailIsVerified ||
      emailValidation.normalized !== otpVerifiedForEmail ||
      emailValidation.normalized !== otpSentForEmail
    ) {
      setError('Please verify the OTP for this email before creating an account.');
      return;
    }

    setSubmitting(true);
    try {
      const user = await register({
        name: name.trim(),
        email: emailValidation.normalized,
        password,
        role: ROLES.STUDENT,
        department: department || null,
        otp: otp.trim(),
      });
      navigate(getDashboardPath(user.role), { replace: true });
    } catch (err) {
      setError(
        getApiErrorMessage(err, 'Verification failed or OTP has expired.')
      );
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

  const isSubmitReady =
    name.trim().length >= 2 &&
    emailValidation.valid &&
    password.length >= 6 &&
    emailIsVerified &&
    otpSent &&
    emailValidation.normalized === otpSentForEmail &&
    emailValidation.normalized === otpVerifiedForEmail &&
    /^\d{6}$/.test(otp) &&
    !submitting;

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
            Verify your institutional or personal email via 6-digit OTP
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

      {error ? (
        <div
          role="alert"
          className="mb-4 flex items-start gap-2.5 rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs font-medium text-rose-800"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
          <span>{error}</span>
        </div>
      ) : null}

      <form onSubmit={handleSubmit} className="space-y-4">
        {!emailIsVerified ? (
          <p className="-mb-2 text-[11px] text-slate-500">
            Verify your email to unlock the remaining sign-up fields.
          </p>
        ) : null}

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
            disabled={!emailIsVerified || submitting}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Harshal Kurrey"
            className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#1D4ED8] focus:ring-2 focus:ring-blue-600/15 focus:outline-hidden disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500"
          />
        </div>

        <div>
          <label
            htmlFor="reg-email"
            className="block text-xs font-semibold uppercase tracking-wide text-slate-700"
          >
            Email Address
          </label>
          <div className="mt-1.5 flex items-stretch gap-2">
            <input
              id="reg-email"
              type="email"
              required
              autoComplete="email"
              disabled={emailIsVerified || sendingOtp || verifyingOtp || submitting}
              value={email}
              onChange={(e) => handleEmailChange(e.target.value)}
              placeholder="name@rungta.org or you@gmail.com"
              className="min-w-0 flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#1D4ED8] focus:ring-2 focus:ring-blue-600/15 focus:outline-hidden disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500"
            />
            <button
              type="button"
              onClick={emailIsVerified ? handleChangeVerifiedEmail : handleSendOtp}
              disabled={
                submitting ||
                (!emailIsVerified &&
                  (!emailValidation.valid ||
                    sendingOtp ||
                    verifyingOtp ||
                    (otpSent && resendSeconds > 0)))
              }
              className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg border border-[#1D4ED8] bg-[#1D4ED8] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:border-slate-200 disabled:bg-slate-100 disabled:text-slate-400"
            >
              {emailIsVerified ? (
                'Change'
              ) : sendingOtp ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  Sending...
                </>
              ) : otpSent && resendSeconds > 0 ? (
                <span className="tabular-nums">Sent ({resendSeconds}s)</span>
              ) : (
                <>
                  <Mail className="h-3.5 w-3.5" />
                  Send OTP
                </>
              )}
            </button>
          </div>
          {email.trim() && !emailValidation.valid ? (
            <p className="mt-1 text-[11px] font-medium text-rose-600">
              {emailValidation.reason}
            </p>
          ) : null}
        </div>

        {otpSent ? (
          <div
            className={`space-y-3 rounded-xl border p-3.5 ${
              emailIsVerified
                ? 'border-emerald-200 bg-emerald-50/60'
                : 'border-slate-200 bg-slate-50/70'
            }`}
          >
            <div className="flex items-start gap-2 text-xs text-emerald-900">
              {emailIsVerified ? (
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
              ) : (
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-slate-500" />
              )}
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-slate-800">
                  6-digit verification code sent to {otpSentForEmail}
                </p>
                {devOtpHint ? (
                  <p className="mt-1 font-mono text-[11px] text-amber-800">
                    Local Dev OTP: <span className="font-bold">{devOtpHint}</span>
                  </p>
                ) : null}
              </div>
            </div>

            <div className="flex items-end gap-2">
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="reg-otp"
                    className="block text-[11px] font-semibold uppercase tracking-wide text-slate-700"
                  >
                    Enter 6-Digit OTP
                  </label>
                  <span className="text-[11px] font-medium text-slate-500">
                    Valid for 5 min
                  </span>
                </div>
                <input
                  id="reg-otp"
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={6}
                  required
                  disabled={emailIsVerified || submitting}
                  value={otp}
                  onChange={(e) => {
                    setOtp(e.target.value.replace(/\D/g, '').slice(0, 6));
                    if (otpVerified) {
                      setOtpVerified(false);
                      setOtpVerifiedForEmail('');
                    }
                  }}
                  placeholder="000000"
                  className="tabular-nums mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-center font-mono text-base font-bold tracking-[0.4em] text-slate-900 placeholder:text-slate-300 focus:border-[#1D4ED8] focus:ring-2 focus:ring-blue-600/15 focus:outline-hidden disabled:cursor-not-allowed disabled:bg-white disabled:text-slate-500"
                />
              </div>
              {emailIsVerified ? (
                <span className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-100 px-3 py-2 text-xs font-semibold text-emerald-800">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Email Verified
                </span>
              ) : (
                <button
                  type="button"
                  onClick={handleVerifyOtp}
                  disabled={!/^\d{6}$/.test(otp) || verifyingOtp || submitting}
                  className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg border border-[#1D4ED8] bg-white px-3 py-2 text-xs font-semibold text-[#1D4ED8] transition-colors hover:bg-blue-50 disabled:cursor-not-allowed disabled:border-slate-200 disabled:bg-slate-100 disabled:text-slate-400"
                >
                  {verifyingOtp ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      Checking...
                    </>
                  ) : (
                    'Verify OTP'
                  )}
                </button>
              )}
            </div>

            {!emailIsVerified ? (
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-600">
                  Didn&apos;t receive the code?
                </span>
                {resendSeconds > 0 ? (
                  <span className="tabular-nums font-medium text-slate-500">
                    Resend available in {resendSeconds}s
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={handleSendOtp}
                    disabled={sendingOtp || submitting || !emailValidation.valid}
                    className="inline-flex items-center gap-1 font-semibold text-[#1D4ED8] hover:underline disabled:cursor-not-allowed disabled:text-slate-400"
                  >
                    <RefreshCw className="h-3 w-3" />
                    Resend OTP
                  </button>
                )}
              </div>
            ) : null}
          </div>
        ) : null}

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
              disabled={!emailIsVerified || submitting}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 6 characters"
              className="w-full rounded-lg border border-slate-300 bg-white py-2 pr-10 pl-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#1D4ED8] focus:ring-2 focus:ring-blue-600/15 focus:outline-hidden disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              disabled={!emailIsVerified || submitting}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="absolute right-2.5 top-2 rounded p-0.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 disabled:cursor-not-allowed disabled:hover:bg-transparent disabled:hover:text-slate-400"
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>

        <div>
          <label
            htmlFor="reg-dept"
            className="block text-xs font-semibold uppercase tracking-wide text-slate-700"
          >
            Department (Student Cohort)
          </label>
          <select
            id="reg-dept"
            value={department}
            onChange={(e) => setDepartment(e.target.value)}
            disabled={!emailIsVerified || submitting}
            className="ui-select mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#1D4ED8] focus:outline-hidden disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500"
          >
            <option value="">None / Central</option>
            {DEPARTMENTS.map((dept) => (
              <option key={dept} value={dept}>
                {dept}
              </option>
            ))}
          </select>
        </div>

        <button
          type="submit"
          disabled={!isSubmitReady}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#0F172A] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Creating Account...
            </>
          ) : (
            <>
              <KeyRound className="h-4 w-4" />
              Create Account
            </>
          )}
        </button>
      </form>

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
