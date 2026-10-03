export type ComplaintType = 'NORMAL_COMPLAINT' | 'ANONYMOUS_COMPLAINT' | 'SUGGESTION';
export type ComplaintStatus = 'SUBMITTED' | 'UNDER_REVIEW' | 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED';
export type ComplaintPriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
export type MessageType = 'PUBLIC_REPLY' | 'INTERNAL_NOTE' | 'ADDITIONAL_INFO_REQUEST' | 'ADDITIONAL_INFO_RESPONSE';

export interface ComplaintCategory {
  id: number;
  code: string;
  name: string;
  description?: string;
  active: boolean;
}

export interface AttachmentPayload {
  fileKey: string;
  fileName: string;
  fileType: string;
  fileSize: number;
  fileUrl: string;
}

export interface ComplaintAttachment {
  id: number;
  fileKey: string;
  fileName: string;
  fileType: string;
  fileSize: number;
  fileUrl: string;
  createdAt: string;
}

export interface ComplaintMessage {
  id: number;
  senderId?: number;
  senderRole: string;
  senderDisplayName: string;
  anonymousSender: boolean;
  messageType: MessageType;
  content: string;
  createdAt: string;
  attachments?: ComplaintAttachment[];
}

export interface ComplaintTimelineEvent {
  id: number;
  eventType: string;
  description: string;
  actorDisplayName: string;
  internalOnly: boolean;
  createdAt: string;
}

export interface ComplaintFeedback {
  id: number;
  rating: number;
  comments?: string;
  anonymous: boolean;
  createdAt: string;
}

export interface ComplaintItem {
  id: number;
  ticketId: string;
  complaintType: ComplaintType;
  title: string;
  description: string;
  categoryId: number;
  categoryName: string;
  categoryCode: string;
  departmentId?: number;
  departmentName?: string;
  priority: ComplaintPriority;
  status: ComplaintStatus;
  progressPercentage: number;
  anonymous: boolean;
  additionalInfoRequested: boolean;
  assignedDepartmentId?: number;
  assignedDepartmentName?: string;
  assignedToUserId?: number;
  assignedToUserName?: string;
  assignedAt?: string;
  createdAt: string;
  updatedAt: string;
  resolvedAt?: string;
  closedAt?: string;
  resolutionSummary?: string;
  reopenedCount: number;
  submitterDisplayName: string;
  isOwner: boolean;
  canReopen: boolean;
  canRate: boolean;
  rating?: number;
}

export interface ComplaintDetail {
  complaint: ComplaintItem;
  messages: ComplaintMessage[];
  attachments: ComplaintAttachment[];
  timeline: ComplaintTimelineEvent[];
  feedback?: ComplaintFeedback;
}

export interface CreateComplaintPayload {
  title: string;
  description: string;
  categoryId: number;
  departmentId?: number;
  complaintType?: ComplaintType;
  anonymous: boolean;
  attachments?: AttachmentPayload[];
}

export interface GrievanceAnalytics {
  totalComplaints: number;
  openCount: number;
  underReviewCount: number;
  inProgressCount: number;
  resolvedCount: number;
  closedCount: number;
  anonymousCount: number;
  normalCount: number;
  reopenedCount: number;
  averageRating: number;
  totalFeedbacks: number;
  categoryDistribution: Record<string, number>;
  departmentDistribution: Record<string, number>;
  priorityDistribution: Record<string, number>;
  statusDistribution: Record<string, number>;
}

export interface DepartmentStat {
  departmentId: number;
  departmentName: string;
  totalComplaints: number;
  openComplaints: number;
  resolvedComplaints: number;
  resolutionRate: number;
}
