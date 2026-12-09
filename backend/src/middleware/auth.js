const jwt = require('jsonwebtoken');
const prisma = require('../lib/prisma');
const env = require('../config/env');

async function authenticate(req, res, next) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Authentication token is missing' });
    }

    const token = authHeader.slice(7).trim();
    if (!token) {
      return res.status(401).json({ error: 'Authentication token is missing' });
    }

    const decoded = jwt.verify(token, env.jwtSecret);
    if (!decoded || !decoded.userId) {
      return res.status(401).json({ error: 'Invalid authentication token' });
    }

    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        department: true,
        avatarUrl: true,
        isVerified: true,
        phone: true,
        tokenVersion: true,
        createdAt: true,
      },
    });

    if (!user) {
      return res.status(401).json({ error: 'User no longer exists' });
    }

    if (
      typeof decoded.tokenVersion !== 'number' ||
      decoded.tokenVersion !== user.tokenVersion
    ) {
      return res.status(401).json({
        error: 'Session has been revoked. Please sign in again.',
      });
    }

    const { tokenVersion: _tokenVersion, ...safeUser } = user;
    req.user = safeUser;
    return next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return res.status(401).json({ error: 'Authentication token has expired' });
    }
    if (err.name === 'JsonWebTokenError') {
      return res.status(401).json({ error: 'Invalid authentication token' });
    }
    return next(err);
  }
}

function authorize(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required' });
    }
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        error: `Forbidden: access restricted to ${allowedRoles.join(', ')}`,
      });
    }
    return next();
  };
}

module.exports = {
  authenticate,
  authorize,
};
