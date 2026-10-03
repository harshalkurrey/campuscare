// Academic & Core Module Types for Campus Care

export interface PageResponse<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  last: boolean;
}

export interface Department {
  id: number;
  code: string;
  name: string;
  description?: string;
  isActive: boolean;
  createdAt: string;
}

export interface Course {
  id: number;
  code: string;
  name: string;
  departmentId: number;
  departmentName: string;
  totalSemesters: number;
  credits: number;
  isActive: boolean;
}

export interface Section {
  id: number;
  courseId: number;
  courseName: string;
  semester: number;
  sectionName: string;
  academicYear: string;
  capacity: number;
}

export interface Subject {
  id: number;
  code: string;
  name: string;
  departmentId: number;
  departmentName: string;
  semester: number;
  credits: number;
  facultyId?: number;
  facultyEmail?: string;
  facultyName?: string;
  isActive: boolean;
}

// User Profiles
export interface StudentProfile {
  id: number;
  userId: number;
  rollNumber: string;
  firstName: string;
  lastName: string;
  department?: string;
  currentSemester: number;
  sectionName?: string;
  phone?: string;
  profileImageUrl?: string;
}

export interface FacultyProfile {
  id: number;
  userId: number;
  facultyId: string;
  firstName: string;
  lastName: string;
  department?: string;
  designation?: string;
  phone?: string;
  profileImageUrl?: string;
}

// Attendance
export type AttendanceStatus = 'PRESENT' | 'ABSENT' | 'LATE' | 'EXCUSED';
export type CorrectionStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export interface AttendanceRecord {
  id: number;
  studentId: number;
  studentEmail: string;
  subjectId: number;
  subjectCode: string;
  subjectName: string;
  facultyId: number;
  attendanceDate: string;
  status: AttendanceStatus;
  remarks?: string;
  markedAt: string;
}

export interface AttendanceCorrection {
  id: number;
  attendanceRecordId: number;
  attendanceDate: string;
  subjectName: string;
  currentStatus: AttendanceStatus;
  requestedStatus: AttendanceStatus;
  reason: string;
  supportingDocUrl?: string;
  status: CorrectionStatus;
  reviewedByFacultyId?: number;
  reviewedAt?: string;
  reviewComments?: string;
  createdAt: string;
}

export interface SubjectAttendanceAnalytics {
  subjectId: number;
  subjectName: string;
  subjectCode: string;
  totalClasses: number;
  presentCount: number;
  absentCount: number;
  attendancePercentage: number;
}

export interface OverallAttendanceAnalytics {
  studentId: number;
  totalClasses: number;
  presentCount: number;
  absentCount: number;
  attendancePercentage: number;
  subjectAnalytics: SubjectAttendanceAnalytics[];
}

// Notices
export type NoticeCategory = 'ACADEMIC' | 'EXAM' | 'ADMINISTRATIVE' | 'EVENT' | 'URGENT' | 'GENERAL';
export type NoticePriority = 'LOW' | 'NORMAL' | 'HIGH' | 'CRITICAL';
export type TargetAudience = 'ALL' | 'STUDENT' | 'FACULTY' | 'DEPARTMENT';

export interface Notice {
  id: number;
  title: string;
  content: string;
  category: NoticeCategory;
  priority: NoticePriority;
  targetAudience: TargetAudience;
  departmentId?: number;
  departmentName?: string;
  publishedById: number;
  publisherEmail: string;
  isPublished: boolean;
  publishDate: string;
  expiryDate?: string;
  createdAt: string;
}

// Events
export type EventCategory = 'WORKSHOP' | 'SEMINAR' | 'CULTURAL' | 'SPORTS' | 'TECHNICAL' | 'GENERAL';
export type EventStatus = 'DRAFT' | 'UPCOMING' | 'ONGOING' | 'COMPLETED' | 'CANCELLED';

