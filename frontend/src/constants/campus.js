export const ROLES = {
  STUDENT: 'STUDENT',
  STAFF: 'STAFF',
  HOD: 'HOD',
  ADMIN: 'ADMIN',
  DIRECTOR: 'DIRECTOR',
};

export const ROLE_LABELS = {
  STUDENT: 'Student',
  STAFF: 'Staff Handler',
  HOD: 'Head of Department',
  ADMIN: 'Administrator',
  DIRECTOR: 'Director',
};

export function getDashboardPath(role) {
  switch (role) {
    case ROLES.STUDENT:
      return '/student';
    case ROLES.STAFF:
      return '/staff';
    case ROLES.HOD:
      return '/hod';
    case ROLES.ADMIN:
      return '/admin';
    case ROLES.DIRECTOR:
      return '/director';
    default:
      return '/login';
  }
}

export const COMPLAINT_CATEGORIES = [
  'Academic Issues',
  'Examination & Results',
  'Faculty & Teaching',
  'Infrastructure & Facilities',
  'Hostel & Mess',
  'Library',
  'Laboratory',
  'IT, Wi-Fi & Portal',
  'Fee & Scholarship',
  'Administration & Docs',
  'Transport & Parking',
  'Canteen & Hygiene',
  'Harassment & Safety',
  'Sports & Co-curricular',
  'General Grievance',
];

export const DEPARTMENTS = [
  'CSE',
  'Hostel',
  'Library',
  'Administration',
  'Examination',
];

export const PRIORITIES = ['LOW', 'NORMAL', 'HIGH', 'URGENT'];

export const STATUSES = [
  'SUBMITTED',
  'UNDER_REVIEW',
  'AWAITING_ASSIGNMENT',
  'ASSIGNED',
  'IN_PROGRESS',
  'AWAITING_STUDENT_RESPONSE',
  'ESCALATED',
  'RESOLVED',
  'APPEAL_SUBMITTED',
  'REOPENED',
  'CLOSED',
  'REJECTED',
];

export const STAFF_ACTION_STATUSES = [
  'IN_PROGRESS',
  'AWAITING_STUDENT_RESPONSE',
  'RESOLVED',
  'REJECTED',
];

export const DIRECTOR_DECISION_STATUSES = [
  'REOPENED',
  'RESOLVED',
  'CLOSED',
];

export const STATUS_LABELS = {
  SUBMITTED: 'Submitted',
  UNDER_REVIEW: 'Under Review',
  AWAITING_ASSIGNMENT: 'Awaiting Assignment',
  ASSIGNED: 'Assigned',
  IN_PROGRESS: 'In Progress',
  AWAITING_STUDENT_RESPONSE: 'Awaiting Student Response',
  ESCALATED: 'Escalated',
  RESOLVED: 'Resolved',
  APPEAL_SUBMITTED: 'Appeal Submitted',
  REOPENED: 'Reopened',
  CLOSED: 'Closed',
  REJECTED: 'Rejected',
};

export const STATUS_DESCRIPTIONS = {
  SUBMITTED: 'Grievance received and queued for initial intake screening.',
  UNDER_REVIEW: 'Department HOD or Admin is reviewing details before routing.',
  AWAITING_ASSIGNMENT: 'Approved for action and awaiting handler assignment.',
  ASSIGNED: 'Assigned to a specific staff officer for investigation.',
  IN_PROGRESS: 'Active investigation or corrective action is underway.',
  AWAITING_STUDENT_RESPONSE: 'Handler requested additional clarification from the student.',
  ESCALATED: 'Elevated to Director / Executive Leadership for urgent oversight.',
  RESOLVED: 'Resolution recorded; student has a 14-day window to appeal if dissatisfied.',
  APPEAL_SUBMITTED: 'Student contested the resolution within the 14-day appeal window.',
  REOPENED: 'Case reopened by leadership for further verification or action.',
  CLOSED: 'Final closure confirmed after resolution or decision.',
  REJECTED: 'Declined with documented reason (duplicate, invalid, or out of scope).',
};

export const DEMO_ACCOUNTS = [
  {
    label: 'Admin',
    role: 'ADMIN',
    email: 'admin@campuscare.edu',
    department: 'All Departments',
  },
  {
    label: 'HOD',
    role: 'HOD',
    email: 'hod.cse@campuscare.edu',
    department: 'CSE',
  },
  {
    label: 'Staff',
    role: 'STAFF',
    email: 'staff.cse@campuscare.edu',
    department: 'CSE',
  },
  {
    label: 'Director',
    role: 'DIRECTOR',
    email: 'director@campuscare.edu',
    department: 'Executive',
  },
  {
    label: 'Student',
    role: 'STUDENT',
    email: 'student@campuscare.edu',
    department: 'CSE',
  },
];
