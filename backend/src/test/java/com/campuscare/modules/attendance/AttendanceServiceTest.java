package com.campuscare.modules.attendance;

import com.campuscare.common.exception.InvalidRequestException;
import com.campuscare.modules.academic.domain.Department;
import com.campuscare.modules.academic.domain.Subject;
import com.campuscare.modules.academic.repository.SubjectRepository;
import com.campuscare.modules.attendance.domain.AttendanceCorrection;
import com.campuscare.modules.attendance.domain.AttendanceRecord;
import com.campuscare.modules.attendance.domain.AttendanceStatus;
import com.campuscare.modules.attendance.domain.CorrectionStatus;
import com.campuscare.modules.attendance.dto.AttendanceDto;
import com.campuscare.modules.attendance.repository.AttendanceCorrectionRepository;
import com.campuscare.modules.attendance.repository.AttendanceRecordRepository;
import com.campuscare.modules.attendance.service.AttendanceService;
import com.campuscare.modules.audit.service.AuditLogService;
import com.campuscare.modules.user.domain.Role;
import com.campuscare.modules.user.domain.User;
import com.campuscare.modules.user.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AttendanceServiceTest {

    @Mock
    private AttendanceRecordRepository attendanceRecordRepository;
    @Mock
    private AttendanceCorrectionRepository correctionRepository;
    @Mock
    private SubjectRepository subjectRepository;
    @Mock
    private UserRepository userRepository;
    @Mock
    private AuditLogService auditLogService;

    @InjectMocks
    private AttendanceService attendanceService;

    private User faculty;
    private User student;
    private Subject subject;
    private AttendanceRecord record;

    @BeforeEach
    void setUp() {
        faculty = User.builder().id(10L).email("prof@campus.edu").role(Role.FACULTY).build();
        student = User.builder().id(20L).email("student@campus.edu").role(Role.STUDENT).build();
        Department dept = Department.builder().id(1L).code("CSE").name("Computer Science").build();
        subject = Subject.builder().id(100L).code("CS301").name("DBMS").department(dept).faculty(faculty).build();

        record = AttendanceRecord.builder()
                .id(1L)
                .student(student)
                .faculty(faculty)
                .subject(subject)
                .attendanceDate(LocalDate.now())
                .status(AttendanceStatus.PRESENT)
                .build();
    }

    @Test
    void testMarkAttendance_Success() {
        AttendanceDto.MarkRequest req = AttendanceDto.MarkRequest.builder()
                .studentId(20L)
                .subjectId(100L)
                .attendanceDate(LocalDate.now())
                .status(AttendanceStatus.PRESENT)
                .build();

        when(subjectRepository.findById(100L)).thenReturn(Optional.of(subject));
        when(userRepository.findById(10L)).thenReturn(Optional.of(faculty));
        when(userRepository.findById(20L)).thenReturn(Optional.of(student));
        when(attendanceRecordRepository.findByStudentIdAndSubjectIdAndAttendanceDate(20L, 100L, LocalDate.now()))
                .thenReturn(Optional.empty());
        when(attendanceRecordRepository.save(any(AttendanceRecord.class))).thenReturn(record);

        AttendanceDto.RecordResponse res = attendanceService.markAttendance(10L, req);
        assertNotNull(res);
        assertEquals(AttendanceStatus.PRESENT, res.getStatus());
        verify(attendanceRecordRepository).save(any(AttendanceRecord.class));
    }

    @Test
    void testMarkAttendance_UnauthorizedFaculty_ThrowsException() {
        User otherFaculty = User.builder().id(99L).email("other@campus.edu").role(Role.FACULTY).build();
        AttendanceDto.MarkRequest req = AttendanceDto.MarkRequest.builder()
                .studentId(20L)
                .subjectId(100L)
                .attendanceDate(LocalDate.now())
                .status(AttendanceStatus.PRESENT)
                .build();

        when(subjectRepository.findById(100L)).thenReturn(Optional.of(subject));
        when(userRepository.findById(99L)).thenReturn(Optional.of(otherFaculty));

        assertThrows(InvalidRequestException.class, () -> attendanceService.markAttendance(99L, req));
        verify(attendanceRecordRepository, never()).save(any());
    }

    @Test
    void testAttendanceCorrection_Review_ApprovalUpdatesRecord() {
        AttendanceCorrection corr = AttendanceCorrection.builder()
                .id(5L)
                .attendanceRecord(record)
                .student(student)
                .requestedStatus(AttendanceStatus.PRESENT)
                .reason("Medical emergency note provided")
                .status(CorrectionStatus.PENDING)
                .build();

        AttendanceDto.CorrectionReviewRequest req = AttendanceDto.CorrectionReviewRequest.builder()
                .status(CorrectionStatus.APPROVED)
                .reviewComments("Verified with doctor note")
                .build();

        when(correctionRepository.findById(5L)).thenReturn(Optional.of(corr));
        when(userRepository.findById(10L)).thenReturn(Optional.of(faculty));
        when(correctionRepository.save(any(AttendanceCorrection.class))).thenReturn(corr);

        AttendanceDto.CorrectionResponse res = attendanceService.reviewCorrection(10L, 5L, req);
        assertNotNull(res);
        assertEquals(CorrectionStatus.APPROVED, res.getStatus());
        assertEquals(AttendanceStatus.PRESENT, record.getStatus());
        verify(attendanceRecordRepository).save(record);
    }

    @Test
    void testGetAttendanceAnalytics_CalculatesCorrectPercentages() {
        when(attendanceRecordRepository.countTotalClassesByStudent(20L)).thenReturn(20L);
        when(attendanceRecordRepository.countByStudentAndStatus(20L, AttendanceStatus.PRESENT)).thenReturn(18L);
        when(attendanceRecordRepository.countByStudentAndStatus(20L, AttendanceStatus.ABSENT)).thenReturn(2L);
        List<Object[]> subjectData = new java.util.ArrayList<>();
        subjectData.add(new Object[]{100L, "DBMS", "CS301", 20L, 18L, 2L});
        when(attendanceRecordRepository.getSubjectAnalyticsByStudent(20L)).thenReturn(subjectData);

        AttendanceDto.OverallAnalyticsResponse res = attendanceService.getAttendanceAnalytics(20L);
        assertNotNull(res);
        assertEquals(20L, res.getTotalClasses());
        assertEquals(18L, res.getPresentCount());
        assertEquals(90.0, res.getAttendancePercentage());
        assertEquals(1, res.getSubjectAnalytics().size());
        assertEquals(90.0, res.getSubjectAnalytics().get(0).getAttendancePercentage());
    }
}
