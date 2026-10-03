package com.campuscare.modules.complaint.dto;

import com.campuscare.modules.complaint.domain.*;
import com.campuscare.modules.user.domain.Role;
import jakarta.validation.constraints.*;
import lombok.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

public class ComplaintDto {

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class CreateRequest {
        @NotBlank(message = "Title is required.")
        @Size(max = 200, message = "Title must not exceed 200 characters.")
        private String title;

        @NotBlank(message = "Description is required.")
        private String description;

        @NotNull(message = "Category is required.")
        private Long categoryId;

        private Long departmentId;

        @Builder.Default
        private ComplaintType complaintType = ComplaintType.NORMAL_COMPLAINT;

        @Builder.Default
        private boolean anonymous = false;

        private List<AttachmentPayload> attachments;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class AttachmentPayload {
        @NotBlank(message = "File key is required.")
        private String fileKey;

        @NotBlank(message = "File name is required.")
        private String fileName;

        @NotBlank(message = "File type is required.")
        private String fileType;

        @NotNull(message = "File size is required.")
        private Long fileSize;

        @NotBlank(message = "File URL is required.")
        private String fileUrl;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class Response {
        private Long id;
        private String ticketId;
        private ComplaintType complaintType;
        private String title;
        private String description;
        private Long categoryId;
        private String categoryName;
        private String categoryCode;
        private Long departmentId;
        private String departmentName;
        private ComplaintPriority priority;
        private ComplaintStatus status;
        private int progressPercentage;
        private boolean anonymous;
        private boolean additionalInfoRequested;

        // Assignments
        private Long assignedDepartmentId;
        private String assignedDepartmentName;
        private Long assignedToUserId;
        private String assignedToUserName;
        private LocalDateTime assignedAt;

        // Dates
        private LocalDateTime createdAt;
        private LocalDateTime updatedAt;
        private LocalDateTime resolvedAt;
        private LocalDateTime closedAt;
        private String resolutionSummary;
        private int reopenedCount;

        // Masked/Protected Submitter Information
        private String submitterDisplayName; // "Anonymous Student" or Actual Name
        private boolean isOwner; // true if current user is owner

        // Permissions/Actions
        private boolean canReopen;
        private boolean canRate;
        private Integer rating;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class DetailResponse {
        private Response complaint;
        private List<MessageResponse> messages;
        private List<AttachmentResponse> attachments;
        private List<TimelineEventResponse> timeline;
        private FeedbackResponse feedback;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class StatusUpdateRequest {
        @NotNull(message = "Target status is required.")
        private ComplaintStatus status;

        private String resolutionSummary;
        private String note;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class AssignRequest {
        private Long departmentId;
        private Long assignedUserId;
        private String note;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class PriorityUpdateRequest {
        @NotNull(message = "Priority is required.")
        private ComplaintPriority priority;

        private String reason;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class MessageRequest {
        @NotBlank(message = "Message content is required.")
        private String content;

        @Builder.Default
        private MessageType messageType = MessageType.PUBLIC_REPLY;

        private List<AttachmentPayload> attachments;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class MessageResponse {
        private Long id;
        private Long senderId;
        private Role senderRole;
        private String senderDisplayName;
        private boolean isAnonymousSender;
        private MessageType messageType;
        private String content;
        private LocalDateTime createdAt;
        private List<AttachmentResponse> attachments;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class AttachmentResponse {
        private Long id;
        private String fileKey;
        private String fileName;
        private String fileType;
        private Long fileSize;
        private String fileUrl;
        private LocalDateTime createdAt;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class TimelineEventResponse {
        private Long id;
        private String eventType;
        private String description;
        private String actorDisplayName;
        private boolean internalOnly;
        private LocalDateTime createdAt;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class ReopenRequestDto {
        @NotBlank(message = "Reopen reason is required.")
        private String reason;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class ReopenReviewDto {
        @NotNull(message = "Decision (approve/reject) is required.")
        private Boolean approved;

        private String adminNotes;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class FeedbackRequest {
        @Min(value = 1, message = "Rating must be at least 1.")
        @Max(value = 5, message = "Rating cannot exceed 5.")
        private int rating;

        private String comments;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class FeedbackResponse {
        private Long id;
        private int rating;
        private String comments;
        private boolean anonymous;
        private LocalDateTime createdAt;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class IdentityRevealRequest {
        @NotBlank(message = "An explicit reason is required to reveal an anonymous student identity.")
        @Size(min = 10, max = 500, message = "Reason must be between 10 and 500 characters.")
        private String reason;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class IdentityRevealResponse {
        private String ticketId;
        private Long studentUserId;
        private String studentEmail;
        private String studentName;
        private String rollNumber;
        private String department;
        private String reasonProvided;
        private String authorizedByAdmin;
        private LocalDateTime revealedAt;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class AnalyticsResponse {
        private long totalComplaints;
        private long openCount;
        private long underReviewCount;
        private long inProgressCount;
        private long resolvedCount;
        private long closedCount;
        private long anonymousCount;
        private long normalCount;
        private long suggestionCount;
        private long reopenedCount;
        private double averageRating;
        private long totalFeedbacks;
        private Map<String, Long> categoryDistribution;
        private Map<String, Long> departmentDistribution;
        private Map<String, Long> priorityDistribution;
        private Map<String, Long> statusDistribution;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class DepartmentStatDto {
        private Long departmentId;
        private String departmentName;
        private long totalComplaints;
        private long openComplaints;
        private long resolvedComplaints;
        private double resolutionRate;
    }
}
