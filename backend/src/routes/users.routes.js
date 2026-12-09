const express = require('express');
const prisma = require('../lib/prisma');
const { ROLES } = require('../config/constants');
const { authenticate } = require('../middleware/auth');
const { normalizeOptionalString } = require('../utils/complaintHelpers');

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

module.exports = router;
