import { apiClient } from './api.client';
import type { ApiResponse } from '../types/api.types';
import type { PageResponse } from '../types/academic.types';
import type {
  ComplaintCategory,
  ComplaintItem,
  ComplaintDetail,
  ComplaintMessage,
  CreateComplaintPayload,
  AttachmentPayload,
  ComplaintStatus,
  ComplaintPriority,
  MessageType,
  ComplaintFeedback,
  GrievanceAnalytics,
  DepartmentStat,
} from '../types/complaint.types';

export const complaintService = {
  // --- Public / Student Endpoints ---
  getActiveCategories: async () => {
    const res = await apiClient.get<ApiResponse<ComplaintCategory[]>>('/complaints/categories');
    return res.data.data;
  },

  createComplaint: async (payload: CreateComplaintPayload) => {
    const res = await apiClient.post<ApiResponse<ComplaintItem>>('/complaints', payload);
    return res.data.data;
  },

  getMyComplaints: async (params?: { status?: ComplaintStatus; categoryId?: number; page?: number; size?: number }) => {
    const res = await apiClient.get<ApiResponse<PageResponse<ComplaintItem>>>('/complaints/my-complaints', { params });
    return res.data.data;
  },

  getComplaintDetails: async (id: number) => {
    const res = await apiClient.get<ApiResponse<ComplaintDetail>>(`/complaints/${id}`);
    return res.data.data;
  },

  postReply: async (id: number, content: string, attachments?: AttachmentPayload[]) => {
    const res = await apiClient.post<ApiResponse<ComplaintMessage>>(`/complaints/${id}/reply`, {
      content,
      messageType: 'PUBLIC_REPLY',
      attachments,
    });
    return res.data.data;
  },

  requestReopen: async (id: number, reason: string) => {
    const res = await apiClient.post<ApiResponse<void>>(`/complaints/${id}/reopen`, { reason });
    return res.data;
  },

  submitFeedback: async (id: number, rating: number, comments?: string) => {
    const res = await apiClient.post<ApiResponse<ComplaintFeedback>>(`/complaints/${id}/feedback`, {
      rating,
      comments,
    });
    return res.data.data;
  },

  uploadAttachment: async (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    const res = await apiClient.post<ApiResponse<AttachmentPayload>>('/complaints/attachments/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return res.data.data;
  },

  // --- Administrative Endpoints ---
  listAdminComplaints: async (params?: {
    status?: ComplaintStatus;
    priority?: ComplaintPriority;
    categoryId?: number;
    departmentId?: number;
    assignedUserId?: number;
    isAnonymous?: boolean;
    search?: string;
    page?: number;
    size?: number;
  }) => {
    const res = await apiClient.get<ApiResponse<PageResponse<ComplaintItem>>>('/admin/complaints', { params });
    return res.data.data;
  },

  getAdminComplaintDetails: async (id: number) => {
    const res = await apiClient.get<ApiResponse<ComplaintDetail>>(`/admin/complaints/${id}`);
    return res.data.data;
  },

  updateStatus: async (id: number, status: ComplaintStatus, resolutionSummary?: string, note?: string) => {
    const res = await apiClient.put<ApiResponse<ComplaintItem>>(`/admin/complaints/${id}/status`, {
      status,
      resolutionSummary,
      note,
    });
    return res.data.data;
  },

  assignComplaint: async (id: number, departmentId?: number, assignedUserId?: number, note?: string) => {
    const res = await apiClient.put<ApiResponse<ComplaintItem>>(`/admin/complaints/${id}/assign`, {
      departmentId,
      assignedUserId,
      note,
    });
    return res.data.data;
  },

  updatePriority: async (id: number, priority: ComplaintPriority, reason?: string) => {
    const res = await apiClient.put<ApiResponse<ComplaintItem>>(`/admin/complaints/${id}/priority`, {
      priority,
      reason,
    });
    return res.data.data;
  },

  postAdminMessage: async (id: number, content: string, messageType: MessageType, attachments?: AttachmentPayload[]) => {
    const res = await apiClient.post<ApiResponse<ComplaintMessage>>(`/admin/complaints/${id}/reply`, {
      content,
      messageType,
      attachments,
    });
    return res.data.data;
  },

  reviewReopen: async (id: number, approved: boolean, adminNotes?: string) => {
    const res = await apiClient.post<ApiResponse<void>>(`/admin/complaints/${id}/reopen/review`, {
      approved,
      adminNotes,
    });
    return res.data;
  },

  getAnalytics: async () => {
    const res = await apiClient.get<ApiResponse<GrievanceAnalytics>>('/admin/complaints/analytics');
    return res.data.data;
  },

  getDepartmentStatistics: async () => {
    const res = await apiClient.get<ApiResponse<DepartmentStat[]>>('/admin/complaints/analytics/departments');
    return res.data.data;
  },
};