export interface EventItem {
  id: number;
  title: string;
  description?: string;
  venue: string;
  startTime: string;
  endTime: string;
  category: EventCategory;
  organizer: string;
  registrationRequired: boolean;
  capacity?: number;
  registeredCount: number;
  status: EventStatus;
  createdById: number;
  isUserRegistered?: boolean;
}

export interface EventRegistration {
  id: number;
  eventId: number;
  eventTitle: string;
  studentId: number;
  studentEmail: string;
  registeredAt: string;
  status: string;
}

// Assignments
export type AssignmentStatus = 'DRAFT' | 'PUBLISHED' | 'CLOSED' | 'ARCHIVED';
export type SubmissionStatus = 'SUBMITTED' | 'LATE' | 'REVIEWED';

export interface AssignmentItem {
  id: number;
  subjectId: number;
  subjectName: string;
  subjectCode: string;
  facultyId: number;
  facultyEmail: string;
  title: string;
  description?: string;
  deadline: string;
  maxMarks: number;
  attachmentUrl?: string;
  status: AssignmentStatus;
  createdAt: string;
}

export interface AssignmentSubmissionItem {
  id: number;
  assignmentId: number;
  assignmentTitle: string;
  studentId: number;
  studentEmail: string;
  submissionText?: string;
  fileUrl?: string;
  fileName?: string;
  status: SubmissionStatus;
  obtainedMarks?: number;
  feedback?: string;
  submittedAt: string;
  reviewedAt?: string;
}

// Marks & Academic Performance
export type AssessmentType = 'INTERNAL_1' | 'INTERNAL_2' | 'PRACTICAL' | 'ASSIGNMENT' | 'END_SEMESTER';

export interface MarkItem {
  id: number;
  studentId: number;
  studentEmail: string;
  subjectId: number;
  subjectName: string;
  subjectCode: string;
  facultyId: number;
  assessmentType: AssessmentType;
  maxMarks: number;
  obtainedMarks: number;
  remarks?: string;
  createdAt: string;
}

export interface SubjectMarksSummary {
  subjectId: number;
  subjectCode: string;
  subjectName: string;
  credits: number;
  obtainedMarks: number;
  maxMarks: number;
  percentage: number;
  assessments: MarkItem[];
}

export interface AcademicSummary {
  studentId: number;
  totalObtainedMarks: number;
  totalMaxMarks: number;
  aggregatePercentage: number;
  estimatedGpa: number;
  subjects: SubjectMarksSummary[];
}

// Timetable
export type DayOfWeek = 'MONDAY' | 'TUESDAY' | 'WEDNESDAY' | 'THURSDAY' | 'FRIDAY' | 'SATURDAY' | 'SUNDAY';

export interface TimetableSlot {
  id: number;
  subjectId: number;
  subjectName: string;
  subjectCode: string;
  facultyId: number;
  facultyEmail: string;
  departmentId: number;
  departmentName: string;
  dayOfWeek: DayOfWeek;
  startTime: string;
  endTime: string;
  roomNumber: string;
  section: string;
  semester: number;
}

// Documents
export type DocumentCategory = 'SYLLABUS' | 'NOTES' | 'CIRCULAR' | 'ASSIGNMENT' | 'FORM' | 'OTHER';

export interface DocumentMetadata {
  id: number;
  title: string;
  description?: string;
  category: DocumentCategory;
  fileKey: string;
  fileName: string;
  fileType: string;
  fileSize: number;
  fileUrl: string;
  departmentId?: number;
  departmentName?: string;
  targetRole?: string;
  uploaderId: number;
  uploaderEmail: string;
  createdAt: string;
}

// Notifications
export type NotificationType = 'ACADEMIC' | 'ATTENDANCE' | 'ASSIGNMENT' | 'EVENT' | 'NOTICE' | 'SECURITY' | 'SYSTEM';

export interface NotificationItem {
  id: number;
  title: string;
  message: string;
  type: NotificationType;
  referenceId?: string;
  referenceType?: string;
  isRead: boolean;
  createdAt: string;
}
