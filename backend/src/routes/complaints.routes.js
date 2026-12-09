const fs = require('fs');
const express = require('express');
const prisma = require('../lib/prisma');
const {
  ROLES,
  PRIORITIES,
  VALID_PRIORITIES,
  STATUSES,
  VALID_STATUSES,
  COMPLAINT_UPDATE_ROLES,
  APPEAL_WINDOW_DAYS,
} = require('../config/constants');
const { authenticate, authorize } = require('../middleware/auth');
const { uploadMiddleware } = require('../middleware/upload');
const {
  COMPLAINT_INCLUDE,
  generateTrackingSecret,
  generateRecoveryCode,
  calculateSlaDeadline,
  generateNextComplaintCode,
  formatComplaintForRole,
  formatMessageForRole,
  formatAuditLogForRole,
  normalizeOptionalString,
} = require('../utils/complaintHelpers');

const router = express.Router();

function canAccessComplaint(complaint, user) {
  switch (user.role) {
    case ROLES.ADMIN:
    case ROLES.DIRECTOR:
      return true;
    case ROLES.STUDENT:
      return complaint.studentId === user.id;
    case ROLES.STAFF:
      return complaint.assignedToId === user.id;
    case ROLES.HOD:
      return Boolean(user.department) && complaint.department === user.department;
    default:
      return false;
  }
}

async function verifyComplaintUploadAccess(req, res, next) {
  try {
    const complaint = await prisma.complaint.findUnique({
      where: { id: req.params.id },
    });

    if (!complaint) {
      return res.status(404).json({ error: 'Complaint not found' });
    }

    if (!canAccessComplaint(complaint, req.user)) {
      return res.status(403).json({
        error: 'Forbidden: you do not have permission to attach files to this complaint',
      });
    }

    req.targetComplaint = complaint;
    return next();
  } catch (err) {
    return next(err);
  }
}

router.post(
  '/',
  authenticate,
  authorize(ROLES.STUDENT),
  async (req, res, next) => {
    try {
      const {
        title,
        description,
        category,
        department,
        priority,
        isSensitive,
      } = req.body || {};

      const cleanTitle = normalizeOptionalString(title);
      const cleanDescription = normalizeOptionalString(description);
      const cleanCategory = normalizeOptionalString(category);
      const cleanDepartment = normalizeOptionalString(department);

      if (!cleanTitle) {
        return res.status(400).json({ error: 'Title is required' });
      }
      if (!cleanDescription) {
        return res.status(400).json({ error: 'Description is required' });
      }
      if (!cleanCategory) {
        return res.status(400).json({ error: 'Category is required' });
      }
      if (!cleanDepartment) {
        return res.status(400).json({ error: 'Department is required' });
      }

      let normalizedPriority = PRIORITIES.NORMAL;
      if (priority !== undefined && priority !== null && String(priority).trim() !== '') {
        normalizedPriority = String(priority).trim().toUpperCase();
        if (!VALID_PRIORITIES.includes(normalizedPriority)) {
          return res.status(400).json({
            error: `Invalid priority. Must be one of: ${VALID_PRIORITIES.join(', ')}`,
          });
        }
      }

      if (isSensitive !== undefined && typeof isSensitive !== 'boolean') {
        return res
          .status(400)
          .json({ error: 'isSensitive must be a boolean value' });
      }

      const trackingSecret = generateTrackingSecret(6);
      const slaDeadline = calculateSlaDeadline(normalizedPriority);

      let createdComplaint = null;
      const maxAttempts = 5;
      for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
        const complaintCode = await generateNextComplaintCode(prisma, attempt);
        const recoveryCode = generateRecoveryCode(8);

        try {
          createdComplaint = await prisma.$transaction(async (tx) => {
            const complaint = await tx.complaint.create({
              data: {
                complaintCode,
                trackingSecret,
                recoveryCode,
                title: cleanTitle,
                description: cleanDescription,
                category: cleanCategory,
                department: cleanDepartment,
                priority: normalizedPriority,
                status: STATUSES.SUBMITTED,
                slaDeadline,
                isSensitive: Boolean(isSensitive),
                studentId: req.user.id,
              },
              include: COMPLAINT_INCLUDE,
            });

            await tx.auditLog.create({
              data: {
                complaintId: complaint.id,
                actorName: req.user.name,
                actorRole: req.user.role,
                action: 'Complaint Submitted',
              },
            });

            await tx.notification.create({
              data: {
                userId: req.user.id,
                title: 'Complaint Submitted',
                message: `Your complaint ${complaintCode} has been logged under ${cleanDepartment}. Tracking secret: ${trackingSecret}.`,
                complaintCode,
              },
            });

            const departmentHods = await tx.user.findMany({
              where: {
                role: ROLES.HOD,
                department: cleanDepartment,
              },
              select: { id: true },
            });

            if (departmentHods.length > 0) {
              await tx.notification.createMany({
                data: departmentHods.map((hod) => ({
                  userId: hod.id,
                  title: 'New Department Complaint',
                  message: `${complaintCode}: "${cleanTitle}" (${normalizedPriority}) submitted to ${cleanDepartment}.`,
                  complaintCode,
                })),
              });
            }

            return complaint;
          });
          break;
        } catch (err) {
          if (err.code === 'P2002' && attempt < maxAttempts - 1) {
            continue;
          }
          throw err;
        }
      }

      return res.status(201).json({
        complaint: formatComplaintForRole(createdComplaint, req.user),
      });
    } catch (err) {
      return next(err);
    }
  }
);

