package com.campuscare.modules.marks;

import com.campuscare.common.exception.InvalidRequestException;
import com.campuscare.modules.academic.domain.Subject;
import com.campuscare.modules.academic.repository.SubjectRepository;
import com.campuscare.modules.audit.service.AuditLogService;
import com.campuscare.modules.marks.domain.AssessmentType;
import com.campuscare.modules.marks.domain.Mark;
import com.campuscare.modules.marks.dto.MarkDto;
import com.campuscare.modules.marks.repository.MarkRepository;
import com.campuscare.modules.marks.service.MarkService;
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

import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class MarkServiceTest {

    @Mock
    private MarkRepository markRepository;

    @Mock
    private SubjectRepository subjectRepository;

    @Mock
    private UserRepository userRepository;

    @Mock
    private AuditLogService auditLogService;

    @InjectMocks
    private MarkService markService;

    private User faculty;
    private User student;
    private Subject subject;

    @BeforeEach
    void setUp() {
        faculty = User.builder().id(2L).role(Role.FACULTY).email("prof@campus.edu").build();
        student = User.builder().id(3L).role(Role.STUDENT).email("stud@campus.edu").build();
        subject = Subject.builder().id(10L).code("CS101").name("Data Structures").credits(4).faculty(faculty).build();
    }

    @Test
    @DisplayName("Should successfully record marks when faculty is authorized")
    void recordMark_Success() {
        MarkDto.EntryRequest req = new MarkDto.EntryRequest();
        req.setSubjectId(10L);
        req.setStudentId(3L);
        req.setAssessmentType(AssessmentType.INTERNAL_1);
        req.setMaxMarks(25.0);
        req.setObtainedMarks(22.5);
        req.setRemarks("Good work");

        when(subjectRepository.findById(10L)).thenReturn(Optional.of(subject));
        when(userRepository.findById(2L)).thenReturn(Optional.of(faculty));
        when(userRepository.findById(3L)).thenReturn(Optional.of(student));
        when(markRepository.findByStudentIdAndSubjectIdAndAssessmentType(3L, 10L, AssessmentType.INTERNAL_1))
                .thenReturn(Optional.empty());
        when(markRepository.save(any(Mark.class))).thenAnswer(inv -> {
            Mark m = inv.getArgument(0);
            m.setId(100L);
            return m;
        });

        MarkDto.Response res = markService.recordMark(2L, req);

        assertThat(res).isNotNull();
        assertThat(res.getObtainedMarks()).isEqualTo(22.5);
        assertThat(res.getMaxMarks()).isEqualTo(25.0);
        verify(markRepository).save(any(Mark.class));
        verify(auditLogService).log(eq("RECORD_MARK"), eq("MARKS"), anyString());
    }

    @Test
    @DisplayName("Should reject mark entry if obtained marks > max marks")
    void recordMark_ObtainedExceedsMax_ThrowsException() {
        MarkDto.EntryRequest req = new MarkDto.EntryRequest();
        req.setSubjectId(10L);
        req.setStudentId(3L);
        req.setMaxMarks(20.0);
        req.setObtainedMarks(25.0);

        assertThatThrownBy(() -> markService.recordMark(2L, req))
                .isInstanceOf(InvalidRequestException.class)
                .hasMessageContaining("cannot exceed max marks");

        verify(markRepository, never()).save(any());
    }

    @Test
    @DisplayName("Should reject mark entry if faculty is not assigned to subject")
    void recordMark_UnauthorizedFaculty_ThrowsException() {
        User otherFaculty = User.builder().id(99L).role(Role.FACULTY).email("other@campus.edu").build();

        MarkDto.EntryRequest req = new MarkDto.EntryRequest();
        req.setSubjectId(10L);
        req.setStudentId(3L);
        req.setMaxMarks(25.0);
        req.setObtainedMarks(20.0);

        when(subjectRepository.findById(10L)).thenReturn(Optional.of(subject));
        when(userRepository.findById(99L)).thenReturn(Optional.of(otherFaculty));

        assertThatThrownBy(() -> markService.recordMark(99L, req))
                .isInstanceOf(InvalidRequestException.class)
                .hasMessageContaining("not authorized to enter marks");
    }

    @Test
    @DisplayName("Should calculate academic summary and GPA correctly")
    void getStudentAcademicSummary_Success() {
        Mark m1 = Mark.builder().id(1L).student(student).subject(subject).faculty(faculty)
                .assessmentType(AssessmentType.INTERNAL_1).maxMarks(25.0).obtainedMarks(23.0).build();
        Mark m2 = Mark.builder().id(2L).student(student).subject(subject).faculty(faculty)
                .assessmentType(AssessmentType.END_SEMESTER).maxMarks(75.0).obtainedMarks(65.0).build();

        when(markRepository.findByStudentId(3L)).thenReturn(List.of(m1, m2));

        MarkDto.AcademicSummaryResponse summary = markService.getStudentAcademicSummary(3L);

        assertThat(summary).isNotNull();
        assertThat(summary.getTotalObtainedMarks()).isEqualTo(88.0);
        assertThat(summary.getTotalMaxMarks()).isEqualTo(100.0);
        assertThat(summary.getAggregatePercentage()).isEqualTo(88.0);
        assertThat(summary.getEstimatedGpa()).isEqualTo(9.26);
        assertThat(summary.getSubjects()).hasSize(1);
    }
}
