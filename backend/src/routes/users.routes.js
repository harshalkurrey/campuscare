const express = require('express');
const prisma = require('../lib/prisma');
const { ROLES } = require('../config/constants');
const { authenticate, authorize } = require('../middleware/auth');
const { normalizeOptionalString } = require('../utils/complaintHelpers');
const {
  cleanupNonEssentialUsers,
  rotateUserTokens,
} = require('../utils/userMaintenance');

const router = express.Router();

router.get('/staff', authenticate, async (req, res, next) => {
  try {
    const department = normalizeOptionalString(req.query.department);

    const where = {
      role: {
        in: [ROLES.STAFF, ROLES.HOD],
      },
    };

    if (department) {
      where.department = department;
    }

    const staff = await prisma.user.findMany({
      where,
      select: {
        id: true,
        name: true,
        role: true,
        department: true,
      },
      orderBy: [{ department: 'asc' }, { name: 'asc' }],
    });

    return res.status(200).json({ users: staff });
  } catch (err) {
    return next(err);
  }
});

router.post(
  '/rotate-sessions',
  authenticate,
  authorize(ROLES.ADMIN, ROLES.DIRECTOR),
  async (req, res, next) => {
    try {
      const { userId, email, all } = req.body || {};
      if (!all && !userId && !email) {
        return res.status(400).json({
          error: 'Provide userId, email, or { all: true } to rotate sessions',
        });
      }

      const result = await rotateUserTokens({
        userId: typeof userId === 'string' ? userId.trim() : undefined,
        email: typeof email === 'string' ? email.trim() : undefined,
        all: Boolean(all),
      });

      return res.status(200).json({
        success: true,
        rotatedCount: result.rotatedCount,
        message: `Rotated session tokens for ${result.rotatedCount} user(s).`,
      });
    } catch (err) {
      return next(err);
    }
  }
);

router.post(
  '/cleanup-test-users',
  authenticate,
  authorize(ROLES.ADMIN, ROLES.DIRECTOR),
  async (req, res, next) => {
    try {
      const {
        confirm,
        emails = [],
        includeLegacy = true,
        includeTestPatterns = true,
        allNonCore = false,
        dryRun = false,
      } = req.body || {};

      if (!dryRun && confirm !== 'CLEANUP_TEST_USERS') {
        return res.status(400).json({
          error:
            'Safety check failed: pass confirm: "CLEANUP_TEST_USERS" (or dryRun: true).',
        });
      }

      const result = await cleanupNonEssentialUsers({
        emails: Array.isArray(emails) ? emails : [],
        includeLegacy: Boolean(includeLegacy),
        includeTestPatterns: Boolean(includeTestPatterns),
        allNonCore: Boolean(allNonCore),
        excludeUserIds: [req.user.id],
        dryRun: Boolean(dryRun),
      });

      return res.status(200).json({
        success: true,
        ...result,
      });
    } catch (err) {
      return next(err);
    }
  }
);

module.exports = router;