router.get('/', authenticate, async (req, res, next) => {
  try {
    const scopeWhere = {};

    switch (req.user.role) {
      case ROLES.STUDENT:
        scopeWhere.studentId = req.user.id;
        break;
      case ROLES.STAFF:
        scopeWhere.assignedToId = req.user.id;
        break;
      case ROLES.HOD:
        if (!req.user.department) {
          return res.status(200).json({ complaints: [] });
        }
        scopeWhere.department = req.user.department;
        break;
      case ROLES.ADMIN:
      case ROLES.DIRECTOR:
        break;
      default:
        return res.status(403).json({ error: 'Forbidden' });
    }

    const filterClauses = [scopeWhere];

    const statusFilter = normalizeOptionalString(req.query.status);
    if (statusFilter && statusFilter.toUpperCase() !== 'ALL') {
      const normalizedStatus = statusFilter.toUpperCase();
      if (!VALID_STATUSES.includes(normalizedStatus)) {
        return res.status(400).json({
          error: `Invalid status filter. Must be one of: ${VALID_STATUSES.join(', ')}`,
        });
      }
      filterClauses.push({ status: normalizedStatus });
    }

    const priorityFilter = normalizeOptionalString(req.query.priority);
    if (priorityFilter && priorityFilter.toUpperCase() !== 'ALL') {
      const normalizedPriority = priorityFilter.toUpperCase();
      if (!VALID_PRIORITIES.includes(normalizedPriority)) {
        return res.status(400).json({
          error: `Invalid priority filter. Must be one of: ${VALID_PRIORITIES.join(', ')}`,
        });
      }
      filterClauses.push({ priority: normalizedPriority });
    }

    const categoryFilter = normalizeOptionalString(req.query.category);
    if (categoryFilter && categoryFilter.toUpperCase() !== 'ALL') {
      filterClauses.push({ category: categoryFilter });
    }

    const departmentFilter = normalizeOptionalString(req.query.department);
    if (
      departmentFilter &&
      departmentFilter.toUpperCase() !== 'ALL' &&
      req.user.role !== ROLES.HOD
    ) {
      filterClauses.push({ department: departmentFilter });
    }

    const search = normalizeOptionalString(req.query.search);
    if (search) {
      const searchClauses = [
        { complaintCode: { contains: search } },
        { title: { contains: search } },
        { description: { contains: search } },
        { category: { contains: search } },
      ];
      if (
        req.user.role === ROLES.ADMIN ||
        req.user.role === ROLES.DIRECTOR
      ) {
        searchClauses.push(
          { student: { is: { name: { contains: search } } } },
          { student: { is: { email: { contains: search } } } }
        );
      }
      filterClauses.push({ OR: searchClauses });
    }

    const complaints = await prisma.complaint.findMany({
      where: { AND: filterClauses },
      include: COMPLAINT_INCLUDE,
      orderBy: { createdAt: 'desc' },
    });

    const formatted = complaints.map((complaint) =>
      formatComplaintForRole(complaint, req.user)
    );

    return res.status(200).json({ complaints: formatted });
  } catch (err) {
    return next(err);
  }
});

