package com.campuscare.modules.assignment;

import com.campuscare.common.exception.InvalidRequestException;
import com.campuscare.modules.academic.domain.Subject;
import com.campuscare.modules.academic.repository.SubjectRepository;
import com.campuscare.modules.assignment.domain.Assignment;
import com.campuscare.modules.assignment.domain.AssignmentStatus;
import com.campuscare.modules.assignment.domain.AssignmentSubmission;
import com.campuscare.modules.assignment.domain.SubmissionStatus;
import com.campuscare.modules.assignment.dto.AssignmentDto;
import com.campuscare.modules.assignment.repository.AssignmentRepository;
import com.campuscare.modules.assignment.repository.AssignmentSubmissionRepository;
import com.campuscare.modules.assignment.service.AssignmentService;
import com.campuscare.modules.audit.service.AuditLogService;
import com.campuscare.modules.user.domain.Role;
import com.campuscare.modules.user.domain.User;
import com.campuscare.modules.user.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDateTime;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AssignmentServiceTest {

    @Mock
    private AssignmentRepository assignmentRepository;

    @Mock
    private AssignmentSubmissionRepository submissionRepository;

    @Mock
    private SubjectRepository subjectRepository;

    @Mock
    private UserRepository userRepository;

    @Mock
    private AuditLogService auditLogService;

    @InjectMocks
    private AssignmentService assignmentService;

    private User faculty;
    private User student;
    private Subject subject;
    private Assignment assignment;

    @BeforeEach
    void setUp() {
        faculty = User.builder().id(2L).role(Role.FACULTY).email("prof@campus.edu").build();
        student = User.builder().id(3L).role(Role.STUDENT).email("stud@campus.edu").build();
        subject = Subject.builder().id(10L).code("CS301").name("Database Systems").faculty(faculty).build();
        assignment = Assignment.builder()
                .id(1L)
                .subject(subject)
                .faculty(faculty)
                .title("SQL Assignment 1")
                .deadline(LocalDateTime.now().plusDays(2))
                .maxMarks(100)
                .status(AssignmentStatus.PUBLISHED)
                .build();
    }

    @Test
    @DisplayName("Should successfully create assignment when faculty is authorized")
    void createAssignment_Success() {
        AssignmentDto.Request req = new AssignmentDto.Request();
        req.setSubjectId(10L);
        req.setTitle("SQL Assignment 1");
        req.setDescription("Write basic queries");
        req.setDeadline(LocalDateTime.now().plusDays(3));
        req.setMaxMarks(100);

        when(subjectRepository.findById(10L)).thenReturn(Optional.of(subject));
        when(userRepository.findById(2L)).thenReturn(Optional.of(faculty));
        when(assignmentRepository.save(any(Assignment.class))).thenAnswer(inv -> {
            Assignment a = inv.getArgument(0);
            a.setId(1L);
            return a;
        });

        AssignmentDto.Response res = assignmentService.createAssignment(2L, req);

        assertThat(res).isNotNull();
        assertThat(res.getTitle()).isEqualTo("SQL Assignment 1");
        verify(assignmentRepository).save(any(Assignment.class));
        verify(auditLogService).log(eq("CREATE_ASSIGNMENT"), eq("ASSIGNMENT"), anyString());
    }

    @Test
    @DisplayName("Should reject assignment creation if faculty is not assigned to subject")
    void createAssignment_UnauthorizedFaculty_ThrowsException() {
        User otherFaculty = User.builder().id(99L).role(Role.FACULTY).build();

        AssignmentDto.Request req = new AssignmentDto.Request();
        req.setSubjectId(10L);
        req.setTitle("Test");

        when(subjectRepository.findById(10L)).thenReturn(Optional.of(subject));
        when(userRepository.findById(99L)).thenReturn(Optional.of(otherFaculty));

        assertThatThrownBy(() -> assignmentService.createAssignment(99L, req))
                .isInstanceOf(InvalidRequestException.class)
                .hasMessageContaining("not authorized to create assignments");
    }

    @Test
    @DisplayName("Should submit assignment with status SUBMITTED when on time")
    void submitAssignment_OnTime_Success() {
        AssignmentDto.SubmissionRequest req = new AssignmentDto.SubmissionRequest();
        req.setSubmissionText("Here is my answer.");

        when(assignmentRepository.findById(1L)).thenReturn(Optional.of(assignment));
        when(userRepository.findById(3L)).thenReturn(Optional.of(student));
        when(submissionRepository.findByAssignmentIdAndStudentId(1L, 3L)).thenReturn(Optional.empty());
        when(submissionRepository.save(any(AssignmentSubmission.class))).thenAnswer(inv -> {
            AssignmentSubmission s = inv.getArgument(0);
            s.setId(10L);
            return s;
        });

        AssignmentDto.SubmissionResponse res = assignmentService.submitAssignment(3L, 1L, req);

        assertThat(res).isNotNull();
        assertThat(res.getStatus()).isEqualTo(SubmissionStatus.SUBMITTED);
        verify(submissionRepository).save(any(AssignmentSubmission.class));
    }

    @Test
    @DisplayName("Should submit assignment with status LATE when past deadline")
    void submitAssignment_PastDeadline_MarkedLate() {
        assignment.setDeadline(LocalDateTime.now().minusHours(1));

        AssignmentDto.SubmissionRequest req = new AssignmentDto.SubmissionRequest();
        req.setSubmissionText("Late submission.");

        when(assignmentRepository.findById(1L)).thenReturn(Optional.of(assignment));
        when(userRepository.findById(3L)).thenReturn(Optional.of(student));
        when(submissionRepository.findByAssignmentIdAndStudentId(1L, 3L)).thenReturn(Optional.empty());
        when(submissionRepository.save(any(AssignmentSubmission.class))).thenAnswer(inv -> {
            AssignmentSubmission s = inv.getArgument(0);
            s.setId(10L);
            return s;
        });

        AssignmentDto.SubmissionResponse res = assignmentService.submitAssignment(3L, 1L, req);

        assertThat(res).isNotNull();
        assertThat(res.getStatus()).isEqualTo(SubmissionStatus.LATE);
    }

    @Test
    @DisplayName("Should grade submission successfully and reject marks above max")
    void gradeSubmission_SuccessAndValidation() {
        AssignmentSubmission submission = AssignmentSubmission.builder()
                .id(10L)
                .assignment(assignment)
                .student(student)
                .status(SubmissionStatus.SUBMITTED)
                .build();

        when(submissionRepository.findById(10L)).thenReturn(Optional.of(submission));
        when(userRepository.findById(2L)).thenReturn(Optional.of(faculty));

        // Test over marks
        AssignmentDto.GradeRequest overReq = new AssignmentDto.GradeRequest();
        overReq.setObtainedMarks(105);
        assertThatThrownBy(() -> assignmentService.gradeSubmission(2L, 10L, overReq))
                .isInstanceOf(InvalidRequestException.class)
                .hasMessageContaining("cannot exceed maximum marks");

        // Test valid grade
        AssignmentDto.GradeRequest validReq = new AssignmentDto.GradeRequest();
        validReq.setObtainedMarks(90);
        validReq.setFeedback("Excellent work!");

        when(submissionRepository.save(any(AssignmentSubmission.class))).thenAnswer(inv -> inv.getArgument(0));

        AssignmentDto.SubmissionResponse res = assignmentService.gradeSubmission(2L, 10L, validReq);

        assertThat(res.getStatus()).isEqualTo(SubmissionStatus.REVIEWED);
        assertThat(res.getObtainedMarks()).isEqualTo(90);
        assertThat(res.getFeedback()).isEqualTo("Excellent work!");
    }
}
