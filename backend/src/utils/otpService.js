const crypto = require('crypto');
const nodemailer = require('nodemailer');
const env = require('../config/env');

const OTP_TTL_MS = 5 * 60 * 1000;
const DELIVERY_TIMEOUT_MS = 8000;
const MAX_OTP_ATTEMPTS = 5;
const BREVO_EMAIL_ENDPOINT = 'https://api.brevo.com/v3/smtp/email';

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

function buildOtpEmailContent({ name, otp }) {
  const safeName = escapeHtml(name || 'Campus Care User');
  const subject = 'Your Campus Care Verification Code';
  const text = [
    `Hello ${name || 'there'},`,
    '',
    `Your Campus Care verification code is: ${otp}`,
    'This code expires in 5 minutes.',
    '',
    'If you did not request this verification, you can safely ignore this email.',
  ].join('\n');

  const html = `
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
  `;

  return { subject, text, html };
}

async function sendViaBrevo({ brevoApiKey, senderEmail, toEmail, subject, text, html }) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), DELIVERY_TIMEOUT_MS);

  try {
    const response = await fetch(BREVO_EMAIL_ENDPOINT, {
      method: 'POST',
      headers: {
        accept: 'application/json',
        'content-type': 'application/json',
        'api-key': brevoApiKey,
      },
      body: JSON.stringify({
        sender: { email: senderEmail, name: 'Campus Care' },
        to: [{ email: toEmail }],
        subject,
        htmlContent: html,
        textContent: text,
      }),
      signal: controller.signal,
    });

    if (!response.ok) {
      const errorText = await response.text().catch(() => '');
      throw new Error(`Brevo HTTP ${response.status}: ${errorText.slice(0, 200)}`);
    }
  } finally {
    clearTimeout(timeoutId);
  }
}

async function sendViaSmtp({ smtpEmail, smtpPass, toEmail, subject, text, html }) {
  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: smtpEmail,
      pass: smtpPass,
    },
    connectionTimeout: DELIVERY_TIMEOUT_MS,
    greetingTimeout: DELIVERY_TIMEOUT_MS,
    socketTimeout: DELIVERY_TIMEOUT_MS,
  });

  let timeoutId;
  try {
    await Promise.race([
      transporter.sendMail({
        from: `"Campus Care" <${smtpEmail}>`,
        to: toEmail,
        subject,
        text,
        html,
      }),
      new Promise((_, reject) => {
        timeoutId = setTimeout(
          () => reject(new Error('SMTP delivery timed out after 8000ms')),
          DELIVERY_TIMEOUT_MS
        );
      }),
    ]);
  } finally {
    clearTimeout(timeoutId);
    if (typeof transporter.close === 'function') {
      transporter.close();
    }
  }
}

/**
 * Generates a random 6-digit numeric OTP valid for 5 minutes, stores its SHA-256 hash
 * in memory, and delivers it via Brevo HTTP API (8s timeout), falling back cleanly
 * to Gmail SMTP (8s timeout) and console logging instead of hanging.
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
    verified: false,
  });

  const { subject, text, html } = buildOtpEmailContent({ name, otp });
  const brevoApiKey = (process.env.BREVO_API_KEY || env.brevoApiKey || '').trim();
  const senderEmail = (
    process.env.SENDER_EMAIL ||
    env.senderEmail ||
    process.env.SMTP_EMAIL ||
    env.smtpEmail ||
    ''
  ).trim();
  const smtpEmail = (process.env.SMTP_EMAIL || env.smtpEmail || '').trim();
  const smtpPass = (process.env.SMTP_PASS || env.smtpPass || '').trim();

  if (brevoApiKey && senderEmail) {
    try {
      await sendViaBrevo({
        brevoApiKey,
        senderEmail,
        toEmail: normalized,
        subject,
        text,
        html,
      });
      return {
        devOtp: undefined,
        expiresInSeconds: OTP_TTL_MS / 1000,
      };
    } catch (err) {
      console.warn(
        `[OTP Brevo] Failed (${err.message}); falling back to SMTP/console.`
      );
    }
  }

  if (smtpEmail && smtpPass) {
    try {
      await sendViaSmtp({
        smtpEmail,
        smtpPass,
        toEmail: normalized,
        subject,
        text,
        html,
      });
      return {
        devOtp: undefined,
        expiresInSeconds: OTP_TTL_MS / 1000,
      };
    } catch (err) {
      console.warn(
        `[OTP SMTP] Failed (${err.message}); falling back to console.`
      );
    }
  }

  console.log(`[DEV OTP] ${normalized}: ${otp}`);
  return {
    devOtp: process.env.NODE_ENV !== 'production' ? otp : undefined,
    expiresInSeconds: OTP_TTL_MS / 1000,
  };
}

/**
 * Verifies a 6-digit OTP against the stored hash, enforcing expiry (5m) and max attempts (5).
 * `markVerified` records that the user completed the verification step; `requireVerified`
 * prevents account creation from bypassing that step. Consume the record after account creation.
 */
function verifyOtp(
  rawEmail,
  rawOtp,
  { consume = true, markVerified = false, requireVerified = false } = {}
) {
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

  if (requireVerified && !entry.verified) {
    return {
      ok: false,
      error: 'Please verify the email OTP before creating an account.',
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

  if (markVerified) {
    entry.verified = true;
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
