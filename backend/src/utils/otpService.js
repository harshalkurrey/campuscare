const crypto = require('crypto');
const nodemailer = require('nodemailer');
const env = require('../config/env');

const OTP_TTL_MS = 5 * 60 * 1000;
const MAX_OTP_ATTEMPTS = 5;

const otpStore = new Map();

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
 * Generates a cryptographically random 6-digit OTP valid for 5 minutes,
 * stores its SHA-256 hash in memory, and sends it via Gmail SMTP (or logs in local fallback).
 */
async function issueEmailOtp({ email, name }) {
  pruneExpiredOtps();

  const otp = crypto.randomInt(100000, 1000000).toString();
  const expiresAt = Date.now() + OTP_TTL_MS;

  otpStore.set(email, {
    otpHash: hashOtp(email, otp),
    expiresAt,
    attempts: 0,
  });

  const smtpEmail = (process.env.SMTP_EMAIL || env.smtpEmail || '').trim();
  const smtpPass = (process.env.SMTP_PASS || env.smtpPass || '').trim();

  if (!smtpEmail || !smtpPass) {
    console.log(
      `[OTP Fallback] Verification OTP for ${email}: ${otp} (valid for 5 minutes)`
    );
    return { fallbackLogged: true, expiresInSeconds: OTP_TTL_MS / 1000 };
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
      to: email,
      subject: `${otp} is your Campus Care verification code`,
      text: [
        `Hello ${name || 'there'},`,
        '',
        `Your Campus Care email verification code is: ${otp}`,
        'This code expires in 5 minutes.',
        '',
        'If you did not initiate this registration, you can safely ignore this email.',
      ].join('\n'),
      html: `
        <div style="font-family:Inter,Segoe UI,Arial,sans-serif;max-width:480px;margin:0 auto;padding:24px;border:1px solid #e2e8f0;border-radius:12px;background:#ffffff;color:#0f172a;">
          <p style="margin:0 0 8px;font-size:12px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;color:#1d4ed8;">Campus Care</p>
          <h2 style="margin:0 0 12px;font-size:20px;font-weight:700;color:#0f172a;">Verify your email address</h2>
          <p style="margin:0 0 20px;font-size:14px;line-height:1.5;color:#475569;">
            Hello ${safeName}, use the 6-digit verification code below to complete your Campus Care account registration:
          </p>
          <div style="margin:0 0 20px;padding:16px;border-radius:10px;background:#f8fafc;border:1px solid #e2e8f0;text-align:center;">
            <span style="font-family:'JetBrains Mono',Consolas,monospace;font-size:30px;font-weight:700;letter-spacing:0.35em;color:#0f172a;">${otp}</span>
          </div>
          <p style="margin:0;font-size:12px;line-height:1.5;color:#64748b;">
            This verification code expires in <strong>5 minutes</strong>. If you did not request this, please ignore this email.
          </p>
        </div>
      `,
    });

    return { fallbackLogged: false, expiresInSeconds: OTP_TTL_MS / 1000 };
  } catch (err) {
    otpStore.delete(email);
    const smtpError = new Error(
      'Failed to deliver verification OTP via Gmail SMTP. Check SMTP_EMAIL and SMTP_PASS App Password configuration.'
    );
    smtpError.statusCode = 502;
    throw smtpError;
  }
}

/**
 * Verifies a 6-digit OTP against the stored hash using constant-time comparison
 * and removes it immediately once consumed or exhausted.
 */
function verifyAndConsumeOtp(email, otp) {
  const entry = otpStore.get(email);
  if (!entry) {
    return {
      ok: false,
      error: 'No active verification OTP found for this email. Please send an OTP first.',
    };
  }

  if (Date.now() > entry.expiresAt) {
    otpStore.delete(email);
    return {
      ok: false,
      error: 'Verification OTP has expired. Please request a new 6-digit OTP.',
    };
  }

  const candidateBuf = Buffer.from(hashOtp(email, otp), 'hex');
  const storedBuf = Buffer.from(entry.otpHash, 'hex');
  const matches =
    candidateBuf.length === storedBuf.length &&
    crypto.timingSafeEqual(candidateBuf, storedBuf);

  if (!matches) {
    entry.attempts += 1;
    if (entry.attempts >= MAX_OTP_ATTEMPTS) {
      otpStore.delete(email);
      return {
        ok: false,
        error: 'Too many invalid OTP attempts. Please request a new verification code.',
      };
    }
    return {
      ok: false,
      error: 'Invalid verification OTP. Please check the 6-digit code and try again.',
    };
  }

  otpStore.delete(email);
  return { ok: true };
}

module.exports = {
  OTP_TTL_MS,
  issueEmailOtp,
  verifyAndConsumeOtp,
};
