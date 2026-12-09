const crypto = require('crypto');
const nodemailer = require('nodemailer');
const env = require('../config/env');

const OTP_TTL_MS = 5 * 60 * 1000;
const MAX_OTP_ATTEMPTS = 5;

const RFC_EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
const BLOCKED_FAKE_DOMAINS = new Set([
  'test.com',
  'example.com',
  'mailinator.com',
  'tempmail.com',
  'fake.com',
]);

const otpStore = new Map();

function normalizeEmail(rawEmail) {
  return String(rawEmail || '')
    .trim()
    .toLowerCase();
}

/**
 * Validates and normalizes email addresses using RFC regex, consecutive-dot checks,
 * and a blocked-disposable/fake-domain list while permitting real personal & institutional domains.
 */
function validateEmail(rawEmail) {
  const email = normalizeEmail(rawEmail);

  if (!email) {
    return { valid: false, email: '', error: 'Email address is required.' };
  }

  if (email.includes('..') || !RFC_EMAIL_REGEX.test(email)) {
    return {
      valid: false,
      email,
      error: 'Please enter a valid email address (for example, name@rungta.org or name@gmail.com).',
    };
  }

  const [localPart, domain] = email.split('@');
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
      email,
      error: 'Please enter a valid email address.',
    };
  }

  for (const blocked of BLOCKED_FAKE_DOMAINS) {
    if (domain === blocked || domain.endsWith(`.${blocked}`)) {
      return {
        valid: false,
        email,
        error: `Emails from ${blocked} are not accepted. Please use a real institutional or personal email address.`,
      };
    }
  }

  return { valid: true, email, error: null };
}

function hashOtp(email, otp) {
  return crypto
    .createHash('sha256')
    .update(`${email}:${otp}`)
    .digest('hex');
}

function escapeHtml(text) {
  return String(text || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function pruneExpiredOtps(now = Date.now()) {
  for (const [key, entry] of otpStore.entries()) {
    if (now > entry.expiresAt) {
      otpStore.delete(key);
    }
  }
}

/**
 * Generates a random 6-digit numeric OTP valid for 5 minutes, stores its SHA-256 hash
 * in memory, and sends it via Gmail SMTP (or logs [DEV OTP] in non-production local fallback).
 */
async function issueEmailOtp({ email, name }) {
  pruneExpiredOtps();

  const normalized = normalizeEmail(email);
  const otp = crypto.randomInt(100000, 1000000).toString();
  const expiresAt = Date.now() + OTP_TTL_MS;

  otpStore.set(normalized, {
    otpHash: hashOtp(normalized, otp),
    expiresAt,
    attempts: 0,
  });

  const smtpEmail = (process.env.SMTP_EMAIL || env.smtpEmail || '').trim();
  const smtpPass = (process.env.SMTP_PASS || env.smtpPass || '').trim();

  if (!smtpEmail || !smtpPass) {
    console.log(`[DEV OTP] ${normalized}: ${otp}`);
    return {
      devOtp: process.env.NODE_ENV !== 'production' ? otp : undefined,
      expiresInSeconds: OTP_TTL_MS / 1000,
    };
  }

  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: smtpEmail,
      pass: smtpPass,
    },
  });

  const safeName = escapeHtml(name || 'Campus Care User');

  try {
    await transporter.sendMail({
      from: `"Campus Care Verification" <${smtpEmail}>`,
      to: normalized,
      subject: 'Your Campus Care Verification Code',
      text: [
        `Hello ${name || 'there'},`,
        '',
        `Your Campus Care verification code is: ${otp}`,
        'This code expires in 5 minutes.',
        '',
        'If you did not request this verification, you can safely ignore this email.',
      ].join('\n'),
      html: `
        <div style="font-family:Inter,Segoe UI,Arial,sans-serif;max-width:480px;margin:0 auto;padding:24px;border:1px solid #e2e8f0;border-radius:12px;background:#ffffff;color:#0f172a;">
          <p style="margin:0 0 8px;font-size:12px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;color:#1d4ed8;">Campus Care</p>
          <h2 style="margin:0 0 12px;font-size:20px;font-weight:700;color:#0f172a;">Your Campus Care Verification Code</h2>
          <p style="margin:0 0 20px;font-size:14px;line-height:1.5;color:#475569;">
            Hello ${safeName}, enter this 6-digit verification code to finish creating your Campus Care account:
          </p>
          <div style="margin:0 0 20px;padding:16px;border-radius:10px;background:#f8fafc;border:1px solid #e2e8f0;text-align:center;">
            <span style="font-family:'JetBrains Mono',Consolas,monospace;font-size:30px;font-weight:700;letter-spacing:0.35em;color:#0f172a;">${otp}</span>
          </div>
          <p style="margin:0;font-size:12px;line-height:1.5;color:#64748b;">
            This code expires in <strong>5 minutes</strong>. If you did not initiate this request, you can safely ignore this email.
          </p>
        </div>
      `,
    });

    return {
      devOtp: undefined,
      expiresInSeconds: OTP_TTL_MS / 1000,
    };
  } catch {
    otpStore.delete(normalized);
    const smtpError = new Error(
      'Unable to send verification email via Gmail SMTP. Check SMTP_EMAIL and SMTP_PASS configuration.'
    );
    smtpError.statusCode = 502;
    throw smtpError;
  }
}

/**
 * Verifies a 6-digit OTP against the stored hash, enforcing expiry (5m) and max attempts (5).
 * Set `consume: true` during account creation to invalidate the OTP after verification.
 */
function verifyOtp(rawEmail, rawOtp, { consume = true } = {}) {
  pruneExpiredOtps();

  const normalized = normalizeEmail(rawEmail);
  const entry = otpStore.get(normalized);

  if (!entry) {
    return {
      ok: false,
      error: 'No active verification OTP found for this email. Please click Send OTP first.',
    };
  }

  if (Date.now() > entry.expiresAt) {
    otpStore.delete(normalized);
    return {
      ok: false,
      error: 'Verification OTP has expired. Please request a new 6-digit OTP.',
    };
  }

  if (entry.attempts >= MAX_OTP_ATTEMPTS) {
    otpStore.delete(normalized);
    return {
      ok: false,
      error: 'Maximum OTP verification attempts exceeded. Please request a new OTP.',
    };
  }

  const candidateBuf = Buffer.from(hashOtp(normalized, String(rawOtp || '').trim()), 'hex');
  const storedBuf = Buffer.from(entry.otpHash, 'hex');
  const matches =
    candidateBuf.length === storedBuf.length &&
    crypto.timingSafeEqual(candidateBuf, storedBuf);

  if (!matches) {
    entry.attempts += 1;
    if (entry.attempts >= MAX_OTP_ATTEMPTS) {
      otpStore.delete(normalized);
      return {
        ok: false,
        error: 'Too many invalid OTP attempts. Please request a new 6-digit OTP.',
      };
    }
    const remaining = MAX_OTP_ATTEMPTS - entry.attempts;
    return {
      ok: false,
      error: `Invalid verification OTP. ${remaining} attempt${remaining === 1 ? '' : 's'} remaining.`,
    };
  }

  if (consume) {
    otpStore.delete(normalized);
  }

  return { ok: true };
}

module.exports = {
  OTP_TTL_MS,
  MAX_OTP_ATTEMPTS,
  normalizeEmail,
  validateEmail,
  issueEmailOtp,
  verifyOtp,
};
