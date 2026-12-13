import { TranslationText as Tx, useLanguage } from '../context/LanguageContext';
import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  Building2,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Lock,
  Mail,
  RefreshCw,
  UserRound,
} from 'lucide-react';
import AuthSplitLayout from '../components/AuthSplitLayout';
import GoogleSignInButton from '../components/GoogleSignInButton';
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
const INPUT_CLASS =
  'font-sans h-10 w-full rounded-xl border border-slate-200 bg-white text-sm font-medium text-slate-900 placeholder:text-slate-400 transition-colors hover:border-slate-300 focus:border-[#2563EB] focus:ring-4 focus:ring-[#2563EB]/10 focus:outline-hidden disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-500';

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
      reason:
        'Enter a valid email address (e.g., name@rungta.org or name@gmail.com).',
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
  const { t } = useLanguage();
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
    <AuthSplitLayout panelLabel={t('Create your account')}>
      <header className="text-center">
        <h1
          id="register-title"
          className="font-sans text-2xl font-bold tracking-tight text-[#0A192F] sm:text-[1.75rem]"
        >
          {t('Create your account')}
        </h1>
        <p className="font-sans mt-1 text-xs font-medium text-slate-500 sm:text-sm">
          {t('Verify your email to get started.')}
        </p>
      </header>

      <div className="mt-3.5">
        <GoogleSignInButton
          onSuccess={handleGoogleSuccess}
          onError={() => setError('Google Sign-In failed')}
        />
      </div>

      <div className="my-2.5 flex items-center gap-3">
        <div className="h-px flex-1 bg-slate-200/80" />
        <span className="font-mono shrink-0 text-xs font-semibold tracking-wider text-slate-500">
          {t('OR CONTINUE WITH EMAIL')}
        </span>
        <div className="h-px flex-1 bg-slate-200/80" />
      </div>

      {error ? (
        <div
          role="alert"
          className="mb-2.5 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-2.5 text-xs font-medium text-rose-800"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
          <span>{t(error)}</span>
        </div>
      ) : null}

      <form onSubmit={handleSubmit} className="space-y-2.5">
        <div>
          <label
            htmlFor="reg-email"
            className="font-sans block text-xs font-semibold text-slate-800 sm:text-sm"
          >
            <Tx>Email address</Tx>
          </label>
          <div className="mt-1 flex flex-col gap-2 sm:flex-row sm:items-center">
            <div className="relative min-w-0 flex-1">
              <Mail
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
              />
              <input
                id="reg-email"
                type="email"
                required
                autoComplete="email"
                disabled={
                  emailIsVerified || sendingOtp || verifyingOtp || submitting
                }
                value={email}
                onChange={(e) => handleEmailChange(e.target.value)}
                placeholder={t('you@campus.edu')}
                className={`${INPUT_CLASS} pr-3 pl-10`}
              />
            </div>

            <button
              type="button"
              onClick={
                emailIsVerified ? handleChangeVerifiedEmail : handleSendOtp
              }
              disabled={
                submitting ||
                (emailIsVerified
                  ? false
                  : otpSent ||
                    !emailValidation.valid ||
                    sendingOtp ||
                    verifyingOtp)
              }
              className="font-sans inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-semibold text-[#0A192F] transition-colors hover:border-slate-300 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-400"
            >
              {emailIsVerified ? (
                t('Change')
              ) : sendingOtp ? (
                <>
                  <Loader2 aria-hidden="true" className="h-3.5 w-3.5 animate-spin" />
                  <Tx>Sending...</Tx>
                </>
              ) : otpSent ? (
                <span className="font-mono tabular-nums">
                  {resendSeconds > 0
                    ? t('Sent ({count}s)', { count: resendSeconds })
                    : t('Code sent')}
                </span>
              ) : (
                <>
                  <Mail aria-hidden="true" className="h-3.5 w-3.5" />
                  <Tx>Send OTP</Tx>
                </>
              )}
            </button>
          </div>
          {email.trim() && !emailValidation.valid ? (
            <p className="mt-1 text-[11px] font-medium text-rose-600">
              {t(emailValidation.reason)}
            </p>
          ) : null}
        </div>

        {otpSent ? (
          <div
            className={`space-y-1.5 rounded-xl border p-2.5 ${
              emailIsVerified
                ? 'border-emerald-200 bg-emerald-50/50'
                : 'border-slate-200 bg-[#F8FAFC]'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
              <span
                role="status"
                className="inline-flex min-w-0 items-center gap-1.5 font-semibold text-slate-700"
              >
                {emailIsVerified ? (
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                ) : (
                  <Mail className="h-3.5 w-3.5 shrink-0 text-slate-500" />
                )}
                <span className="truncate">
                  {emailIsVerified
                    ? t('Email verified')
                    : t('Code sent to {email}', { email: otpSentForEmail })}
                </span>
              </span>
              {devOtpHint ? (
                <span className="font-mono text-[10px] text-amber-800">
                  <Tx>Local Dev OTP: </Tx>
                  <strong className="font-bold">{devOtpHint}</strong>
                </span>
              ) : !emailIsVerified ? (
                <span className="font-mono tabular-nums text-[10px] font-medium text-slate-500">
                  <Tx>Valid for 5 min</Tx>
                </span>
              ) : null}
            </div>

            <div className="flex flex-wrap items-center gap-2">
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
                aria-label={t('6-digit verification code')}
                className="font-mono tabular-nums h-9 min-w-[120px] flex-1 rounded-lg border border-slate-200 bg-white px-2.5 text-center text-sm font-semibold tracking-[0.3em] text-[#0A192F] transition-colors placeholder:text-slate-300 hover:border-slate-300 focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15 focus:outline-hidden disabled:cursor-not-allowed disabled:bg-white disabled:text-slate-500"
              />
              {emailIsVerified ? (
                <span className="font-mono inline-flex h-9 shrink-0 items-center justify-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 text-xs font-semibold text-emerald-800">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <Tx>Verified</Tx>
                </span>
              ) : (
                <button
                  type="button"
                  onClick={handleVerifyOtp}
                  disabled={!/^\d{6}$/.test(otp) || verifyingOtp || submitting}
                  className="font-sans inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-[#0A192F] transition-colors hover:border-slate-300 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-400"
                >
                  {verifyingOtp ? (
                    <>
                      <Loader2
                        aria-hidden="true"
                        className="h-3.5 w-3.5 animate-spin"
                      />
                      <Tx>Checking...</Tx>
                    </>
                  ) : (
                    t('Verify OTP')
                  )}
                </button>
              )}
              {!emailIsVerified ? (
                resendSeconds > 0 ? (
                  <span className="font-mono tabular-nums shrink-0 text-[10px] font-medium text-slate-500">
                    {t('Resend in {count}s', { count: resendSeconds })}
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={handleSendOtp}
                    disabled={
                      sendingOtp || submitting || !emailValidation.valid
                    }
                    className="font-sans inline-flex shrink-0 items-center gap-1 text-[11px] font-semibold text-[#2563EB] hover:underline disabled:cursor-not-allowed disabled:text-slate-400"
                  >
                    <RefreshCw aria-hidden="true" className="h-3 w-3" />
                    <Tx>Resend OTP</Tx>
                  </button>
                )
              ) : null}
            </div>
          </div>
        ) : null}

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          <div>
            <label
              htmlFor="reg-name"
              className="font-sans block text-xs font-semibold text-slate-800 sm:text-sm"
            >
              <Tx>Full name</Tx>
            </label>
            <div className="relative mt-1">
              <UserRound
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
              />
              <input
                id="reg-name"
                type="text"
                required
                minLength={2}
                autoComplete="name"
                disabled={!emailIsVerified || submitting}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={t('Full name')}
                className={`${INPUT_CLASS} pr-3 pl-10`}
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="reg-dept"
              className="font-sans block text-xs font-semibold text-slate-800 sm:text-sm"
            >
              <Tx>Department / cohort</Tx>
            </label>
            <div className="relative mt-1">
              <Building2
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
              />
              <select
                id="reg-dept"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                disabled={!emailIsVerified || submitting}
                className={`ui-select ${INPUT_CLASS} pr-8 pl-10`}
              >
                <option value="">
                  <Tx>None / Central</Tx>
                </option>
                {DEPARTMENTS.map((dept) => (
                  <option key={dept} value={dept}>
                    {dept}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div>
          <label
            htmlFor="reg-password"
            className="font-sans block text-xs font-semibold text-slate-800 sm:text-sm"
          >
            <Tx>Password</Tx>
          </label>
          <div className="relative mt-1">
            <Lock
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
            />
            <input
              id="reg-password"
              type={showPassword ? 'text' : 'password'}
              required
              minLength={6}
              autoComplete="new-password"
              disabled={!emailIsVerified || submitting}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={t('At least 6 characters')}
              className={`${INPUT_CLASS} pr-11 pl-10`}
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              disabled={!emailIsVerified || submitting}
              aria-label={t(showPassword ? 'Hide password' : 'Show password')}
              className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-slate-100 hover:text-[#0A192F] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#2563EB] disabled:cursor-not-allowed disabled:hover:bg-transparent disabled:hover:text-slate-400"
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
          disabled={!isSubmitReady}
          className="font-sans flex h-10.5 w-full items-center justify-center gap-2 rounded-xl bg-[#0A192F] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1E293B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {submitting ? (
            <>
              <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />
              <Tx>Creating account...</Tx>
            </>
          ) : (
            <>
              <KeyRound aria-hidden="true" className="h-4 w-4" />
              <Tx>Create account</Tx>
            </>
          )}
        </button>
      </form>

      <p className="font-sans mt-3.5 border-t border-slate-200/80 pt-3 text-center text-xs font-medium text-slate-500 sm:text-sm">
        {t('Already registered?')}{' '}
        <Link
          to="/login"
          className="font-semibold text-[#2563EB] hover:underline focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
        >
          <Tx>Sign in here</Tx>
        </Link>
      </p>
    </AuthSplitLayout>
  );
}
