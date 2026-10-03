package com.campuscare.modules.complaint.service;

import com.campuscare.common.dto.PageResponse;
import com.campuscare.common.exception.ForbiddenException;
import com.campuscare.common.exception.InvalidRequestException;
import com.campuscare.common.exception.ResourceNotFoundException;
import com.campuscare.modules.academic.domain.Department;
import com.campuscare.modules.academic.repository.DepartmentRepository;
import com.campuscare.modules.audit.service.AuditLogService;
import com.campuscare.modules.complaint.domain.*;
import com.campuscare.modules.complaint.dto.ComplaintDto;
import com.campuscare.modules.complaint.repository.*;
import com.campuscare.modules.notification.domain.NotificationType;
import com.campuscare.modules.notification.service.NotificationService;
import com.campuscare.modules.user.domain.Role;
import com.campuscare.modules.user.domain.StudentProfile;
import com.campuscare.modules.user.domain.User;
import com.campuscare.modules.user.repository.StudentProfileRepository;
import com.campuscare.modules.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ComplaintService {

    private final ComplaintRepository complaintRepository;
    private final ComplaintCategoryRepository categoryRepository;
    private final ComplaintIdentityMappingRepository identityMappingRepository;
    private final ComplaintMessageRepository messageRepository;
    private final ComplaintAttachmentRepository attachmentRepository;
    private final ComplaintTimelineEventRepository timelineEventRepository;
    private final ComplaintReopenRequestRepository reopenRequestRepository;
    private final ComplaintFeedbackRepository feedbackRepository;
    private final DepartmentRepository departmentRepository;
    private final UserRepository userRepository;
    private final StudentProfileRepository studentProfileRepository;
    private final TicketIdGenerator ticketIdGenerator;
    private final PriorityEngineService priorityEngineService;
    private final NotificationService notificationService;
    private final AuditLogService auditLogService;

    // =========================================================================
    // STUDENT COMPLAINT OPERATIONS
    // =========================================================================

    @Transactional
    public ComplaintDto.Response createComplaint(Long studentUserId, ComplaintDto.CreateRequest req) {
        User student = userRepository.findById(studentUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Student user not found: " + studentUserId));

        if (student.getRole() != Role.STUDENT) {
            throw new InvalidRequestException("Only students can register complaints/suggestions.");
        }

        ComplaintCategory category = categoryRepository.findById(req.getCategoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Complaint category not found: " + req.getCategoryId()));

        if (!category.isActive()) {
            throw new InvalidRequestException("Selected complaint category is currently inactive.");
        }

        Department department = null;
        if (req.getDepartmentId() != null) {
            department = departmentRepository.findById(req.getDepartmentId())
                    .orElseThrow(() -> new ResourceNotFoundException("Department not found: " + req.getDepartmentId()));
        }

        ComplaintType cType = req.getComplaintType() != null ? req.getComplaintType() :
                (req.isAnonymous() ? ComplaintType.ANONYMOUS_COMPLAINT : ComplaintType.NORMAL_COMPLAINT);

        // Calculate deterministic priority
        ComplaintPriority priority = priorityEngineService.calculatePriority(
                req.getTitle(), req.getDescription(), category.getCode(), cType
        );

        String ticketId = ticketIdGenerator.generateTicketId();

        Complaint complaint = Complaint.builder()
                .ticketId(ticketId)
                .complaintType(cType)
                .title(req.getTitle().trim())
                .description(req.getDescription().trim())
                .category(category)
                .department(department)
                .priority(priority)
                .status(ComplaintStatus.SUBMITTED)
                .anonymous(req.isAnonymous())
                .build();

        Complaint savedComplaint = complaintRepository.save(complaint);

        // Create Secure Protected Identity Mapping
        String trackingHash = generateSha256(ticketId + ":" + studentUserId + ":" + System.currentTimeMillis());
        ComplaintIdentityMapping mapping = ComplaintIdentityMapping.builder()
                .complaint(savedComplaint)
                .student(student)
                .trackingHash(trackingHash)
                .build();
        identityMappingRepository.save(mapping);

        // Handle Attachments
        if (req.getAttachments() != null && !req.getAttachments().isEmpty()) {
            for (ComplaintDto.AttachmentPayload att : req.getAttachments()) {
                ComplaintAttachment attachment = ComplaintAttachment.builder()
                        .complaint(savedComplaint)
                        .fileKey(att.getFileKey())
                        .fileName(att.getFileName())
                        .fileType(att.getFileType())
                        .fileSize(att.getFileSize())
                        .fileUrl(att.getFileUrl())
                        .uploader(student)
                        .anonymousUploader(req.isAnonymous())
                        .build();
                attachmentRepository.save(attachment);
            }
        }

        // Timeline entry
        String actorDisplay = req.isAnonymous() ? "Anonymous Student" : getStudentFullName(student);
        timelineEventRepository.save(ComplaintTimelineEvent.builder()
                .complaint(savedComplaint)
                .eventType("SUBMITTED")
                .description(cType == ComplaintType.SUGGESTION ? "Suggestion submitted." : "Complaint submitted.")
                .actor(student)
                .actorDisplayName(actorDisplay)
                .internalOnly(false)
                .build());

        // Audit Log
        auditLogService.log("CREATE_COMPLAINT", "COMPLAINT",
                String.format("Ticket %s created. Type: %s, Anonymous: %b", ticketId, cType, req.isAnonymous()));

        // Notification to student
        notificationService.sendNotification(
                studentUserId,
                "Complaint Registered: " + ticketId,
                "Your " + (cType == ComplaintType.SUGGESTION ? "suggestion" : "complaint") + " has been successfully submitted.",
                NotificationType.SYSTEM,
                ticketId,
                "COMPLAINT"
        );

        return mapToResponse(savedComplaint, true, null);
    }

    @Transactional(readOnly = true)
    public PageResponse<ComplaintDto.Response> getStudentComplaints(
            Long studentUserId, ComplaintStatus status, Long categoryId, Pageable pageable
    ) {
        List<Long> complaintIds = identityMappingRepository.findComplaintIdsByStudentId(studentUserId);
        if (complaintIds.isEmpty()) {
            return PageResponse.from(Page.empty(pageable), Collections.emptyList());
        }

        Page<Complaint> page = complaintRepository.findStudentComplaints(complaintIds, status, categoryId, pageable);
        List<ComplaintDto.Response> content = page.getContent().stream()
                .map(c -> mapToResponse(c, true, null))
                .toList();

        return PageResponse.from(page, content);
    }

    @Transactional(readOnly = true)
    public ComplaintDto.DetailResponse getComplaintDetailsForStudent(Long studentUserId, Long complaintId) {
        verifyStudentOwnership(studentUserId, complaintId);

        Complaint complaint = complaintRepository.findById(complaintId)
                .orElseThrow(() -> new ResourceNotFoundException("Complaint not found: " + complaintId));

        // Student messages (exclude INTERNAL_NOTE)
        List<ComplaintMessage> messages = messageRepository.findByComplaintIdAndMessageTypeNotOrderByCreatedAtAsc(
                complaintId, MessageType.INTERNAL_NOTE
        );

        List<ComplaintAttachment> attachments = attachmentRepository.findByComplaintId(complaintId);
        List<ComplaintTimelineEvent> timeline = timelineEventRepository.findByComplaintIdAndInternalOnlyFalseOrderByCreatedAtAsc(complaintId);
        ComplaintFeedback feedback = feedbackRepository.findByComplaintId(complaintId).orElse(null);

        return buildDetailResponse(complaint, messages, attachments, timeline, feedback, true);
    }

    // =========================================================================
    // ADMIN / FACULTY COMPLAINT OPERATIONS
    // =========================================================================

    @Transactional(readOnly = true)
    public PageResponse<ComplaintDto.Response> getAdminComplaints(
            ComplaintStatus status,
            ComplaintPriority priority,
            Long categoryId,
            Long departmentId,
            Long assignedUserId,
            Boolean isAnonymous,
            String search,
            LocalDateTime fromDate,
            LocalDateTime toDate,
            Pageable pageable
    ) {
        Page<Complaint> page = complaintRepository.findAdminFiltered(
                status, priority, categoryId, departmentId, assignedUserId, isAnonymous, search, fromDate, toDate, pageable
        );

        List<ComplaintDto.Response> content = page.getContent().stream()
                .map(c -> {
                    String submitterName = "Anonymous Student";
                    if (!c.isAnonymous()) {
                        ComplaintIdentityMapping map = identityMappingRepository.findByComplaintId(c.getId()).orElse(null);
                        if (map != null) {
                            submitterName = getStudentFullName(map.getStudent());
                        }
                    }
                    return mapToResponse(c, false, submitterName);
                })
                .toList();

        return PageResponse.from(page, content);
    }

    @Transactional(readOnly = true)
    public ComplaintDto.DetailResponse getComplaintDetailsForAdmin(Long complaintId) {
        Complaint complaint = complaintRepository.findById(complaintId)
                .orElseThrow(() -> new ResourceNotFoundException("Complaint not found: " + complaintId));

        // Admin sees all messages (including INTERNAL_NOTE)
        List<ComplaintMessage> messages = messageRepository.findByComplaintIdOrderByCreatedAtAsc(complaintId);
        List<ComplaintAttachment> attachments = attachmentRepository.findByComplaintId(complaintId);
        List<ComplaintTimelineEvent> timeline = timelineEventRepository.findByComplaintIdOrderByCreatedAtAsc(complaintId);
        ComplaintFeedback feedback = feedbackRepository.findByComplaintId(complaintId).orElse(null);

        String submitterName = "Anonymous Student";
        if (!complaint.isAnonymous()) {
            ComplaintIdentityMapping map = identityMappingRepository.findByComplaintId(complaint.getId()).orElse(null);
            if (map != null) {
                submitterName = getStudentFullName(map.getStudent());
            }
        }

        return buildDetailResponse(complaint, messages, attachments, timeline, feedback, false, submitterName);
    }

    @Transactional
    public ComplaintDto.Response updateStatus(Long staffUserId, Long complaintId, ComplaintDto.StatusUpdateRequest req) {
        Complaint complaint = complaintRepository.findById(complaintId)
                .orElseThrow(() -> new ResourceNotFoundException("Complaint not found: " + complaintId));

        User staff = userRepository.findById(staffUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Staff user not found: " + staffUserId));

        ComplaintStatus currentStatus = complaint.getStatus();
        ComplaintStatus newStatus = req.getStatus();

        if (!currentStatus.canTransitionTo(newStatus)) {
            throw new InvalidRequestException(String.format("Invalid status transition from %s to %s.", currentStatus, newStatus));
        }

        complaint.setStatus(newStatus);
        LocalDateTime now = LocalDateTime.now();

        if (newStatus == ComplaintStatus.UNDER_REVIEW && complaint.getFirstReviewedAt() == null) {
            complaint.setFirstReviewedAt(now);
        } else if (newStatus == ComplaintStatus.RESOLVED) {
            complaint.setResolvedAt(now);
            if (req.getResolutionSummary() != null && !req.getResolutionSummary().isBlank()) {
                complaint.setResolutionSummary(req.getResolutionSummary().trim());
            }
        } else if (newStatus == ComplaintStatus.CLOSED) {
            complaint.setClosedAt(now);
        }

        Complaint saved = complaintRepository.save(complaint);

        // Timeline entry
        timelineEventRepository.save(ComplaintTimelineEvent.builder()
                .complaint(saved)
                .eventType("STATUS_CHANGED")
                .description(String.format("Status changed from %s to %s.", currentStatus, newStatus))
                .actor(staff)
                .actorDisplayName(getStaffDisplayTitle(staff))
                .internalOnly(false)
                .build());

        // If internal note provided
        if (req.getNote() != null && !req.getNote().isBlank()) {
            messageRepository.save(ComplaintMessage.builder()
                    .complaint(saved)
                    .sender(staff)
                    .senderRole(staff.getRole())
                    .messageType(MessageType.INTERNAL_NOTE)
                    .content(req.getNote().trim())
                    .build());
        }

        auditLogService.log("UPDATE_COMPLAINT_STATUS", "COMPLAINT",
                String.format("Ticket %s status moved from %s to %s by user %d", saved.getTicketId(), currentStatus, newStatus, staffUserId));

        // Decoupled notification to student
        identityMappingRepository.findByComplaintId(complaintId).ifPresent(mapping -> {
            notificationService.sendNotification(
                    mapping.getStudent().getId(),
                    "Complaint Status Updated: " + saved.getTicketId(),
                    "Your complaint status is now " + newStatus.name().replace('_', ' ') + ".",
                    NotificationType.SYSTEM,
                    saved.getTicketId(),
                    "COMPLAINT"
            );
        });

        return mapToResponse(saved, false, null);
    }

    @Transactional
    public ComplaintDto.Response assignComplaint(Long staffUserId, Long complaintId, ComplaintDto.AssignRequest req) {
        Complaint complaint = complaintRepository.findById(complaintId)
                .orElseThrow(() -> new ResourceNotFoundException("Complaint not found: " + complaintId));

        User assigningUser = userRepository.findById(staffUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Assigning user not found: " + staffUserId));

        Department dept = null;
        if (req.getDepartmentId() != null) {
            dept = departmentRepository.findById(req.getDepartmentId())
                    .orElseThrow(() -> new ResourceNotFoundException("Department not found: " + req.getDepartmentId()));
        }

        User assignedTo = null;
        if (req.getAssignedUserId() != null) {
            assignedTo = userRepository.findById(req.getAssignedUserId())
                    .orElseThrow(() -> new ResourceNotFoundException("Assigned user not found: " + req.getAssignedUserId()));
        }

        complaint.setAssignedDepartment(dept);
        complaint.setAssignedTo(assignedTo);
        complaint.setAssignedBy(assigningUser);
        complaint.setAssignedAt(LocalDateTime.now());

        if (complaint.getStatus() == ComplaintStatus.SUBMITTED) {
            complaint.setStatus(ComplaintStatus.UNDER_REVIEW);
            complaint.setFirstReviewedAt(LocalDateTime.now());
        }

        Complaint saved = complaintRepository.save(complaint);

        String assignedName = assignedTo != null ? assignedTo.getEmail() : (dept != null ? dept.getName() : "Unassigned");
        timelineEventRepository.save(ComplaintTimelineEvent.builder()
                .complaint(saved)
                .eventType("ASSIGNED")
                .description("Complaint assigned to " + assignedName + ".")
                .actor(assigningUser)
                .actorDisplayName(getStaffDisplayTitle(assigningUser))
                .internalOnly(false)
                .build());

        if (req.getNote() != null && !req.getNote().isBlank()) {
            messageRepository.save(ComplaintMessage.builder()
                    .complaint(saved)
                    .sender(assigningUser)
                    .senderRole(assigningUser.getRole())
                    .messageType(MessageType.INTERNAL_NOTE)
                    .content(req.getNote().trim())
                    .build());
        }

        auditLogService.log("ASSIGN_COMPLAINT", "COMPLAINT",
                String.format("Ticket %s assigned to %s by user %d", saved.getTicketId(), assignedName, staffUserId));

        // Notify assigned staff
        if (assignedTo != null) {
            notificationService.sendNotification(
                    assignedTo.getId(),
                    "Complaint Assigned: " + saved.getTicketId(),
                    "You have been assigned to handle complaint " + saved.getTicketId() + ".",
                    NotificationType.SYSTEM,
                    saved.getTicketId(),
                    "COMPLAINT"
            );
        }

        return mapToResponse(saved, false, null);
    }

    @Transactional
    public ComplaintDto.Response updatePriority(Long staffUserId, Long complaintId, ComplaintDto.PriorityUpdateRequest req) {
        Complaint complaint = complaintRepository.findById(complaintId)
                .orElseThrow(() -> new ResourceNotFoundException("Complaint not found: " + complaintId));

        User staff = userRepository.findById(staffUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Staff not found: " + staffUserId));

        ComplaintPriority oldPriority = complaint.getPriority();
        complaint.setPriority(req.getPriority());
        Complaint saved = complaintRepository.save(complaint);

        String desc = String.format("Priority changed from %s to %s.", oldPriority, req.getPriority()) +
                (req.getReason() != null ? " Reason: " + req.getReason() : "");

        timelineEventRepository.save(ComplaintTimelineEvent.builder()
                .complaint(saved)
                .eventType("PRIORITY_CHANGED")
                .description(desc)
                .actor(staff)
                .actorDisplayName(getStaffDisplayTitle(staff))
                .internalOnly(false)
                .build());

        auditLogService.log("UPDATE_PRIORITY", "COMPLAINT",
                String.format("Ticket %s priority set to %s by user %d", saved.getTicketId(), req.getPriority(), staffUserId));

        return mapToResponse(saved, false, null);
    }

    // =========================================================================
    // MESSAGES & THREAD COMMUNICATION
    // =========================================================================

    @Transactional
    public ComplaintDto.MessageResponse postMessage(
            Long currentUserId, Long complaintId, ComplaintDto.MessageRequest req, boolean isStaff
    ) {
        Complaint complaint = complaintRepository.findById(complaintId)
                .orElseThrow(() -> new ResourceNotFoundException("Complaint not found: " + complaintId));

        User sender = userRepository.findById(currentUserId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + currentUserId));

        boolean isAnonymous = false;

        if (!isStaff) {
            // Student sender
            verifyStudentOwnership(currentUserId, complaintId);
            if (req.getMessageType() == MessageType.INTERNAL_NOTE) {
                throw new ForbiddenException("Students are not permitted to post internal notes.");
            }
            isAnonymous = complaint.isAnonymous();

            // If responding to additional info request
            if (complaint.isAdditionalInfoRequested()) {
                complaint.setAdditionalInfoRequested(false);
                complaintRepository.save(complaint);
                timelineEventRepository.save(ComplaintTimelineEvent.builder()
                        .complaint(complaint)
                        .eventType("ADDITIONAL_INFO_PROVIDED")
                        .description("Student provided additional requested information.")
                        .actor(sender)
                        .actorDisplayName(isAnonymous ? "Anonymous Student" : getStudentFullName(sender))
                        .internalOnly(false)
                        .build());
            } else {
                timelineEventRepository.save(ComplaintTimelineEvent.builder()
                        .complaint(complaint)
                        .eventType("STUDENT_REPLY")
                        .description("Reply posted by student.")
                        .actor(sender)
                        .actorDisplayName(isAnonymous ? "Anonymous Student" : getStudentFullName(sender))
                        .internalOnly(false)
                        .build());
            }
        } else {
            // Staff sender
            if (req.getMessageType() == MessageType.ADDITIONAL_INFO_REQUEST) {
                complaint.setAdditionalInfoRequested(true);
                complaintRepository.save(complaint);

                timelineEventRepository.save(ComplaintTimelineEvent.builder()
                        .complaint(complaint)
                        .eventType("ADDITIONAL_INFO_REQUESTED")
                        .description("Additional information requested by staff.")
                        .actor(sender)
                        .actorDisplayName(getStaffDisplayTitle(sender))
                        .internalOnly(false)
                        .build());
            } else if (req.getMessageType() == MessageType.PUBLIC_REPLY) {
                if (complaint.getFirstRespondedAt() == null) {
                    complaint.setFirstRespondedAt(LocalDateTime.now());
                    complaintRepository.save(complaint);
                }

                timelineEventRepository.save(ComplaintTimelineEvent.builder()
                        .complaint(complaint)
                        .eventType("ADMIN_RESPONSE")
                        .description("Response posted by administration.")
                        .actor(sender)
                        .actorDisplayName(getStaffDisplayTitle(sender))
                        .internalOnly(false)
                        .build());
            } else if (req.getMessageType() == MessageType.INTERNAL_NOTE) {
                timelineEventRepository.save(ComplaintTimelineEvent.builder()
                        .complaint(complaint)
                        .eventType("INTERNAL_NOTE")
                        .description("Internal note added by staff.")
                        .actor(sender)
                        .actorDisplayName(getStaffDisplayTitle(sender))
                        .internalOnly(true)
                        .build());
            }
        }

        ComplaintMessage message = ComplaintMessage.builder()
                .complaint(complaint)
                .sender(sender)
                .senderRole(sender.getRole())
                .anonymousSender(isAnonymous)
                .messageType(req.getMessageType())
                .content(req.getContent().trim())
                .build();

        ComplaintMessage savedMessage = messageRepository.save(message);

        // Handle message attachments
        List<ComplaintAttachment> savedAttachments = new ArrayList<>();
        if (req.getAttachments() != null && !req.getAttachments().isEmpty()) {
            for (ComplaintDto.AttachmentPayload att : req.getAttachments()) {
                ComplaintAttachment attachment = ComplaintAttachment.builder()
                        .complaint(complaint)
                        .message(savedMessage)
                        .fileKey(att.getFileKey())
                        .fileName(att.getFileName())
                        .fileType(att.getFileType())
                        .fileSize(att.getFileSize())
                        .fileUrl(att.getFileUrl())
                        .uploader(sender)
                        .anonymousUploader(isAnonymous)
                        .build();
                savedAttachments.add(attachmentRepository.save(attachment));
            }
        }

        // Notify counterpart
        if (isStaff && req.getMessageType() != MessageType.INTERNAL_NOTE) {
            identityMappingRepository.findByComplaintId(complaintId).ifPresent(mapping -> {
                notificationService.sendNotification(
                        mapping.getStudent().getId(),
                        "New Message on " + complaint.getTicketId(),
                        "Administration has replied to your complaint.",
                        NotificationType.SYSTEM,
                        complaint.getTicketId(),
                        "COMPLAINT"
                );
            });
        }

        return mapToMessageResponse(savedMessage, savedAttachments);
    }

    // =========================================================================
    // REOPEN WORKFLOW
    // =========================================================================

    @Transactional
    public void requestReopen(Long studentUserId, Long complaintId, ComplaintDto.ReopenRequestDto req) {
        verifyStudentOwnership(studentUserId, complaintId);

        Complaint complaint = complaintRepository.findById(complaintId)
                .orElseThrow(() -> new ResourceNotFoundException("Complaint not found: " + complaintId));

        if (complaint.getStatus() != ComplaintStatus.RESOLVED && complaint.getStatus() != ComplaintStatus.CLOSED) {
            throw new InvalidRequestException("Only resolved or closed complaints can be reopened.");
        }

        if (reopenRequestRepository.existsByComplaintIdAndStatus(complaintId, ReopenStatus.PENDING)) {
            throw new InvalidRequestException("A reopen request is already pending review for this complaint.");
        }

        User student = userRepository.findById(studentUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Student user not found: " + studentUserId));

        ComplaintReopenRequest reopen = ComplaintReopenRequest.builder()
                .complaint(complaint)
                .student(student)
                .reason(req.getReason().trim())
                .status(ReopenStatus.PENDING)
                .build();

        reopenRequestRepository.save(reopen);

        timelineEventRepository.save(ComplaintTimelineEvent.builder()
                .complaint(complaint)
                .eventType("REOPEN_REQUESTED")
                .description("Student submitted a reopen request: " + req.getReason())
                .actor(student)
                .actorDisplayName(complaint.isAnonymous() ? "Anonymous Student" : getStudentFullName(student))
                .internalOnly(false)
                .build());

        auditLogService.log("REQUEST_REOPEN", "COMPLAINT", "Ticket: " + complaint.getTicketId());
    }

    @Transactional
    public void reviewReopen(Long adminUserId, Long complaintId, ComplaintDto.ReopenReviewDto req) {
        Complaint complaint = complaintRepository.findById(complaintId)
                .orElseThrow(() -> new ResourceNotFoundException("Complaint not found: " + complaintId));

        User admin = userRepository.findById(adminUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Admin user not found: " + adminUserId));

        ComplaintReopenRequest reopen = reopenRequestRepository
                .findFirstByComplaintIdAndStatusOrderByCreatedAtDesc(complaintId, ReopenStatus.PENDING)
                .orElseThrow(() -> new ResourceNotFoundException("No pending reopen request found for this complaint."));

        reopen.setReviewedBy(admin);
        reopen.setReviewedAt(LocalDateTime.now());
        reopen.setAdminNotes(req.getAdminNotes());

        if (Boolean.TRUE.equals(req.getApproved())) {
            reopen.setStatus(ReopenStatus.APPROVED);
            complaint.setStatus(ComplaintStatus.IN_PROGRESS);
            complaint.setReopenedCount(complaint.getReopenedCount() + 1);
            complaint.setResolvedAt(null);
            complaint.setClosedAt(null);
            complaintRepository.save(complaint);

            timelineEventRepository.save(ComplaintTimelineEvent.builder()
                    .complaint(complaint)
                    .eventType("REOPENED")
                    .description("Reopen request approved. Status reverted to IN_PROGRESS.")
                    .actor(admin)
                    .actorDisplayName(getStaffDisplayTitle(admin))
                    .internalOnly(false)
                    .build());
        } else {
            reopen.setStatus(ReopenStatus.REJECTED);
            timelineEventRepository.save(ComplaintTimelineEvent.builder()
                    .complaint(complaint)
                    .eventType("REOPEN_REJECTED")
                    .description("Reopen request rejected. " + (req.getAdminNotes() != null ? req.getAdminNotes() : ""))
                    .actor(admin)
                    .actorDisplayName(getStaffDisplayTitle(admin))
                    .internalOnly(false)
                    .build());
        }

        reopenRequestRepository.save(reopen);
        auditLogService.log("REVIEW_REOPEN", "COMPLAINT",
                String.format("Ticket %s reopen decision: %s by user %d", complaint.getTicketId(), reopen.getStatus(), adminUserId));

        // Notify student
        identityMappingRepository.findByComplaintId(complaintId).ifPresent(mapping -> {
            notificationService.sendNotification(
                    mapping.getStudent().getId(),
                    "Reopen Request Decision: " + complaint.getTicketId(),
                    "Your reopen request has been " + reopen.getStatus().name().toLowerCase() + ".",
                    NotificationType.SYSTEM,
                    complaint.getTicketId(),
                    "COMPLAINT"
            );
        });
    }

    // =========================================================================
    // FEEDBACK & RATINGS
    // =========================================================================

    @Transactional
    public ComplaintDto.FeedbackResponse submitFeedback(Long studentUserId, Long complaintId, ComplaintDto.FeedbackRequest req) {
        verifyStudentOwnership(studentUserId, complaintId);

        Complaint complaint = complaintRepository.findById(complaintId)
                .orElseThrow(() -> new ResourceNotFoundException("Complaint not found: " + complaintId));

        if (complaint.getStatus() != ComplaintStatus.RESOLVED && complaint.getStatus() != ComplaintStatus.CLOSED) {
            throw new InvalidRequestException("Feedback can only be submitted for resolved or closed complaints.");
        }

        if (feedbackRepository.existsByComplaintId(complaintId)) {
            throw new InvalidRequestException("Feedback has already been submitted for this complaint.");
        }

        ComplaintFeedback feedback = ComplaintFeedback.builder()
                .complaint(complaint)
                .rating(req.getRating())
                .comments(req.getComments() != null ? req.getComments().trim() : null)
                .anonymous(complaint.isAnonymous())
                .build();

        ComplaintFeedback saved = feedbackRepository.save(feedback);

        timelineEventRepository.save(ComplaintTimelineEvent.builder()
                .complaint(complaint)
                .eventType("FEEDBACK_SUBMITTED")
                .description("Student submitted satisfaction rating: " + req.getRating() + "/5.")
                .actorDisplayName(complaint.isAnonymous() ? "Anonymous Student" : "Student")
                .internalOnly(false)
                .build());

        auditLogService.log("SUBMIT_FEEDBACK", "COMPLAINT", "Ticket: " + complaint.getTicketId() + ", Rating: " + req.getRating());

        return ComplaintDto.FeedbackResponse.builder()
                .id(saved.getId())
                .rating(saved.getRating())
                .comments(saved.getComments())
                .anonymous(saved.isAnonymous())
                .createdAt(saved.getCreatedAt())
                .build();
    }

    // =========================================================================
    // EXCEPTIONAL ANONYMOUS IDENTITY REVEAL (LEGAL / SECURITY PROTOCOL)
    // =========================================================================

    @Transactional
    public ComplaintDto.IdentityRevealResponse revealAnonymousIdentity(
            Long adminUserId, Long complaintId, ComplaintDto.IdentityRevealRequest req
    ) {
        Complaint complaint = complaintRepository.findById(complaintId)
                .orElseThrow(() -> new ResourceNotFoundException("Complaint not found: " + complaintId));

        User admin = userRepository.findById(adminUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Admin user not found: " + adminUserId));

        if (!complaint.isAnonymous()) {
            throw new InvalidRequestException("This is not an anonymous complaint. Student identity is already regular.");
        }

        ComplaintIdentityMapping mapping = identityMappingRepository.findByComplaintId(complaintId)
                .orElseThrow(() -> new ResourceNotFoundException("Identity mapping not found."));

        User student = mapping.getStudent();
        StudentProfile profile = studentProfileRepository.findByUserId(student.getId()).orElse(null);

        // Security Audit Log: CRITICAL
        auditLogService.log("SECURITY_ALERT_IDENTITY_REVEAL", "COMPLAINT",
                String.format("EMERGENCY REVEAL: Admin %d accessed anonymous identity for Ticket %s. Reason: %s",
                        adminUserId, complaint.getTicketId(), req.getReason()));

        return ComplaintDto.IdentityRevealResponse.builder()
                .ticketId(complaint.getTicketId())
                .studentUserId(student.getId())
                .studentEmail(student.getEmail())
                .studentName(profile != null ? profile.getFirstName() + " " + profile.getLastName() : "Unknown")
                .rollNumber(profile != null ? profile.getRollNumber() : "N/A")
                .department(profile != null ? profile.getDepartment() : "N/A")
                .reasonProvided(req.getReason())
                .authorizedByAdmin(admin.getEmail())
                .revealedAt(LocalDateTime.now())
                .build();
    }

    // =========================================================================
    // ANALYTICS & STATS
    // =========================================================================

    @Transactional(readOnly = true)
    public ComplaintDto.AnalyticsResponse getAnalytics() {
        long total = complaintRepository.count();
        long open = complaintRepository.countByStatus(ComplaintStatus.SUBMITTED);
        long underReview = complaintRepository.countByStatus(ComplaintStatus.UNDER_REVIEW);
        long inProgress = complaintRepository.countByStatus(ComplaintStatus.IN_PROGRESS);
        long resolved = complaintRepository.countByStatus(ComplaintStatus.RESOLVED);
        long closed = complaintRepository.countByStatus(ComplaintStatus.CLOSED);

        long anonymous = complaintRepository.countByAnonymous(true);
        long normal = complaintRepository.countByAnonymous(false);
        long reopened = complaintRepository.countReopenedComplaints();

        Double avgRating = feedbackRepository.getAverageRating();
        long feedbacks = feedbackRepository.countTotalFeedbacks();

        Map<String, Long> categoryMap = complaintRepository.countGroupedByCategory().stream()
                .collect(Collectors.toMap(row -> (String) row[0], row -> (Long) row[1], (a, b) -> a, LinkedHashMap::new));

        Map<String, Long> deptMap = complaintRepository.countGroupedByDepartment().stream()
                .collect(Collectors.toMap(row -> (String) row[0], row -> (Long) row[1], (a, b) -> a, LinkedHashMap::new));

        Map<String, Long> priorityMap = complaintRepository.countGroupedByPriority().stream()
                .collect(Collectors.toMap(row -> row[0].toString(), row -> (Long) row[1], (a, b) -> a, LinkedHashMap::new));

        Map<String, Long> statusMap = complaintRepository.countGroupedByStatus().stream()
                .collect(Collectors.toMap(row -> row[0].toString(), row -> (Long) row[1], (a, b) -> a, LinkedHashMap::new));

        return ComplaintDto.AnalyticsResponse.builder()
                .totalComplaints(total)
                .openCount(open)
                .underReviewCount(underReview)
                .inProgressCount(inProgress)
                .resolvedCount(resolved)
                .closedCount(closed)
                .anonymousCount(anonymous)
                .normalCount(normal)
                .reopenedCount(reopened)
                .averageRating(avgRating != null ? Math.round(avgRating * 100.0) / 100.0 : 0.0)
                .totalFeedbacks(feedbacks)
                .categoryDistribution(categoryMap)
                .departmentDistribution(deptMap)
                .priorityDistribution(priorityMap)
                .statusDistribution(statusMap)
                .build();
    }

    @Transactional(readOnly = true)
    public List<ComplaintDto.DepartmentStatDto> getDepartmentStatistics() {
        List<Department> departments = departmentRepository.findAll();
        List<ComplaintDto.DepartmentStatDto> stats = new ArrayList<>();

        for (Department d : departments) {
            List<Complaint> list = complaintRepository.findByDepartmentId(d.getId());
            long total = list.size();
            long resolved = list.stream().filter(c -> c.getStatus() == ComplaintStatus.RESOLVED || c.getStatus() == ComplaintStatus.CLOSED).count();
            long open = total - resolved;
            double rate = total > 0 ? (double) resolved / total * 100.0 : 0.0;

            stats.add(ComplaintDto.DepartmentStatDto.builder()
                    .departmentId(d.getId())
                    .departmentName(d.getName())
                    .totalComplaints(total)
                    .openComplaints(open)
                    .resolvedComplaints(resolved)
                    .resolutionRate(Math.round(rate * 100.0) / 100.0)
                    .build());
        }

        return stats;
    }

    // =========================================================================
    // HELPER METHODS & MAPPING
    // =========================================================================

    private void verifyStudentOwnership(Long studentUserId, Long complaintId) {
        if (!identityMappingRepository.existsByComplaintIdAndStudentId(complaintId, studentUserId)) {
            throw new ResourceNotFoundException("Complaint not found with ID: " + complaintId);
        }
    }

    private String getStudentFullName(User student) {
        return studentProfileRepository.findByUserId(student.getId())
                .map(p -> p.getFirstName() + " " + p.getLastName())
                .orElse(student.getEmail());
    }

    private String getStaffDisplayTitle(User staff) {
        return staff.getRole() == Role.ADMIN ? "Administration" : "Department Faculty";
    }

    private String generateSha256(String input) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            byte[] hash = digest.digest(input.getBytes(StandardCharsets.UTF_8));
            StringBuilder hexString = new StringBuilder();
            for (byte b : hash) {
                String hex = Integer.toHexString(0xff & b);
                if (hex.length() == 1) hexString.append('0');
                hexString.append(hex);
            }
            return hexString.toString();
        } catch (NoSuchAlgorithmException e) {
            return UUID.randomUUID().toString();
        }
    }

    private ComplaintDto.Response mapToResponse(Complaint c, boolean isStudentView, String submitterName) {
        Integer rating = feedbackRepository.findByComplaintId(c.getId()).map(ComplaintFeedback::getRating).orElse(null);

        boolean canReopen = (c.getStatus() == ComplaintStatus.RESOLVED || c.getStatus() == ComplaintStatus.CLOSED) &&
                !reopenRequestRepository.existsByComplaintIdAndStatus(c.getId(), ReopenStatus.PENDING);

        boolean canRate = (c.getStatus() == ComplaintStatus.RESOLVED || c.getStatus() == ComplaintStatus.CLOSED) &&
                rating == null;

        String displayName = "Anonymous Student";
        if (isStudentView) {
            displayName = c.isAnonymous() ? "Anonymous Student (You)" : "You";
        } else if (!c.isAnonymous() && submitterName != null) {
            displayName = submitterName;
        }

        return ComplaintDto.Response.builder()
                .id(c.getId())
                .ticketId(c.getTicketId())
                .complaintType(c.getComplaintType())
                .title(c.getTitle())
                .description(c.getDescription())
                .categoryId(c.getCategory().getId())
                .categoryName(c.getCategory().getName())
                .categoryCode(c.getCategory().getCode())
                .departmentId(c.getDepartment() != null ? c.getDepartment().getId() : null)
                .departmentName(c.getDepartment() != null ? c.getDepartment().getName() : null)
                .priority(c.getPriority())
                .status(c.getStatus())
                .progressPercentage(c.getStatus().getProgressPercentage())
                .anonymous(c.isAnonymous())
                .additionalInfoRequested(c.isAdditionalInfoRequested())
                .assignedDepartmentId(c.getAssignedDepartment() != null ? c.getAssignedDepartment().getId() : null)
                .assignedDepartmentName(c.getAssignedDepartment() != null ? c.getAssignedDepartment().getName() : null)
                .assignedToUserId(c.getAssignedTo() != null ? c.getAssignedTo().getId() : null)
                .assignedToUserName(c.getAssignedTo() != null ? c.getAssignedTo().getEmail() : null)
                .assignedAt(c.getAssignedAt())
                .createdAt(c.getCreatedAt())
                .updatedAt(c.getUpdatedAt())
                .resolvedAt(c.getResolvedAt())
                .closedAt(c.getClosedAt())
                .resolutionSummary(c.getResolutionSummary())
                .reopenedCount(c.getReopenedCount())
                .submitterDisplayName(displayName)
                .isOwner(isStudentView)
                .canReopen(canReopen)
                .canRate(canRate)
                .rating(rating)
                .build();
    }

    private ComplaintDto.DetailResponse buildDetailResponse(
            Complaint complaint,
            List<ComplaintMessage> messages,
            List<ComplaintAttachment> attachments,
            List<ComplaintTimelineEvent> timeline,
            ComplaintFeedback feedback,
            boolean isStudentView
    ) {
        return buildDetailResponse(complaint, messages, attachments, timeline, feedback, isStudentView, null);
    }

    private ComplaintDto.DetailResponse buildDetailResponse(
            Complaint complaint,
            List<ComplaintMessage> messages,
            List<ComplaintAttachment> attachments,
            List<ComplaintTimelineEvent> timeline,
            ComplaintFeedback feedback,
            boolean isStudentView,
            String submitterName
    ) {
        ComplaintDto.Response res = mapToResponse(complaint, isStudentView, submitterName);

        List<ComplaintDto.MessageResponse> messageDtos = messages.stream().map(m -> {
            List<ComplaintAttachment> msgAtts = attachmentRepository.findByMessageId(m.getId());
            return mapToMessageResponse(m, msgAtts);
        }).toList();

        List<ComplaintDto.AttachmentResponse> attachmentDtos = attachments.stream()
                .filter(a -> a.getMessage() == null) // complaint-level attachments
                .map(this::mapToAttachmentResponse)
                .toList();

        List<ComplaintDto.TimelineEventResponse> timelineDtos = timeline.stream()
                .map(t -> ComplaintDto.TimelineEventResponse.builder()
                        .id(t.getId())
                        .eventType(t.getEventType())
                        .description(t.getDescription())
                        .actorDisplayName(t.getActorDisplayName())
                        .internalOnly(t.isInternalOnly())
                        .createdAt(t.getCreatedAt())
                        .build())
                .toList();

        ComplaintDto.FeedbackResponse feedbackDto = feedback != null ? ComplaintDto.FeedbackResponse.builder()
                .id(feedback.getId())
                .rating(feedback.getRating())
                .comments(feedback.getComments())
                .anonymous(feedback.isAnonymous())
                .createdAt(feedback.getCreatedAt())
                .build() : null;

        return ComplaintDto.DetailResponse.builder()
                .complaint(res)
                .messages(messageDtos)
                .attachments(attachmentDtos)
                .timeline(timelineDtos)
                .feedback(feedbackDto)
                .build();
    }

    private ComplaintDto.MessageResponse mapToMessageResponse(
            ComplaintMessage m, List<ComplaintAttachment> attachments
    ) {
        String displayName;
        if (m.isAnonymousSender()) {
            displayName = "Anonymous Student";
        } else if (m.getSenderRole() == Role.STUDENT) {
            displayName = getStudentFullName(m.getSender());
        } else {
            displayName = getStaffDisplayTitle(m.getSender());
        }

        List<ComplaintDto.AttachmentResponse> attDtos = attachments != null ? attachments.stream()
                .map(this::mapToAttachmentResponse)
                .toList() : Collections.emptyList();

        return ComplaintDto.MessageResponse.builder()
                .id(m.getId())
                .senderId(m.isAnonymousSender() ? null : m.getSender().getId())
                .senderRole(m.getSenderRole())
                .senderDisplayName(displayName)
                .isAnonymousSender(m.isAnonymousSender())
                .messageType(m.getMessageType())
                .content(m.getContent())
                .createdAt(m.getCreatedAt())
                .attachments(attDtos)
                .build();
    }

    private ComplaintDto.AttachmentResponse mapToAttachmentResponse(ComplaintAttachment a) {
        return ComplaintDto.AttachmentResponse.builder()
                .id(a.getId())
                .fileKey(a.getFileKey())
                .fileName(a.getFileName())
                .fileType(a.getFileType())
                .fileSize(a.getFileSize())
                .fileUrl(a.getFileUrl())
                .createdAt(a.getCreatedAt())
                .build();
    }
}
