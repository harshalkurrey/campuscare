package com.campuscare.modules.complaint;

import com.campuscare.common.exception.ForbiddenException;
import com.campuscare.common.exception.InvalidRequestException;
import com.campuscare.common.exception.ResourceNotFoundException;
import com.campuscare.modules.academic.domain.Department;
import com.campuscare.modules.academic.repository.DepartmentRepository;
import com.campuscare.modules.audit.service.AuditLogService;
import com.campuscare.modules.complaint.domain.*;
import com.campuscare.modules.complaint.dto.ComplaintDto;
import com.campuscare.modules.complaint.repository.*;
import com.campuscare.modules.complaint.service.ComplaintService;
import com.campuscare.modules.complaint.service.PriorityEngineService;
import com.campuscare.modules.complaint.service.TicketIdGenerator;
import com.campuscare.modules.notification.service.NotificationService;
import com.campuscare.modules.user.domain.Role;
import com.campuscare.modules.user.domain.StudentProfile;
import com.campuscare.modules.user.domain.User;
import com.campuscare.modules.user.repository.StudentProfileRepository;
import com.campuscare.modules.user.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ComplaintServiceTest {

    @Mock
    private ComplaintRepository complaintRepository;

    @Mock
    private ComplaintCategoryRepository categoryRepository;

    @Mock
    private ComplaintIdentityMappingRepository identityMappingRepository;

    @Mock
    private ComplaintMessageRepository messageRepository;

    @Mock
    private ComplaintAttachmentRepository attachmentRepository;

    @Mock
    private ComplaintTimelineEventRepository timelineEventRepository;

    @Mock
    private ComplaintReopenRequestRepository reopenRequestRepository;

    @Mock
    private ComplaintFeedbackRepository feedbackRepository;

    @Mock
    private DepartmentRepository departmentRepository;

    @Mock
    private UserRepository userRepository;

    @Mock
    private StudentProfileRepository studentProfileRepository;

    @Mock
    private TicketIdGenerator ticketIdGenerator;

    @Mock
    private PriorityEngineService priorityEngineService;

    @Mock
    private NotificationService notificationService;

    @Mock
    private AuditLogService auditLogService;

    @InjectMocks
    private ComplaintService complaintService;

    private User student;
    private User admin;
    private ComplaintCategory category;
    private Department department;
    private Complaint normalComplaint;
    private Complaint anonymousComplaint;

    @BeforeEach
    void setUp() {
        student = User.builder().id(10L).role(Role.STUDENT).email("rahul@campus.edu").build();
        admin = User.builder().id(1L).role(Role.ADMIN).email("admin@campus.edu").build();
        category = ComplaintCategory.builder().id(5L).code("HOSTEL").name("Hostel").active(true).build();
        department = Department.builder().id(1L).code("ADMIN").name("Administration").build();

        normalComplaint = Complaint.builder()
                .id(100L)
                .ticketId("CC-2026-N00001")
                .complaintType(ComplaintType.NORMAL_COMPLAINT)
                .title("Fan broken in Room 302")
                .description("Ceiling fan not working")
                .category(category)
                .priority(ComplaintPriority.MEDIUM)
                .status(ComplaintStatus.SUBMITTED)
                .anonymous(false)
                .build();

        anonymousComplaint = Complaint.builder()
                .id(200L)
                .ticketId("CC-2026-A00002")
                .complaintType(ComplaintType.ANONYMOUS_COMPLAINT)
                .title("Hostel Food Hygiene Issue")
                .description("Insects found in dinner rice")
                .category(category)
                .priority(ComplaintPriority.HIGH)
                .status(ComplaintStatus.SUBMITTED)
                .anonymous(true)
                .build();
    }

    @Test
    @DisplayName("Should successfully create a normal complaint with ticket ID and timeline")
    void createComplaint_Normal_Success() {
        ComplaintDto.CreateRequest req = ComplaintDto.CreateRequest.builder()
                .title("Fan broken in Room 302")
                .description("Ceiling fan not working")
                .categoryId(5L)
                .anonymous(false)
                .build();

        when(userRepository.findById(10L)).thenReturn(Optional.of(student));
        when(categoryRepository.findById(5L)).thenReturn(Optional.of(category));
        when(priorityEngineService.calculatePriority(any(), any(), any(), any())).thenReturn(ComplaintPriority.MEDIUM);
        when(ticketIdGenerator.generateTicketId()).thenReturn("CC-2026-N00001");
        when(complaintRepository.save(any(Complaint.class))).thenReturn(normalComplaint);
        when(studentProfileRepository.findByUserId(10L)).thenReturn(Optional.of(
                StudentProfile.builder().firstName("Rahul").lastName("Sharma").build()
        ));

        ComplaintDto.Response res = complaintService.createComplaint(10L, req);

        assertThat(res).isNotNull();
        assertThat(res.getTicketId()).isEqualTo("CC-2026-N00001");
        assertThat(res.getStatus()).isEqualTo(ComplaintStatus.SUBMITTED);
        assertThat(res.getProgressPercentage()).isEqualTo(20);
        assertThat(res.isAnonymous()).isFalse();

        verify(identityMappingRepository).save(any(ComplaintIdentityMapping.class));
        verify(timelineEventRepository).save(any(ComplaintTimelineEvent.class));
        verify(auditLogService).log(eq("CREATE_COMPLAINT"), eq("COMPLAINT"), anyString());
        verify(notificationService).sendNotification(eq(10L), anyString(), anyString(), any(), anyString(), anyString());
    }

    @Test
    @DisplayName("Should create anonymous complaint and mask student identity in timeline")
    void createComplaint_Anonymous_MasksIdentity() {
        ComplaintDto.CreateRequest req = ComplaintDto.CreateRequest.builder()
                .title("Hostel Food Hygiene Issue")
                .description("Insects found in dinner rice")
                .categoryId(5L)
                .anonymous(true)
                .build();

        when(userRepository.findById(10L)).thenReturn(Optional.of(student));
        when(categoryRepository.findById(5L)).thenReturn(Optional.of(category));
        when(priorityEngineService.calculatePriority(any(), any(), any(), any())).thenReturn(ComplaintPriority.HIGH);
        when(ticketIdGenerator.generateTicketId()).thenReturn("CC-2026-A00002");
        when(complaintRepository.save(any(Complaint.class))).thenReturn(anonymousComplaint);

        ComplaintDto.Response res = complaintService.createComplaint(10L, req);

        assertThat(res).isNotNull();
        assertThat(res.isAnonymous()).isTrue();
        assertThat(res.getTicketId()).isEqualTo("CC-2026-A00002");

        // Verify timeline recorded "Anonymous Student"
        verify(timelineEventRepository).save(argThat(event ->
                "Anonymous Student".equals(event.getActorDisplayName())
        ));
    }

    @Test
    @DisplayName("Should block student from viewing another student's complaint (IDOR Protection)")
    void getComplaintDetailsForStudent_IDOR_ThrowsException() {
        when(identityMappingRepository.existsByComplaintIdAndStudentId(100L, 99L)).thenReturn(false);

        assertThatThrownBy(() -> complaintService.getComplaintDetailsForStudent(99L, 100L))
                .isInstanceOf(ResourceNotFoundException.class)
                .hasMessageContaining("Complaint not found with ID: 100");
    }

    @Test
    @DisplayName("Should enforce valid status transition workflow (SUBMITTED -> UNDER_REVIEW -> IN_PROGRESS)")
    void updateStatus_ValidTransition_Success() {
        when(complaintRepository.findById(100L)).thenReturn(Optional.of(normalComplaint));
        when(userRepository.findById(1L)).thenReturn(Optional.of(admin));
        when(complaintRepository.save(any(Complaint.class))).thenAnswer(inv -> inv.getArgument(0));

        ComplaintDto.StatusUpdateRequest req = ComplaintDto.StatusUpdateRequest.builder()
                .status(ComplaintStatus.UNDER_REVIEW)
                .build();

        ComplaintDto.Response res = complaintService.updateStatus(1L, 100L, req);

        assertThat(res.getStatus()).isEqualTo(ComplaintStatus.UNDER_REVIEW);
        assertThat(res.getProgressPercentage()).isEqualTo(40);
        verify(timelineEventRepository).save(any(ComplaintTimelineEvent.class));
    }

    @Test
    @DisplayName("Should reject invalid status transition (e.g. SUBMITTED directly to CLOSED)")
    void updateStatus_InvalidTransition_ThrowsException() {
        when(complaintRepository.findById(100L)).thenReturn(Optional.of(normalComplaint));
        when(userRepository.findById(1L)).thenReturn(Optional.of(admin));

        ComplaintDto.StatusUpdateRequest req = ComplaintDto.StatusUpdateRequest.builder()
                .status(ComplaintStatus.CLOSED)
                .build();

        assertThatThrownBy(() -> complaintService.updateStatus(1L, 100L, req))
                .isInstanceOf(InvalidRequestException.class)
                .hasMessageContaining("Invalid status transition from SUBMITTED to CLOSED");
    }

    @Test
    @DisplayName("Should reject student attempting to post an INTERNAL_NOTE")
    void postMessage_StudentInternalNote_ThrowsForbidden() {
        when(complaintRepository.findById(100L)).thenReturn(Optional.of(normalComplaint));
        when(userRepository.findById(10L)).thenReturn(Optional.of(student));
        when(identityMappingRepository.existsByComplaintIdAndStudentId(100L, 10L)).thenReturn(true);

        ComplaintDto.MessageRequest req = ComplaintDto.MessageRequest.builder()
                .content("Trying to leave internal note")
                .messageType(MessageType.INTERNAL_NOTE)
                .build();

        assertThatThrownBy(() -> complaintService.postMessage(10L, 100L, req, false))
                .isInstanceOf(ForbiddenException.class)
                .hasMessageContaining("Students are not permitted to post internal notes");
    }

    @Test
    @DisplayName("Should ensure anonymous student reply remains masked to admin")
    void postMessage_AnonymousStudentReply_MasksSender() {
        when(complaintRepository.findById(200L)).thenReturn(Optional.of(anonymousComplaint));
        when(userRepository.findById(10L)).thenReturn(Optional.of(student));
        when(identityMappingRepository.existsByComplaintIdAndStudentId(200L, 10L)).thenReturn(true);
        when(messageRepository.save(any(ComplaintMessage.class))).thenAnswer(inv -> {
            ComplaintMessage m = inv.getArgument(0);
            m.setId(50L);
            return m;
        });

        ComplaintDto.MessageRequest req = ComplaintDto.MessageRequest.builder()
                .content("Here is additional context regarding the dinner timing.")
                .messageType(MessageType.PUBLIC_REPLY)
                .build();

        ComplaintDto.MessageResponse res = complaintService.postMessage(10L, 200L, req, false);

        assertThat(res).isNotNull();
        assertThat(res.isAnonymousSender()).isTrue();
        assertThat(res.getSenderDisplayName()).isEqualTo("Anonymous Student");
        assertThat(res.getSenderId()).isNull(); // sender ID masked
    }

    @Test
    @DisplayName("Should allow reopen request on resolved complaint and approval by admin")
    void reopenWorkflow_Success() {
        normalComplaint.setStatus(ComplaintStatus.RESOLVED);

        when(identityMappingRepository.existsByComplaintIdAndStudentId(100L, 10L)).thenReturn(true);
        when(complaintRepository.findById(100L)).thenReturn(Optional.of(normalComplaint));
        when(userRepository.findById(10L)).thenReturn(Optional.of(student));
        when(reopenRequestRepository.existsByComplaintIdAndStatus(100L, ReopenStatus.PENDING)).thenReturn(false);

        // Student requests reopen
        ComplaintDto.ReopenRequestDto req = ComplaintDto.ReopenRequestDto.builder()
                .reason("The fan is still making a loud humming sound.")
                .build();
        complaintService.requestReopen(10L, 100L, req);
        verify(reopenRequestRepository).save(any(ComplaintReopenRequest.class));

        // Admin reviews and approves reopen
        ComplaintReopenRequest reopen = ComplaintReopenRequest.builder()
                .id(1L)
                .complaint(normalComplaint)
                .student(student)
                .reason("The fan is still making a loud humming sound.")
                .status(ReopenStatus.PENDING)
                .build();

        when(userRepository.findById(1L)).thenReturn(Optional.of(admin));
        when(reopenRequestRepository.findFirstByComplaintIdAndStatusOrderByCreatedAtDesc(100L, ReopenStatus.PENDING))
                .thenReturn(Optional.of(reopen));

        ComplaintDto.ReopenReviewDto reviewReq = ComplaintDto.ReopenReviewDto.builder()
                .approved(true)
                .adminNotes("Technician re-assigned.")
                .build();

        complaintService.reviewReopen(1L, 100L, reviewReq);

        assertThat(reopen.getStatus()).isEqualTo(ReopenStatus.APPROVED);
        assertThat(normalComplaint.getStatus()).isEqualTo(ComplaintStatus.IN_PROGRESS);
        assertThat(normalComplaint.getReopenedCount()).isEqualTo(1);
    }

    @Test
    @DisplayName("Should record feedback and reject duplicate feedback submission")
    void feedback_SuccessAndDuplicateCheck() {
        normalComplaint.setStatus(ComplaintStatus.RESOLVED);

        when(identityMappingRepository.existsByComplaintIdAndStudentId(100L, 10L)).thenReturn(true);
        when(complaintRepository.findById(100L)).thenReturn(Optional.of(normalComplaint));
        when(feedbackRepository.existsByComplaintId(100L)).thenReturn(false).thenReturn(true);
        when(feedbackRepository.save(any(ComplaintFeedback.class))).thenAnswer(inv -> {
            ComplaintFeedback f = inv.getArgument(0);
            f.setId(1L);
            return f;
        });

        ComplaintDto.FeedbackRequest req = ComplaintDto.FeedbackRequest.builder()
                .rating(5)
                .comments("Fixed quickly, very polite staff.")
                .build();

        ComplaintDto.FeedbackResponse res = complaintService.submitFeedback(10L, 100L, req);
        assertThat(res).isNotNull();
        assertThat(res.getRating()).isEqualTo(5);

        // Attempt duplicate
        assertThatThrownBy(() -> complaintService.submitFeedback(10L, 100L, req))
                .isInstanceOf(InvalidRequestException.class)
                .hasMessageContaining("Feedback has already been submitted");
    }

    @Test
    @DisplayName("Should reveal anonymous identity under legal security protocol with audit log")
    void revealAnonymousIdentity_Audited() {
        ComplaintIdentityMapping mapping = ComplaintIdentityMapping.builder()
                .complaint(anonymousComplaint)
                .student(student)
                .trackingHash("hash123")
                .build();

        when(complaintRepository.findById(200L)).thenReturn(Optional.of(anonymousComplaint));
        when(userRepository.findById(1L)).thenReturn(Optional.of(admin));
        when(identityMappingRepository.findByComplaintId(200L)).thenReturn(Optional.of(mapping));
        when(studentProfileRepository.findByUserId(10L)).thenReturn(Optional.of(
                StudentProfile.builder().firstName("Rahul").lastName("Sharma").rollNumber("CS2024-055").department("CSE").build()
        ));

        ComplaintDto.IdentityRevealRequest req = ComplaintDto.IdentityRevealRequest.builder()
                .reason("Formal police inquiry regarding hazardous safety hazard.")
                .build();

        ComplaintDto.IdentityRevealResponse res = complaintService.revealAnonymousIdentity(1L, 200L, req);

        assertThat(res).isNotNull();
        assertThat(res.getTicketId()).isEqualTo("CC-2026-A00002");
        assertThat(res.getStudentName()).isEqualTo("Rahul Sharma");
        assertThat(res.getStudentEmail()).isEqualTo("rahul@campus.edu");
        verify(auditLogService).log(eq("SECURITY_ALERT_IDENTITY_REVEAL"), eq("COMPLAINT"), contains("EMERGENCY REVEAL"));
    }
}
