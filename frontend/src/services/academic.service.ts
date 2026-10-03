import { apiClient } from './api.client';
import type { ApiResponse } from '../types/api.types';
import type {
  Department,
  Course,
  Section,
  Subject,
  StudentProfile,
  FacultyProfile,
  AttendanceRecord,
  AttendanceCorrection,
  OverallAttendanceAnalytics,
  AttendanceStatus,
  CorrectionStatus,
  Notice,
  NoticeCategory,
  NoticePriority,
  EventItem,
  EventRegistration,
  AssignmentItem,
  AssignmentSubmissionItem,
  MarkItem,
  AssessmentType,
  AcademicSummary,
  TimetableSlot,
  DocumentMetadata,
  NotificationItem,
  PageResponse,
} from '../types/academic.types';

export const academicService = {
  // --- Departments ---
  getDepartments: async (page = 0, size = 10, search?: string) => {
    const params: Record<string, unknown> = { page, size };
    if (search) params.search = search;
    const res = await apiClient.get<ApiResponse<PageResponse<Department>>>('/academic/departments', { params });
    return res.data.data;
  },

  createDepartment: async (dept: { code: string; name: string; description?: string }) => {
    const res = await apiClient.post<ApiResponse<Department>>('/academic/departments', dept);
    return res.data.data;
  },

  updateDepartment: async (id: number, dept: { code?: string; name?: string; description?: string; isActive?: boolean }) => {
    const res = await apiClient.put<ApiResponse<Department>>(`/academic/departments/${id}`, dept);
    return res.data.data;
  },

  // --- Academic Structure (Courses & Sections) ---
  getCoursesByDepartment: async (departmentId: number) => {
    const res = await apiClient.get<ApiResponse<Course[]>>(`/academic/structure/courses?departmentId=${departmentId}`);
    return res.data.data;
  },

  getSectionsByCourseAndSemester: async (courseId: number, semester: number) => {
    const res = await apiClient.get<ApiResponse<Section[]>>(`/academic/structure/sections?courseId=${courseId}&semester=${semester}`);
    return res.data.data;
  },

  // --- Subjects ---
  getSubjects: async (page = 0, size = 10, departmentId?: number, semester?: number, search?: string) => {
    const params: Record<string, unknown> = { page, size };
    if (departmentId) params.departmentId = departmentId;
    if (semester) params.semester = semester;
    if (search) params.search = search;
    const res = await apiClient.get<ApiResponse<PageResponse<Subject>>>('/academic/subjects', { params });
    return res.data.data;
  },

  assignFacultyToSubject: async (subjectId: number, facultyId: number) => {
    const res = await apiClient.put<ApiResponse<Subject>>(`/academic/subjects/${subjectId}/assign-faculty?facultyId=${facultyId}`);
    return res.data.data;
  },

  // --- User Profiles ---
  getStudentProfile: async (userId: number) => {
    const res = await apiClient.get<ApiResponse<StudentProfile>>(`/users/profile/student/${userId}`);
    return res.data.data;
  },

  updateStudentProfile: async (userId: number, data: Partial<StudentProfile>) => {
    const res = await apiClient.put<ApiResponse<StudentProfile>>(`/users/profile/student/${userId}`, data);
    return res.data.data;
  },

  getFacultyProfile: async (userId: number) => {
    const res = await apiClient.get<ApiResponse<FacultyProfile>>(`/users/profile/faculty/${userId}`);
    return res.data.data;
  },

  updateFacultyProfile: async (userId: number, data: Partial<FacultyProfile>) => {
    const res = await apiClient.put<ApiResponse<FacultyProfile>>(`/users/profile/faculty/${userId}`, data);
    return res.data.data;
  },

  // --- Attendance (Manual One-by-One Marking) ---
  markAttendance: async (data: { studentId: number; subjectId: number; attendanceDate: string; status: AttendanceStatus; remarks?: string }) => {
    const res = await apiClient.post<ApiResponse<AttendanceRecord>>('/attendance/mark', data);
    return res.data.data;
  },

  getStudentAttendance: async (studentId: number, subjectId?: number, fromDate?: string, toDate?: string) => {
    const params: Record<string, unknown> = {};
    if (subjectId) params.subjectId = subjectId;
    if (fromDate) params.fromDate = fromDate;
    if (toDate) params.toDate = toDate;
    const res = await apiClient.get<ApiResponse<AttendanceRecord[]>>(`/attendance/student/${studentId}`, { params });
    return res.data.data;
  },

  getAttendanceAnalytics: async (studentId: number) => {
    const res = await apiClient.get<ApiResponse<OverallAttendanceAnalytics>>(`/attendance/analytics/${studentId}`);
    return res.data.data;
  },

  submitAttendanceCorrection: async (data: { attendanceRecordId: number; requestedStatus: AttendanceStatus; reason: string; supportingDocUrl?: string }) => {
    const res = await apiClient.post<ApiResponse<AttendanceCorrection>>('/attendance/corrections', data);
    return res.data.data;
  },

  reviewAttendanceCorrection: async (correctionId: number, data: { status: CorrectionStatus; reviewComments?: string }) => {
    const res = await apiClient.put<ApiResponse<AttendanceCorrection>>(`/attendance/corrections/${correctionId}/review`, data);
    return res.data.data;
  },

  // --- Notices ---
  getNoticeFeed: async (params?: { category?: NoticeCategory; priority?: NoticePriority; search?: string; page?: number; size?: number }) => {
    const res = await apiClient.get<ApiResponse<PageResponse<Notice>>>('/notices/feed', { params });
    return res.data.data;
  },

  createNotice: async (notice: { title: string; content: string; category: NoticeCategory; priority: NoticePriority; targetAudience: string; departmentId?: number; expiryDate?: string }) => {
    const res = await apiClient.post<ApiResponse<Notice>>('/notices', notice);
    return res.data.data;
  },

  deleteNotice: async (id: number) => {
    const res = await apiClient.delete<ApiResponse<void>>(`/notices/${id}`);
    return res.data;
  },

  // --- Events ---
  getEvents: async (params?: { category?: string; status?: string; search?: string; page?: number; size?: number }) => {
    const res = await apiClient.get<ApiResponse<PageResponse<EventItem>>>('/events', { params });
    return res.data.data;
  },

  registerForEvent: async (eventId: number) => {
    const res = await apiClient.post<ApiResponse<EventRegistration>>(`/events/${eventId}/register`);
    return res.data.data;
  },

  cancelEventRegistration: async (eventId: number) => {
    const res = await apiClient.delete<ApiResponse<void>>(`/events/${eventId}/register`);
    return res.data;
  },

  // --- Assignments ---
  getAssignments: async (subjectId: number, page = 0, size = 10) => {
    const res = await apiClient.get<ApiResponse<PageResponse<AssignmentItem>>>(`/assignments/subject/${subjectId}`, { params: { page, size } });
    return res.data.data;
  },

  createAssignment: async (data: { subjectId: number; title: string; description?: string; deadline: string; maxMarks: number; attachmentUrl?: string }) => {
    const res = await apiClient.post<ApiResponse<AssignmentItem>>('/assignments', data);
    return res.data.data;
  },

  submitAssignment: async (assignmentId: number, data: { submissionText?: string; fileUrl?: string; fileName?: string }) => {
    const res = await apiClient.post<ApiResponse<AssignmentSubmissionItem>>(`/assignments/${assignmentId}/submit`, data);
    return res.data.data;
  },

  gradeAssignmentSubmission: async (submissionId: number, data: { obtainedMarks: number; feedback?: string }) => {
    const res = await apiClient.put<ApiResponse<AssignmentSubmissionItem>>(`/assignments/submissions/${submissionId}/grade`, data);
    return res.data.data;
  },

  // --- Marks & Academic Performance ---
  recordMark: async (data: { subjectId: number; studentId: number; assessmentType: AssessmentType; maxMarks: number; obtainedMarks: number; remarks?: string }) => {
    const res = await apiClient.post<ApiResponse<MarkItem>>('/marks', data);
    return res.data.data;
  },

  getStudentMarks: async (studentId: number, subjectId?: number) => {
    const params = subjectId ? { subjectId } : {};
    const res = await apiClient.get<ApiResponse<MarkItem[]>>(`/marks/student/${studentId}`, { params });
    return res.data.data;
  },

  getStudentAcademicSummary: async (studentId: number) => {
    const res = await apiClient.get<ApiResponse<AcademicSummary>>(`/marks/student/${studentId}/summary`);
    return res.data.data;
  },

  // --- Timetable ---
  getClassTimetable: async (departmentId: number, semester: number, section: string) => {
    const res = await apiClient.get<ApiResponse<TimetableSlot[]>>('/timetable/class', {
      params: { departmentId, semester, section },
    });
    return res.data.data;
  },

  getFacultyTimetable: async (facultyId: number) => {
    const res = await apiClient.get<ApiResponse<TimetableSlot[]>>(`/timetable/faculty/${facultyId}`);
    return res.data.data;
  },

  createTimetableEntry: async (entry: { subjectId: number; departmentId: number; facultyId: number; dayOfWeek: string; startTime: string; endTime: string; roomNumber: string; section: string; semester: number }) => {
    const res = await apiClient.post<ApiResponse<TimetableSlot>>('/timetable', entry);
    return res.data.data;
  },

  // --- Documents ---
  getDocuments: async (params?: { category?: string; departmentId?: number; search?: string; page?: number; size?: number }) => {
    const res = await apiClient.get<ApiResponse<PageResponse<DocumentMetadata>>>('/documents', { params });
    return res.data.data;
  },

  // --- Notifications ---
  getNotifications: async (page = 0, size = 20, unreadOnly = false) => {
    const res = await apiClient.get<ApiResponse<PageResponse<NotificationItem>>>('/notifications', {
      params: { page, size, unreadOnly },
    });
    return res.data.data;
  },

  getUnreadNotificationCount: async () => {
    const res = await apiClient.get<ApiResponse<{ unreadCount: number }>>('/notifications/unread-count');
    return res.data.data.unreadCount;
  },

  markNotificationAsRead: async (id: number) => {
    await apiClient.put<ApiResponse<void>>(`/notifications/${id}/read`);
  },

  markAllNotificationsAsRead: async () => {
    await apiClient.put<ApiResponse<void>>('/notifications/mark-all-read');
  },
};
