const bcrypt = require('bcryptjs');
const prisma = require('../src/lib/prisma');
const { ROLES, PRIORITIES, STATUSES } = require('../src/config/constants');
const {
  generateTrackingSecret,
  generateRecoveryCode,
} = require('../src/utils/complaintHelpers');

async function seedDatabase({ onlyIfEmpty = false } = {}) {
  if (onlyIfEmpty) {
    const existingUsers = await prisma.user.count();
    if (existingUsers > 0) {
      return { seeded: false, reason: 'Database already populated' };
    }
  }

  const hashedPassword = await bcrypt.hash('123456', 10);

  const demoUsers = [
    {
      name: 'Campus Admin',
      email: 'admin@campuscare.edu',
      password: hashedPassword,
      role: ROLES.ADMIN,
      department: null,
      phone: '+91-98100-10001',
      isVerified: true,
    },
    {
      name: 'Dr. Ananya Sharma',
      email: 'hod.cse@campuscare.edu',
      password: hashedPassword,
      role: ROLES.HOD,
      department: 'CSE',
      phone: '+91-98100-10002',
      isVerified: true,
    },
    {
      name: 'Prof. Rajesh Verma',
      email: 'staff.cse@campuscare.edu',
      password: hashedPassword,
      role: ROLES.STAFF,
      department: 'CSE',
      phone: '+91-98100-10003',
      isVerified: true,
    },
    {
      name: 'Dr. Vikram Mehta',
      email: 'director@campuscare.edu',
      password: hashedPassword,
      role: ROLES.DIRECTOR,
      department: null,
      phone: '+91-98100-10004',
      isVerified: true,
    },
    {
      name: 'Aarav Patel',
      email: 'student@campuscare.edu',
      password: hashedPassword,
      role: ROLES.STUDENT,
      department: 'CSE',
      phone: '+91-98100-10005',
      isVerified: true,
    },
  ];

  const userByEmail = {};
  for (const account of demoUsers) {
    const user = await prisma.user.upsert({
      where: { email: account.email },
      update: {
        name: account.name,
        role: account.role,
        department: account.department,
        phone: account.phone,
        isVerified: true,
      },
      create: account,
    });
    userByEmail[user.email] = user;
  }

  const admin = userByEmail['admin@campuscare.edu'];
  const hodCse = userByEmail['hod.cse@campuscare.edu'];
  const staffCse = userByEmail['staff.cse@campuscare.edu'];
  const director = userByEmail['director@campuscare.edu'];
  const student = userByEmail['student@campuscare.edu'];

  const now = Date.now();
  const hoursAgo = (h) => new Date(now - h * 60 * 60 * 1000);
  const hoursFromNow = (h) => new Date(now + h * 60 * 60 * 1000);

  const sampleComplaints = [
    {
      complaintCode: 'CC-2026-1001',
      trackingSecret: generateTrackingSecret(),
      recoveryCode: generateRecoveryCode(),
      title: 'Projector & HDMI display failure in CSE Lab 302',
      description:
        'The ceiling projector in CSE Lab 302 flickers continuously and shuts down within 10 minutes during afternoon practical sessions.',
      category: 'Laboratory',
      department: 'CSE',
      priority: PRIORITIES.HIGH,
      status: STATUSES.IN_PROGRESS,
      createdAt: hoursAgo(62),
      slaDeadline: hoursAgo(14),
      isSensitive: false,
      resolutionNote:
        'Technician inspected HDMI coupler; replacement lamp module ordered.',
      studentId: student.id,
      assignedToId: staffCse.id,
      messages: [
        {
          sender: student,
          content:
            'Lab batch B2 is losing 20 minutes each afternoon because slides keep dropping out.',
          isInternalNote: false,
          createdAt: hoursAgo(58),
        },
        {
          sender: staffCse,
          content:
            'Confirmed bulb thermal shutdown after 8 minutes. Vendor quote approved by lab store.',
          isInternalNote: true,
          createdAt: hoursAgo(30),
        },
        {
          sender: staffCse,
          content:
            'Hi Aarav, we inspected Lab 302 today. A replacement lamp module has been ordered and should be installed by Thursday.',
          isInternalNote: false,
          createdAt: hoursAgo(28),
        },
      ],
      auditLogs: [
        {
          actorName: student.name,
          actorRole: student.role,
          action: 'Complaint Submitted',
          createdAt: hoursAgo(62),
        },
        {
          actorName: hodCse.name,
          actorRole: hodCse.role,
          action: `Assigned to ${staffCse.name} (STAFF)`,
          createdAt: hoursAgo(40),
        },
        {
          actorName: staffCse.name,
          actorRole: staffCse.role,
          action: 'Status changed to IN_PROGRESS',
          createdAt: hoursAgo(28),
        },
      ],
    },
    {
      complaintCode: 'CC-2026-1002',
      trackingSecret: generateTrackingSecret(),
      recoveryCode: generateRecoveryCode(),
      title: 'Hostel Block B 2nd-floor water cooler leakage',
      description:
        'The drinking water cooler outside Room B-208 has been leaking continuously onto the corridor floor.',
      category: 'Hostel & Mess',
      department: 'Hostel',
      priority: PRIORITIES.URGENT,
      status: STATUSES.SUBMITTED,
      createdAt: hoursAgo(6),
      slaDeadline: hoursFromNow(18),
      isSensitive: false,
      resolutionNote: null,
      studentId: student.id,
      assignedToId: null,
      messages: [],
      auditLogs: [
        {
          actorName: student.name,
          actorRole: student.role,
          action: 'Complaint Submitted',
          createdAt: hoursAgo(6),
        },
      ],
    },
    {
      complaintCode: 'CC-2026-1003',
      trackingSecret: generateTrackingSecret(),
      recoveryCode: generateRecoveryCode(),
      title: 'Confidential review of CSE internal lab viva marking',
      description:
        'Requesting an impartial moderation review of internal viva grading due to unexplained disparities in rubric marks.',
      category: 'Academic Issues',
      department: 'CSE',
      priority: PRIORITIES.NORMAL,
      status: STATUSES.UNDER_REVIEW,
      createdAt: hoursAgo(24),
      slaDeadline: hoursFromNow(96),
      isSensitive: true,
      resolutionNote: null,
      studentId: student.id,
      assignedToId: null,
      messages: [
        {
          sender: hodCse,
          content:
            'Cross-checking raw viva score sheets with course coordinator before assigning faculty reviewer.',
          isInternalNote: true,
          createdAt: hoursAgo(18),
        },
      ],
      auditLogs: [
        {
          actorName: student.name,
          actorRole: student.role,
          action: 'Complaint Submitted',
          createdAt: hoursAgo(24),
        },
        {
          actorName: hodCse.name,
          actorRole: hodCse.role,
          action: 'Status changed to UNDER_REVIEW',
          createdAt: hoursAgo(18),
        },
      ],
    },
    {
      complaintCode: 'CC-2026-1004',
      trackingSecret: generateTrackingSecret(),
      recoveryCode: generateRecoveryCode(),
      title: 'Central Library quiet reading wing AC & Wi-Fi drop',
      description:
        'The 3rd-floor quiet study zone experiences intermittent Wi-Fi disconnects and warm airflow after 3 PM.',
      category: 'Library',
      department: 'Library',
      priority: PRIORITIES.NORMAL,
      status: STATUSES.RESOLVED,
      createdAt: hoursAgo(72),
      slaDeadline: hoursFromNow(48),
      isSensitive: false,
      resolutionNote:
        'IT & Facilities reset access point AP-LIB-03 and cleared HVAC intake filters.',
      resolvedAt: hoursAgo(8),
      studentId: student.id,
      assignedToId: admin.id,
      messages: [
        {
          sender: admin,
          content:
            'Network engineering replaced the faulty PoE switch port on floor 3 and HVAC cleaned the filter.',
          isInternalNote: false,
          createdAt: hoursAgo(8),
        },
      ],
      auditLogs: [
        {
          actorName: student.name,
          actorRole: student.role,
          action: 'Complaint Submitted',
          createdAt: hoursAgo(72),
        },
        {
          actorName: admin.name,
          actorRole: admin.role,
          action: 'Status changed to IN_PROGRESS',
          createdAt: hoursAgo(32),
        },
        {
          actorName: admin.name,
          actorRole: admin.role,
          action: 'Status changed to RESOLVED',
          createdAt: hoursAgo(8),
        },
      ],
    },
    {
      complaintCode: 'CC-2026-1005',
      trackingSecret: generateTrackingSecret(),
      recoveryCode: generateRecoveryCode(),
      title: 'Sensitive report: Late-evening harassment near Seminar Block',
      description:
        'Reporting repeated verbal intimidation near the Seminar Block exit after evening club hours.',
      category: 'Harassment & Safety',
      department: 'CSE',
      priority: PRIORITIES.URGENT,
      status: STATUSES.ESCALATED,
      createdAt: hoursAgo(27),
      slaDeadline: hoursAgo(3),
      isSensitive: true,
      resolutionNote:
        'Security footage preserved; case escalated to Director disciplinary panel.',
      studentId: student.id,
      assignedToId: staffCse.id,
      messages: [
        {
          sender: staffCse,
          content:
            'CCTV logs archived with Chief Security Officer. Escalating directly to Director.',
          isInternalNote: true,
          createdAt: hoursAgo(10),
        },
        {
          sender: director,
          content:
            'Disciplinary committee notified. Additional guard duty assigned at Seminar Block.',
          isInternalNote: false,
          createdAt: hoursAgo(5),
        },
      ],
      auditLogs: [
        {
          actorName: student.name,
          actorRole: student.role,
          action: 'Complaint Submitted',
          createdAt: hoursAgo(27),
        },
        {
          actorName: hodCse.name,
          actorRole: hodCse.role,
          action: `Assigned to ${staffCse.name} (STAFF)`,
          createdAt: hoursAgo(16),
        },
        {
          actorName: hodCse.name,
          actorRole: hodCse.role,
          action: 'Status changed to ESCALATED',
          createdAt: hoursAgo(10),
        },
      ],
    },
    {
      complaintCode: 'CC-2026-1006',
      trackingSecret: generateTrackingSecret(),
      recoveryCode: generateRecoveryCode(),
      title: 'Re-evaluation mark update missing on provisional transcript',
      description:
        'After passing the CS-304 re-evaluation, the revised grade has still not reflected in the Examination portal.',
      category: 'Examination & Results',
      department: 'Examination',
      priority: PRIORITIES.HIGH,
      status: STATUSES.APPEAL_SUBMITTED,
      createdAt: hoursAgo(96),
      slaDeadline: hoursFromNow(20),
      isSensitive: false,
      resolutionNote: 'Exam cell initially marked ticket resolved after batch sync.',
      resolvedAt: hoursAgo(40),
      appealReason:
        'Checked the portal today and the provisional transcript still shows the old grade.',
      appealedAt: hoursAgo(4),
      studentId: student.id,
      assignedToId: admin.id,
      messages: [
        {
          sender: student,
          content: 'Placement verification deadline is Friday; please re-check transcript sync.',
          isInternalNote: false,
          createdAt: hoursAgo(4),
        },
      ],
      auditLogs: [
        {
          actorName: student.name,
          actorRole: student.role,
          action: 'Complaint Submitted',
          createdAt: hoursAgo(96),
        },
        {
          actorName: admin.name,
          actorRole: admin.role,
          action: 'Status changed to RESOLVED',
          createdAt: hoursAgo(40),
        },
        {
          actorName: student.name,
          actorRole: student.role,
          action: 'Appeal Submitted',
          createdAt: hoursAgo(4),
        },
      ],
    },
  ];

  for (const item of sampleComplaints) {
    const { messages, auditLogs, ...complaintData } = item;
    const complaint = await prisma.complaint.upsert({
      where: { complaintCode: complaintData.complaintCode },
      update: {},
      create: complaintData,
    });

    const existingAuditCount = await prisma.auditLog.count({
      where: { complaintId: complaint.id },
    });
    if (existingAuditCount === 0 && auditLogs.length > 0) {
      await prisma.auditLog.createMany({
        data: auditLogs.map((log) => ({
          complaintId: complaint.id,
          actorName: log.actorName,
          actorRole: log.actorRole,
          action: log.action,
          createdAt: log.createdAt,
        })),
      });
    }

    const existingMessageCount = await prisma.message.count({
      where: { complaintId: complaint.id },
    });
    if (existingMessageCount === 0 && messages.length > 0) {
      await prisma.message.createMany({
        data: messages.map((msg) => ({
          complaintId: complaint.id,
          senderId: msg.sender.id,
          senderRole: msg.sender.role,
          senderName: msg.sender.name,
          content: msg.content,
          isInternalNote: msg.isInternalNote,
          createdAt: msg.createdAt,
        })),
      });
    }
  }

  const existingNotifications = await prisma.notification.count();
  if (existingNotifications === 0) {
    await prisma.notification.createMany({
      data: [
        {
          userId: student.id,
          title: 'Complaint Resolved',
          message:
            'CC-2026-1004 (Central Library quiet reading wing) was resolved. You may appeal within 14 days if needed.',
          complaintCode: 'CC-2026-1004',
          isRead: false,
          createdAt: hoursAgo(6),
        },
        {
          userId: staffCse.id,
          title: 'SLA Overdue Alert',
          message:
            'CC-2026-1001 (HIGH priority) has exceeded its 48h SLA deadline.',
          complaintCode: 'CC-2026-1001',
          isRead: false,
          createdAt: hoursAgo(12),
        },
        {
          userId: hodCse.id,
          title: 'Sensitive CSE Complaint',
          message:
            'CC-2026-1003 requires department review (Protected Identity).',
          complaintCode: 'CC-2026-1003',
          isRead: false,
          createdAt: hoursAgo(18),
        },
        {
          userId: admin.id,
          title: 'Student Appeal Submitted',
          message:
            'CC-2026-1006 has been appealed for transcript synchronization.',
          complaintCode: 'CC-2026-1006',
          isRead: false,
          createdAt: hoursAgo(4),
        },
        {
          userId: director.id,
          title: 'Escalation & Appeal Attention',
          message:
            'CC-2026-1005 (Escalated, Overdue) and CC-2026-1006 (Appeal) await executive review.',
          complaintCode: 'CC-2026-1005',
          isRead: false,
          createdAt: hoursAgo(4),
        },
      ],
    });
  }

  return {
    seeded: true,
    usersCount: demoUsers.length,
    complaintsCount: sampleComplaints.length,
  };
}

if (require.main === module) {
  seedDatabase({ onlyIfEmpty: false })
    .then((result) => {
      console.log('Seed completed:', result);
      return prisma.$disconnect();
    })
    .catch(async (error) => {
      console.error('Seed failed:', error);
      await prisma.$disconnect();
      process.exit(1);
    });
}

module.exports = { seedDatabase };