router.get('/:id', authenticate, async (req, res, next) => {
  try {
    const complaint = await prisma.complaint.findUnique({
      where: { id: req.params.id },
      include: {
        ...COMPLAINT_INCLUDE,
        messages: {
          orderBy: { createdAt: 'asc' },
        },
        auditLogs: {
          orderBy: { createdAt: 'asc' },
        },
      },
    });

    if (!complaint) {
      return res.status(404).json({ error: 'Complaint not found' });
    }

    if (!canAccessComplaint(complaint, req.user)) {
      return res
        .status(403)
        .json({ error: 'Forbidden: you do not have access to this complaint' });
    }

    const visibleMessages =
      req.user.role === ROLES.STUDENT
        ? complaint.messages.filter((msg) => !msg.isInternalNote)
        : complaint.messages;

    const formattedMessages = visibleMessages.map((msg) =>
      formatMessageForRole(msg, complaint, req.user)
    );

    const formattedAuditLogs = complaint.auditLogs.map((log) =>
      formatAuditLogForRole(log, complaint, req.user)
    );

    return res.status(200).json({
      complaint: formatComplaintForRole(complaint, req.user),
      messages: formattedMessages,
      auditLogs: formattedAuditLogs,
    });
  } catch (err) {
    return next(err);
  }
});

router.post(
  '/:id/attachments',
  authenticate,
  verifyComplaintUploadAccess,
  uploadMiddleware.fields([
    { name: 'file', maxCount: 1 },
    { name: 'files', maxCount: 5 },
  ]),
  async (req, res, next) => {
    const uploadedFiles = [
      ...(req.files?.file || []),
      ...(req.files?.files || []),
    ];

    try {
      if (uploadedFiles.length === 0) {
        return res.status(400).json({
          error:
            'Please attach at least one valid image (JPEG, PNG, WEBP) or PDF file (max 5MB).',
        });
      }

      const complaint = req.targetComplaint;

      const createdAttachments = await prisma.$transaction(async (tx) => {
        const records = [];
        for (const file of uploadedFiles) {
          const saved = await tx.attachment.create({
            data: {
              complaintId: complaint.id,
              fileName: file.originalname,
              fileUrl: `/uploads/${file.filename}`,
              fileType: file.mimetype,
              fileSize: file.size,
            },
          });
          records.push(saved);
        }

        await tx.auditLog.create({
          data: {
            complaintId: complaint.id,
            actorName: req.user.name,
            actorRole: req.user.role,
            action: `Attached ${records.length} evidence file${
              records.length > 1 ? 's' : ''
            }`,
          },
        });

        return records;
      });

      return res.status(201).json({ attachments: createdAttachments });
    } catch (err) {
      for (const file of uploadedFiles) {
        fs.unlink(file.path, () => {});
      }
      return next(err);
    }
  }
);

