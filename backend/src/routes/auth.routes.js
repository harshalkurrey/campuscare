const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { OAuth2Client } = require('google-auth-library');
const prisma = require('../lib/prisma');
const env = require('../config/env');
const { ROLES, VALID_ROLES } = require('../config/constants');
const { authenticate } = require('../middleware/auth');
const {
  sanitizeUser,
  normalizeOptionalString,
} = require('../utils/complaintHelpers');
const {
  validateEmail,
  issueEmailOtp,
  verifyOtp,
} = require('../utils/otpService');

const router = express.Router();
const googleClient = new OAuth2Client(env.googleClientId || undefined);

function signAccessToken(user) {
  return jwt.sign(
    {
      userId: user.id,
      role: user.role,
      tokenVersion: user.tokenVersion ?? 1,
    },
    env.jwtSecret,
    { expiresIn: env.jwtExpiresIn }
  );
}

router.post('/send-otp', async (req, res, next) => {
  try {
    const { email, name } = req.body || {};
    const emailCheck = validateEmail(email);

    if (!emailCheck.valid) {
      return res.status(400).json({ error: emailCheck.error });
    }

    const existingUser = await prisma.user.findUnique({
      where: { email: emailCheck.email },
      select: { id: true },
    });

    if (existingUser) {
      return res
        .status(409)
        .json({ error: 'An account with this email already exists' });
    }

    const result = await issueEmailOtp({
      email: emailCheck.email,
      name: typeof name === 'string' ? name.trim() : '',
    });

    const payload = {
      success: true,
      message: '6-digit OTP sent to your email.',
    };
    if (result.devOtp !== undefined) {
      payload.devOtp = result.devOtp;
    }

    return res.status(200).json(payload);
  } catch (err) {
    return next(err);
  }
});

router.post('/verify-otp', async (req, res, next) => {
  try {
    const { email, otp } = req.body || {};
    const emailCheck = validateEmail(email);
    if (!emailCheck.valid) {
      return res.status(400).json({ error: emailCheck.error });
    }

    const cleanOtp =
      typeof otp === 'string' || typeof otp === 'number'
        ? String(otp).trim()
        : '';

    if (!/^\d{6}$/.test(cleanOtp)) {
      return res.status(400).json({
        error: 'A valid 6-digit verification OTP is required.',
      });
    }

    const otpCheck = verifyOtp(emailCheck.email, cleanOtp, {
      consume: false,
      markVerified: true,
    });
    if (!otpCheck.ok) {
      return res.status(400).json({ error: otpCheck.error });
    }

    return res.status(200).json({
      success: true,
      valid: true,
      message: '6-digit OTP verified successfully.',
    });
  } catch (err) {
    return next(err);
  }
});

router.post('/register', async (req, res, next) => {
  try {
    const { name, email, password, role, department, phone, otp } = req.body || {};

    const cleanName = typeof name === 'string' ? name.trim() : '';
    const emailCheck = validateEmail(email);
    const cleanPassword = typeof password === 'string' ? password : '';
    const cleanOtp =
      typeof otp === 'string' || typeof otp === 'number'
        ? String(otp).trim()
        : '';

    if (!cleanName || cleanName.length < 2) {
      return res
        .status(400)
        .json({ error: 'Full name must be at least 2 characters long' });
    }
    if (!emailCheck.valid) {
      return res.status(400).json({ error: emailCheck.error });
    }
    if (!cleanPassword || cleanPassword.length < 6) {
      return res
        .status(400)
        .json({ error: 'Password must be at least 6 characters long' });
    }

    const rawRole =
      role !== undefined && role !== null && String(role).trim() !== ''
        ? String(role).trim().toUpperCase()
        : ROLES.STUDENT;

    if (!VALID_ROLES.includes(rawRole)) {
      return res.status(400).json({
        error: `Invalid role. Must be one of: ${VALID_ROLES.join(', ')}`,
      });
    }
    if (rawRole !== ROLES.STUDENT) {
      return res.status(403).json({
        error: 'Public registration is restricted to Student accounts.',
      });
    }

    if (!/^\d{6}$/.test(cleanOtp)) {
      return res.status(400).json({
        error: 'A valid 6-digit email verification OTP is required',
      });
    }

    const existingUser = await prisma.user.findUnique({
      where: { email: emailCheck.email },
      select: { id: true },
    });

    if (existingUser) {
      return res
        .status(409)
        .json({ error: 'An account with this email already exists' });
    }

    const otpCheck = verifyOtp(emailCheck.email, cleanOtp, {
      consume: false,
      requireVerified: true,
    });
    if (!otpCheck.ok) {
      return res.status(400).json({ error: otpCheck.error });
    }

    const hashedPassword = await bcrypt.hash(cleanPassword, 10);

    const user = await prisma.user.create({
      data: {
        name: cleanName,
        email: emailCheck.email,
        password: hashedPassword,
        role: rawRole,
        department: normalizeOptionalString(department),
        phone: normalizeOptionalString(phone),
        isVerified: true,
      },
    });

    verifyOtp(emailCheck.email, cleanOtp, {
      consume: true,
      requireVerified: true,
    });

    const token = signAccessToken(user);

    return res.status(201).json({
      token,
      user: sanitizeUser(user),
    });
  } catch (err) {
    return next(err);
  }
});

