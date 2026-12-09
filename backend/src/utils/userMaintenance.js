const bcrypt = require('bcryptjs');
const prisma = require('../lib/prisma');
const { ROLES } = require('../config/constants');

const LEGACY_DEMO_EMAILS = Object.freeze([
  'admin@campuscare.edu',
  'hod.cse@campuscare.edu',
  'staff.cse@campuscare.edu',
  'director@campuscare.edu',
  'student@campuscare.edu',
]);

// Cost-12 bcrypt password hashes used only when SEED_*_PASSWORD env vars are not set.
const DEFAULT_HASHES = Object.freeze({
  DIRECTOR: '$2a$12$aldZeuO9KGrGhsluCl9QiOF3VPLQ1PfamrcY2qe/zwJfpoFxCbPO.',
  ADMIN: '$2a$12$r2Ho4kG5sNDxnrdm5ZVbBezcoU3eHHG0PHHwhK.xYgmDO/mDmP8xO',
  HOD: '$2a$12$z.7F0VgmSMuEZZ0YzGlnMulO0JqdVFjTsHnk2lKWrgZ9E7Exd4n0y',
  STAFF: '$2a$12$t2uouViA.V1DVqTrrV3TwOoopODuNRD7S6Ev6p7CiQ/NTJ7p5xj.C',
});

function normalizeEmail(raw) {
  return String(raw || '')
    .trim()
    .toLowerCase();
}

function getCoreAccountSpecs() {
  return [
    {
      name: 'Campus Care Director',
      email: normalizeEmail(
        process.env.SEED_DIRECTOR_EMAIL || 'harshal.director.cc@gmail.com'
      ),
      plainPassword: (process.env.SEED_DIRECTOR_PASSWORD || '').trim() || null,
      fallbackHash:
        (process.env.SEED_DIRECTOR_HASH || '').trim() || DEFAULT_HASHES.DIRECTOR,
      role: ROLES.DIRECTOR,
      department: null,
    },
    {
      name: 'Campus Care Admin',
      email: normalizeEmail(
        process.env.SEED_ADMIN_EMAIL || 'harshal.admin.cc@gmail.com'
      ),
      plainPassword: (process.env.SEED_ADMIN_PASSWORD || '').trim() || null,
      fallbackHash:
        (process.env.SEED_ADMIN_HASH || '').trim() || DEFAULT_HASHES.ADMIN,
      role: ROLES.ADMIN,
      department: null,
    },
    {
      name: 'Department HOD (CSE)',
      email: normalizeEmail(
        process.env.SEED_HOD_EMAIL || 'harshal.hod.cc@gmail.com'
      ),
      plainPassword: (process.env.SEED_HOD_PASSWORD || '').trim() || null,
      fallbackHash:
        (process.env.SEED_HOD_HASH || '').trim() || DEFAULT_HASHES.HOD,
      role: ROLES.HOD,
      department: 'CSE',
    },
    {
      name: 'Campus Staff Officer',
      email: normalizeEmail(
        process.env.SEED_STAFF_EMAIL || 'harshal.staff.cc@gmail.com'
      ),
      plainPassword: (process.env.SEED_STAFF_PASSWORD || '').trim() || null,
      fallbackHash:
        (process.env.SEED_STAFF_HASH || '').trim() || DEFAULT_HASHES.STAFF,
      role: ROLES.STAFF,
      department: 'CSE',
    },
  ];
}

function getProtectedCoreEmails() {
  return new Set(getCoreAccountSpecs().map((spec) => spec.email));
}

async function revokeLegacyDemoAccounts() {
  const result = await prisma.user.deleteMany({
    where: {
      email: {
        in: LEGACY_DEMO_EMAILS,
      },
    },
  });
  return { revokedCount: result.count };
}

