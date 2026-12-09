const crypto = require('crypto');
const {
  ROLES,
  SLA_HOURS_BY_PRIORITY,
  TERMINAL_SLA_STATUSES,
} = require('../config/constants');

const TRACKING_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
const RECOVERY_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const MASKED_IDENTITY_LABEL = 'Protected Identity (Sensitive)';

const COMPLAINT_INCLUDE = {
  student: {
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      department: true,
      avatarUrl: true,
      phone: true,
    },
  },
  assignedTo: {
    select: {
      id: true,
      name: true,
      role: true,
      department: true,
      avatarUrl: true,
    },
  },
  attachments: {
    orderBy: { uploadedAt: 'asc' },
  },
};

function sanitizeUser(user) {
  if (!user) return null;
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    department: user.department ?? null,
    avatarUrl: user.avatarUrl ?? null,
    isVerified: user.isVerified ?? true,
    phone: user.phone ?? null,
    createdAt: user.createdAt,
  };
}

function generateAlphanumericCode(length, alphabet) {
  let code = '';
  for (let i = 0; i < length; i += 1) {
    code += alphabet[crypto.randomInt(0, alphabet.length)];
  }
  return code;
}

function generateTrackingSecret(length = 6) {
  return generateAlphanumericCode(length, TRACKING_ALPHABET);
}

function generateRecoveryCode(length = 8) {
  return generateAlphanumericCode(length, RECOVERY_ALPHABET);
}

function calculateSlaDeadline(priority, fromDate = new Date()) {
  const hours = SLA_HOURS_BY_PRIORITY[priority] || SLA_HOURS_BY_PRIORITY.NORMAL;
  return new Date(new Date(fromDate).getTime() + hours * 60 * 60 * 1000);
}

function computeIsOverdue(complaint) {
  if (!complaint || !complaint.slaDeadline) return false;
  if (TERMINAL_SLA_STATUSES.has(complaint.status)) return false;
  return Date.now() > new Date(complaint.slaDeadline).getTime();
}

async function generateNextComplaintCode(prismaClient, offset = 0) {
  const year = new Date().getFullYear();
  const prefix = `CC-${year}-`;

  const existing = await prismaClient.complaint.findMany({
    where: {
      complaintCode: { startsWith: prefix },
    },
    select: { complaintCode: true },
  });

  let maxSequence = 1000;
  for (const row of existing) {
    const suffix = row.complaintCode.slice(prefix.length);
    const parsed = Number.parseInt(suffix, 10);
    if (!Number.isNaN(parsed) && parsed > maxSequence) {
      maxSequence = parsed;
    }
  }

  return `${prefix}${maxSequence + 1 + offset}`;
}

function shouldMaskStudentIdentity(complaint, viewer) {
  if (!complaint || !complaint.isSensitive || !viewer) {
    return false;
  }
  return viewer.role === ROLES.HOD || viewer.role === ROLES.STAFF;
}

function formatComplaintForRole(complaint, viewer) {
  if (!complaint) return null;

  const formatted = {
    id: complaint.id,
    complaintCode: complaint.complaintCode,
    trackingSecret: complaint.trackingSecret,
    recoveryCode: complaint.recoveryCode,
    title: complaint.title,
    description: complaint.description,
    category: complaint.category,
    department: complaint.department,
    priority: complaint.priority,
    status: complaint.status,
    slaDeadline: complaint.slaDeadline,
    isOverdue: computeIsOverdue(complaint),
    isSensitive: complaint.isSensitive,
    resolutionNote: complaint.resolutionNote ?? null,
    resolvedAt: complaint.resolvedAt ?? null,
    appealReason: complaint.appealReason ?? null,
    appealedAt: complaint.appealedAt ?? null,
    studentId: complaint.studentId,
    assignedToId: complaint.assignedToId ?? null,
    student: complaint.student || null,
    assignedTo: complaint.assignedTo || null,
    attachments: complaint.attachments || [],
    createdAt: complaint.createdAt,
    updatedAt: complaint.updatedAt,
  };

  if (shouldMaskStudentIdentity(formatted, viewer)) {
    formatted.studentId = null;
    formatted.recoveryCode = null;
    formatted.student = {
      id: null,
      name: MASKED_IDENTITY_LABEL,
      email: MASKED_IDENTITY_LABEL,
      role: ROLES.STUDENT,
      department: null,
      avatarUrl: null,
      phone: null,
    };
  }

  return formatted;
}

function formatMessageForRole(message, complaint, viewer) {
  if (!message) return null;
  if (
    shouldMaskStudentIdentity(complaint, viewer) &&
    message.senderRole === ROLES.STUDENT
  ) {
    return {
      ...message,
      senderId: null,
      senderName: MASKED_IDENTITY_LABEL,
    };
  }
  return message;
}

function formatAuditLogForRole(log, complaint, viewer) {
  if (!log) return null;
  if (
    shouldMaskStudentIdentity(complaint, viewer) &&
    log.actorRole === ROLES.STUDENT
  ) {
    return {
      ...log,
      actorName: MASKED_IDENTITY_LABEL,
    };
  }
  return log;
}

function normalizeOptionalString(value) {
  if (value === undefined || value === null) return null;
  const trimmed = String(value).trim();
  return trimmed.length > 0 ? trimmed : null;
}

module.exports = {
  MASKED_IDENTITY_LABEL,
  COMPLAINT_INCLUDE,
  sanitizeUser,
  generateTrackingSecret,
  generateRecoveryCode,
  calculateSlaDeadline,
  computeIsOverdue,
  generateNextComplaintCode,
  shouldMaskStudentIdentity,
  formatComplaintForRole,
  formatMessageForRole,
  formatAuditLogForRole,
  normalizeOptionalString,
};