router.patch(
  '/:id',
  authenticate,
  authorize(...COMPLAINT_UPDATE_ROLES),
  async (req, res, next) => {
    try {
      const existing = await prisma.complaint.findUnique({
        where: { id: req.params.id },
      });

      if (!existing) {
        return res.status(404).json({ error: 'Complaint not found' });
      }

      if (!canAccessComplaint(existing, req.user)) {
        return res.status(403).json({
          error: 'Forbidden: you are not authorized to update this complaint',
        });
      }

      const { status, priority, department, assignedToId, resolutionNote } =
        req.body || {};

      const updateData = {};
      const auditActions = [];
      let assignedUserRecord = null;

      if (status !== undefined) {
        const normalizedStatus =
          typeof status === 'string' ? status.trim().toUpperCase() : '';
        if (!VALID_STATUSES.includes(normalizedStatus)) {
          return res.status(400).json({
            error: `Invalid status. Must be one of: ${VALID_STATUSES.join(', ')}`,
          });
        }
        if (normalizedStatus !== existing.status) {
          updateData.status = normalizedStatus;
          auditActions.push(`Status changed to ${normalizedStatus}`);
          if (normalizedStatus === STATUSES.RESOLVED) {
            updateData.resolvedAt = new Date();
          } else if (normalizedStatus === STATUSES.REOPENED) {
            updateData.resolvedAt = null;
          }
        }
      }

      if (priority !== undefined) {
        const normalizedPriority =
          typeof priority === 'string' ? priority.trim().toUpperCase() : '';
        if (!VALID_PRIORITIES.includes(normalizedPriority)) {
          return res.status(400).json({
            error: `Invalid priority. Must be one of: ${VALID_PRIORITIES.join(', ')}`,
          });
        }
        if (normalizedPriority !== existing.priority) {
          updateData.priority = normalizedPriority;
          updateData.slaDeadline = calculateSlaDeadline(
            normalizedPriority,
            existing.createdAt
          );
          auditActions.push(`Priority changed to ${normalizedPriority}`);
        }
      }

      if (department !== undefined) {
        const cleanDepartment = normalizeOptionalString(department);
        if (!cleanDepartment) {
          return res
            .status(400)
            .json({ error: 'Department cannot be empty' });
        }
        if (cleanDepartment !== existing.department) {
          updateData.department = cleanDepartment;
          auditActions.push(`Department changed to ${cleanDepartment}`);
        }
      }

      if (resolutionNote !== undefined) {
        if (resolutionNote !== null && typeof resolutionNote !== 'string') {
          return res
            .status(400)
            .json({ error: 'resolutionNote must be a string or null' });
        }
        const normalizedNote = normalizeOptionalString(resolutionNote);
        if (normalizedNote !== (existing.resolutionNote ?? null)) {
          updateData.resolutionNote = normalizedNote;
          auditActions.push(
            normalizedNote
              ? 'Resolution note updated'
              : 'Resolution note cleared'
          );
        }
      }

      if (assignedToId !== undefined) {
        if (assignedToId === null || assignedToId === '') {
          if (existing.assignedToId !== null) {
            updateData.assignedToId = null;
            auditActions.push('Handler unassigned');
          }
        } else {
          if (typeof assignedToId !== 'string') {
            return res
              .status(400)
              .json({ error: 'assignedToId must be a string user ID or null' });
          }

          const assignee = await prisma.user.findUnique({
            where: { id: assignedToId.trim() },
            select: { id: true, name: true, role: true },
          });

          if (!assignee) {
            return res
              .status(400)
              .json({ error: 'Assigned user does not exist' });
          }
          if (assignee.role === ROLES.STUDENT) {
            return res.status(400).json({
              error: 'Complaints cannot be assigned to a student account',
            });
          }

          if (assignee.id !== existing.assignedToId) {
            updateData.assignedToId = assignee.id;
            assignedUserRecord = assignee;
            auditActions.push(`Assigned to ${assignee.name} (${assignee.role})`);
          }
        }
      }

      const providedAnyAllowedField = [
        status,
        priority,
        department,
        assignedToId,
        resolutionNote,
      ].some((v) => v !== undefined);

      if (!providedAnyAllowedField) {
        return res.status(400).json({
          error:
            'Provide at least one field to update (status, priority, department, assignedToId, resolutionNote)',
        });
      }

      if (Object.keys(updateData).length === 0) {
        const unchanged = await prisma.complaint.findUnique({
          where: { id: existing.id },
          include: COMPLAINT_INCLUDE,
        });
        return res.status(200).json({
          complaint: formatComplaintForRole(unchanged, req.user),
        });
      }

      const updated = await prisma.$transaction(async (tx) => {
        const saved = await tx.complaint.update({
          where: { id: existing.id },
          data: updateData,
          include: COMPLAINT_INCLUDE,
        });

        for (const action of auditActions) {
          await tx.auditLog.create({
            data: {
              complaintId: saved.id,
              actorName: req.user.name,
              actorRole: req.user.role,
              action,
            },
          });
        }

        await tx.notification.create({
          data: {
            userId: existing.studentId,
            title: 'Complaint Updated',
            message: `${existing.complaintCode}: ${auditActions.join(' · ')}`,
            complaintCode: existing.complaintCode,
          },
        });

        if (assignedUserRecord && assignedUserRecord.id !== req.user.id) {
          await tx.notification.create({
            data: {
              userId: assignedUserRecord.id,
              title: 'Complaint Assigned to You',
              message: `${existing.complaintCode} ("${saved.title}") has been assigned to you.`,
              complaintCode: existing.complaintCode,
            },
          });
        }

        if (updateData.status === STATUSES.ESCALATED) {
          const directors = await tx.user.findMany({
            where: { role: { in: [ROLES.DIRECTOR, ROLES.ADMIN] } },
            select: { id: true },
          });
          if (directors.length > 0) {
            await tx.notification.createMany({
              data: directors
                .filter((d) => d.id !== req.user.id)
                .map((d) => ({
                  userId: d.id,
                  title: 'Case Escalated',
                  message: `${existing.complaintCode} was escalated by ${req.user.name}.`,
                  complaintCode: existing.complaintCode,
                })),
            });
          }
        }

        return saved;
      });

      return res.status(200).json({
        complaint: formatComplaintForRole(updated, req.user),
      });
    } catch (err) {
      return next(err);
    }
  }
);

