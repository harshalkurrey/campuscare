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

const router = express.Router();
const googleClient = new OAuth2Client(env.googleClientId || undefined);

function signAccessToken(user) {
  return jwt.sign(
    { userId: user.id, role: user.role },
    env.jwtSecret,
    { expiresIn: env.jwtExpiresIn }
  );
}

router.post('/register', async (req, res, next) => {
  try {
    const { name, email, password, role, department, phone } = req.body || {};

    const cleanName = typeof name === 'string' ? name.trim() : '';
    const cleanEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
    const cleanPassword = typeof password === 'string' ? password : '';

    if (!cleanName) {
      return res.status(400).json({ error: 'Name is required' });
    }
    if (!cleanEmail || !/^\S+@\S+\.\S+$/.test(cleanEmail)) {
      return res.status(400).json({ error: 'A valid email is required' });
    }
    if (!cleanPassword || cleanPassword.length < 6) {
      return res
        .status(400)
        .json({ error: 'Password must be at least 6 characters long' });
    }

    const requestedRole =
      role !== undefined && role !== null && String(role).trim() !== ''
        ? String(role).trim().toUpperCase()
        : ROLES.STUDENT;

    if (!VALID_ROLES.includes(requestedRole)) {
      return res.status(400).json({
        error: `Invalid role. Must be one of: ${VALID_ROLES.join(', ')}`,
      });
    }

    const existingUser = await prisma.user.findUnique({
      where: { email: cleanEmail },
      select: { id: true },
    });

    if (existingUser) {
      return res
        .status(409)
        .json({ error: 'An account with this email already exists' });
    }

    const hashedPassword = await bcrypt.hash(cleanPassword, 10);

    const user = await prisma.user.create({
      data: {
        name: cleanName,
        email: cleanEmail,
        password: hashedPassword,
        role: requestedRole,
        department: normalizeOptionalString(department),
        phone: normalizeOptionalString(phone),
        isVerified: true,
      },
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