router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body || {};

    const cleanEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
    const rawPassword = typeof password === 'string' ? password : '';

    if (!cleanEmail || !rawPassword) {
      return res
        .status(400)
        .json({ error: 'Email and password are required' });
    }

    const user = await prisma.user.findUnique({
      where: { email: cleanEmail },
    });

    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    if (!user.password) {
      return res.status(401).json({
        error: 'This account uses Google Sign-In. Please continue with Google.',
      });
    }

    const isPasswordValid = await bcrypt.compare(rawPassword, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const token = signAccessToken(user);

    return res.status(200).json({
      token,
      user: sanitizeUser(user),
    });
  } catch (err) {
    return next(err);
  }
});

router.post('/google', async (req, res, next) => {
  try {
    const clientId = (process.env.GOOGLE_CLIENT_ID || env.googleClientId || '').trim();
    if (!clientId) {
      return res.status(500).json({
        error: 'Google Sign-In is not configured on the server (missing GOOGLE_CLIENT_ID)',
      });
    }

    const { credential } = req.body || {};
    if (!credential || typeof credential !== 'string') {
      return res.status(400).json({ error: 'Google credential token is required' });
    }

    let payload;
    try {
      const ticket = await googleClient.verifyIdToken({
        idToken: credential,
        audience: clientId,
      });
      payload = ticket.getPayload();
    } catch {
      return res.status(401).json({
        error: 'Invalid or expired Google Sign-In token',
      });
    }

    if (!payload || !payload.email) {
      return res.status(401).json({
        error: 'Google token did not include a verified email address',
      });
    }

    if (payload.email_verified === false) {
      return res.status(401).json({
        error: 'Google account email is not verified',
      });
    }

    const resolvedEmail = payload.email.trim().toLowerCase();
    const resolvedName =
      normalizeOptionalString(payload.name) || resolvedEmail.split('@')[0];
    const resolvedGoogleId = normalizeOptionalString(payload.sub);
    const resolvedAvatarUrl = normalizeOptionalString(payload.picture);

    let user = await prisma.user.findUnique({
      where: { email: resolvedEmail },
    });

    if (!user && resolvedGoogleId) {
      user = await prisma.user.findUnique({
        where: { googleId: resolvedGoogleId },
      });
    }

    if (user) {
      const updateData = { isVerified: true };
      if (resolvedGoogleId && !user.googleId) {
        updateData.googleId = resolvedGoogleId;
      }
      if (resolvedAvatarUrl && user.avatarUrl !== resolvedAvatarUrl) {
        updateData.avatarUrl = resolvedAvatarUrl;
      }
      user = await prisma.user.update({
        where: { id: user.id },
        data: updateData,
      });
    } else {
      user = await prisma.user.create({
        data: {
          name: resolvedName,
          email: resolvedEmail,
          password: null,
          role: ROLES.STUDENT,
          department: null,
          googleId: resolvedGoogleId,
          avatarUrl: resolvedAvatarUrl,
          isVerified: true,
        },
      });
    }

    const token = signAccessToken(user);

    return res.status(200).json({
      token,
      user: sanitizeUser(user),
    });
  } catch (err) {
    return next(err);
  }
});

router.get('/me', authenticate, (req, res) => {
  return res.status(200).json({ user: req.user });
});

router.post('/rotate-session', authenticate, async (req, res, next) => {
  try {
    const updatedUser = await prisma.user.update({
      where: { id: req.user.id },
      data: { tokenVersion: { increment: 1 } },
    });

    const token = signAccessToken(updatedUser);
    return res.status(200).json({
      message: 'Session tokens rotated; older tokens are now revoked.',
      token,
      user: sanitizeUser(updatedUser),
    });
  } catch (err) {
    return next(err);
  }
});

router.patch('/profile', authenticate, async (req, res, next) => {
  try {
    const { name, department, phone, avatarUrl } = req.body || {};
    const updateData = {};

    if (name !== undefined) {
      const cleanName = normalizeOptionalString(name);
      if (!cleanName) {
        return res.status(400).json({ error: 'Name cannot be empty' });
      }
      updateData.name = cleanName;
    }

    if (department !== undefined) {
      updateData.department = normalizeOptionalString(department);
    }

    if (phone !== undefined) {
      updateData.phone = normalizeOptionalString(phone);
    }

    if (avatarUrl !== undefined) {
      updateData.avatarUrl = normalizeOptionalString(avatarUrl);
    }

    if (Object.keys(updateData).length === 0) {
      return res
        .status(400)
        .json({ error: 'Provide at least one profile field to update' });
    }

    const updatedUser = await prisma.user.update({
      where: { id: req.user.id },
      data: updateData,
    });

    return res.status(200).json({ user: sanitizeUser(updatedUser) });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