async function upsertCoreAccounts() {
  const specs = getCoreAccountSpecs();
  const provisioned = [];

  for (const spec of specs) {
    const existing = await prisma.user.findUnique({
      where: { email: spec.email },
      select: {
        id: true,
        password: true,
        role: true,
        department: true,
        name: true,
      },
    });

    if (!existing) {
      const passwordHash = spec.plainPassword
        ? await bcrypt.hash(spec.plainPassword, 12)
        : spec.fallbackHash;

      const created = await prisma.user.create({
        data: {
          name: spec.name,
          email: spec.email,
          password: passwordHash,
          role: spec.role,
          department: spec.department,
          isVerified: true,
          tokenVersion: 1,
        },
        select: { id: true, email: true, role: true },
      });
      provisioned.push({ ...created, status: 'created' });
      continue;
    }

    let passwordHash = existing.password;
    let passwordChanged = false;

    if (spec.plainPassword) {
      const matches =
        existing.password &&
        (await bcrypt.compare(spec.plainPassword, existing.password));
      if (!matches) {
        passwordHash = await bcrypt.hash(spec.plainPassword, 12);
        passwordChanged = true;
      }
    } else if (!existing.password) {
      passwordHash = spec.fallbackHash;
      passwordChanged = true;
    }

    const roleChanged = existing.role !== spec.role;
    const deptChanged = existing.department !== spec.department;
    const nameChanged = existing.name !== spec.name;

    if (passwordChanged || roleChanged || deptChanged || nameChanged) {
      const updated = await prisma.user.update({
        where: { id: existing.id },
        data: {
          name: spec.name,
          password: passwordHash,
          role: spec.role,
          department: spec.department,
          isVerified: true,
          ...(passwordChanged || roleChanged
            ? { tokenVersion: { increment: 1 } }
            : {}),
        },
        select: { id: true, email: true, role: true },
      });
      provisioned.push({ ...updated, status: 'updated' });
    } else {
      provisioned.push({
        id: existing.id,
        email: spec.email,
        role: existing.role,
        status: 'unchanged',
      });
    }
  }

  return provisioned;
}

function isObviousTestEmail(email) {
  return (
    /(^|[._+-])(test|demo|smoke|dummy|temp)([._+-@]|$)/i.test(email) ||
    /@(example\.com|test\.com|mailinator\.com|tempmail\.com|fake\.com|campuscare\.edu)$/i.test(
      email
    )
  );
}

async function cleanupNonEssentialUsers({
  emails = [],
  includeLegacy = true,
  includeTestPatterns = true,
  allNonCore = false,
  excludeUserIds = [],
  dryRun = false,
} = {}) {
  const protectedEmails = getProtectedCoreEmails();
  const excludedIds = new Set(excludeUserIds.filter(Boolean));
  const explicitEmails = new Set(
    emails.map(normalizeEmail).filter((e) => e && !protectedEmails.has(e))
  );

  const candidates = await prisma.user.findMany({
    select: {
      id: true,
      email: true,
      role: true,
    },
  });

  const targets = candidates.filter((u) => {
    const email = normalizeEmail(u.email);
    if (excludedIds.has(u.id)) return false;
    if (protectedEmails.has(email)) return false;

    if (allNonCore) return true;
    if (explicitEmails.has(email)) return true;
    if (includeLegacy && LEGACY_DEMO_EMAILS.includes(email)) return true;
    if (includeTestPatterns && isObviousTestEmail(email)) return true;
    return false;
  });

  const targetIds = targets.map((t) => t.id);
  const targetEmails = targets.map((t) => t.email);

  if (dryRun || targetIds.length === 0) {
    return {
      dryRun,
      matchedCount: targetIds.length,
      deletedCount: 0,
      emails: targetEmails,
    };
  }

  const deleted = await prisma.user.deleteMany({
    where: { id: { in: targetIds } },
  });

  return {
    dryRun: false,
    matchedCount: targetIds.length,
    deletedCount: deleted.count,
    emails: targetEmails,
  };
}

async function rotateUserTokens({ userId, email, all = false } = {}) {
  if (all) {
    const res = await prisma.user.updateMany({
      data: { tokenVersion: { increment: 1 } },
    });
    return { rotatedCount: res.count };
  }

  if (userId) {
    const res = await prisma.user.updateMany({
      where: { id: userId },
      data: { tokenVersion: { increment: 1 } },
    });
    return { rotatedCount: res.count };
  }

  const normalized = normalizeEmail(email);
  if (normalized) {
    const res = await prisma.user.updateMany({
      where: { email: normalized },
      data: { tokenVersion: { increment: 1 } },
    });
    return { rotatedCount: res.count };
  }

  throw new Error('Specify userId, email, or all: true to rotate sessions.');
}

module.exports = {
  LEGACY_DEMO_EMAILS,
  getCoreAccountSpecs,
  getProtectedCoreEmails,
  revokeLegacyDemoAccounts,
  upsertCoreAccounts,
  cleanupNonEssentialUsers,
  rotateUserTokens,
};