router.post('/:id/messages', authenticate, async (req, res, next) => {
  try {
    const complaint = await prisma.complaint.findUnique({
      where: { id: req.params.id },
    });

    if (!complaint) {
      return res.status(404).json({ error: 'Complaint not found' });
    }

    if (!canAccessComplaint(complaint, req.user)) {
      return res
        .status(403)
        .json({ error: 'Forbidden: you do not have access to this complaint' });
    }

    const { content, isInternalNote } = req.body || {};
    const cleanContent = normalizeOptionalString(content);
    if (!cleanContent) {
      return res.status(400).json({ error: 'Message content is required' });
    }

    const internalFlag = Boolean(isInternalNote);
    if (req.user.role === ROLES.STUDENT && internalFlag) {
      return res.status(403).json({
        error: 'Students are not permitted to post internal staff notes',
      });
    }

    const createdMessage = await prisma.$transaction(async (tx) => {
      const msg = await tx.message.create({
        data: {
          complaintId: complaint.id,
          senderId: req.user.id,
          senderRole: req.user.role,
          senderName: req.user.name,
          content: cleanContent,
          isInternalNote: internalFlag,
        },
      });

      if (!internalFlag) {
        if (req.user.role === ROLES.STUDENT) {
          const recipientIds = new Set();
          if (complaint.assignedToId) {
            recipientIds.add(complaint.assignedToId);
          } else {
            const hods = await tx.user.findMany({
              where: { role: ROLES.HOD, department: complaint.department },
              select: { id: true },
            });
            for (const h of hods) recipientIds.add(h.id);
          }

          const senderLabel = complaint.isSensitive
            ? 'Protected Student'
            : req.user.name;

          if (recipientIds.size > 0) {
            await tx.notification.createMany({
              data: Array.from(recipientIds).map((uid) => ({
                userId: uid,
                title: 'New Student Message',
                message: `${complaint.complaintCode}: ${senderLabel} posted a reply.`,
                complaintCode: complaint.complaintCode,
              })),
            });
          }
        } else {
          await tx.notification.create({
            data: {
              userId: complaint.studentId,
              title: 'New Official Reply',
              message: `${complaint.complaintCode}: ${req.user.name} (${req.user.role}) posted a message.`,
              complaintCode: complaint.complaintCode,
            },
          });
        }
      }

      return msg;
    });

    return res.status(201).json({
      message: formatMessageForRole(createdMessage, complaint, req.user),
    });
  } catch (err) {
    return next(err);
  }
});

router.post(
  '/:id/appeal',
  authenticate,
  authorize(ROLES.STUDENT),
  async (req, res, next) => {
    try {
      const complaint = await prisma.complaint.findUnique({
        where: { id: req.params.id },
      });

      if (!complaint) {
        return res.status(404).json({ error: 'Complaint not found' });
      }

      if (complaint.studentId !== req.user.id) {
        return res.status(403).json({
          error: 'Forbidden: you can only appeal your own complaints',
        });
      }

      if (complaint.status !== STATUSES.RESOLVED) {
        return res.status(400).json({
          error: 'Appeals can only be submitted for complaints in RESOLVED status',
        });
      }

      if (complaint.resolvedAt) {
        const windowMs = APPEAL_WINDOW_DAYS * 24 * 60 * 60 * 1000;
        const elapsedMs = Date.now() - new Date(complaint.resolvedAt).getTime();
        if (elapsedMs > windowMs) {
          return res.status(400).json({
            error: `The ${APPEAL_WINDOW_DAYS}-day appeal window has expired for this complaint`,
          });
        }
      }

      const cleanAppealReason = normalizeOptionalString(req.body?.appealReason);
      if (!cleanAppealReason) {
        return res
          .status(400)
          .json({ error: 'Appeal reason is required' });
      }

      const updated = await prisma.$transaction(async (tx) => {
        const saved = await tx.complaint.update({
          where: { id: complaint.id },
          data: {
            status: STATUSES.APPEAL_SUBMITTED,
            appealReason: cleanAppealReason,
            appealedAt: new Date(),
          },
          include: COMPLAINT_INCLUDE,
        });

        await tx.auditLog.create({
          data: {
            complaintId: complaint.id,
            actorName: req.user.name,
            actorRole: req.user.role,
            action: 'Appeal Submitted',
          },
        });

        const authorities = await tx.user.findMany({
          where: {
            OR: [
              { role: ROLES.ADMIN },
              { role: ROLES.DIRECTOR },
              { role: ROLES.HOD, department: complaint.department },
            ],
          },
          select: { id: true },
        });

        if (authorities.length > 0) {
          await tx.notification.createMany({
            data: authorities.map((authUser) => ({
              userId: authUser.id,
              title: 'Appeal Submitted',
              message: `${complaint.complaintCode} was appealed for review.`,
              complaintCode: complaint.complaintCode,
            })),
          });
        }

        return saved;
      });

      return res.status(200).json({
        complaint: formatComplaintForRole(updated, req.user),
      });
    } catch (err) {
      return next(err);
    }
  }
);

module.exports = router;
