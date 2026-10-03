package com.campuscare.modules.timetable;

import com.campuscare.common.exception.InvalidRequestException;
import com.campuscare.modules.academic.domain.Department;
import com.campuscare.modules.academic.domain.Subject;
import com.campuscare.modules.academic.repository.DepartmentRepository;
import com.campuscare.modules.academic.repository.SubjectRepository;
import com.campuscare.modules.audit.service.AuditLogService;
import com.campuscare.modules.timetable.domain.DayOfWeek;
import com.campuscare.modules.timetable.domain.TimetableEntry;
import com.campuscare.modules.timetable.dto.TimetableDto;
import com.campuscare.modules.timetable.repository.TimetableRepository;
import com.campuscare.modules.timetable.service.TimetableService;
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

import java.time.LocalTime;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class TimetableServiceTest {

    @Mock
    private TimetableRepository timetableRepository;

    @Mock
    private SubjectRepository subjectRepository;

    @Mock
    private DepartmentRepository departmentRepository;

    @Mock
    private UserRepository userRepository;

    @Mock
    private AuditLogService auditLogService;

    @InjectMocks
    private TimetableService timetableService;

    private User faculty;
    private Department department;
    private Subject subject;

    @BeforeEach
    void setUp() {
        faculty = User.builder().id(2L).role(Role.FACULTY).email("prof@campus.edu").build();
        department = Department.builder().id(1L).code("CSE").name("Computer Science").build();
        subject = Subject.builder().id(10L).code("CS201").name("Algorithms").department(department).faculty(faculty).build();
    }

    @Test
    @DisplayName("Should successfully schedule a timetable entry")
    void createTimetableEntry_Success() {
        TimetableDto.Request req = new TimetableDto.Request();
        req.setSubjectId(10L);
        req.setDepartmentId(1L);
        req.setFacultyId(2L);
        req.setDayOfWeek(DayOfWeek.MONDAY);
        req.setStartTime(LocalTime.of(9, 0));
        req.setEndTime(LocalTime.of(10, 0));
        req.setRoomNumber("LH-101");
        req.setSection("A");
        req.setSemester(3);

        when(subjectRepository.findById(10L)).thenReturn(Optional.of(subject));
        when(departmentRepository.findById(1L)).thenReturn(Optional.of(department));
        when(userRepository.findById(2L)).thenReturn(Optional.of(faculty));
        when(timetableRepository.existsRoomConflict("LH-101", DayOfWeek.MONDAY, LocalTime.of(9, 0), LocalTime.of(10, 0), null))
                .thenReturn(false);
        when(timetableRepository.existsFacultyConflict(2L, DayOfWeek.MONDAY, LocalTime.of(9, 0), LocalTime.of(10, 0), null))
                .thenReturn(false);
        when(timetableRepository.save(any(TimetableEntry.class))).thenAnswer(inv -> {
            TimetableEntry t = inv.getArgument(0);
            t.setId(50L);
            return t;
        });

        TimetableDto.Response res = timetableService.createTimetableEntry(req);

        assertThat(res).isNotNull();
        assertThat(res.getRoomNumber()).isEqualTo("LH-101");
        assertThat(res.getDayOfWeek()).isEqualTo(DayOfWeek.MONDAY);
        verify(timetableRepository).save(any(TimetableEntry.class));
    }

    @Test
    @DisplayName("Should reject timetable entry if start time is after end time")
    void createTimetableEntry_InvalidTime_ThrowsException() {
        TimetableDto.Request req = new TimetableDto.Request();
        req.setStartTime(LocalTime.of(11, 0));
        req.setEndTime(LocalTime.of(10, 0));

        assertThatThrownBy(() -> timetableService.createTimetableEntry(req))
                .isInstanceOf(InvalidRequestException.class)
                .hasMessageContaining("Start time must be before end time");
    }

    @Test
    @DisplayName("Should reject timetable entry if room conflict is detected")
    void createTimetableEntry_RoomConflict_ThrowsException() {
        TimetableDto.Request req = new TimetableDto.Request();
        req.setSubjectId(10L);
        req.setDepartmentId(1L);
        req.setFacultyId(2L);
        req.setDayOfWeek(DayOfWeek.MONDAY);
        req.setStartTime(LocalTime.of(9, 0));
        req.setEndTime(LocalTime.of(10, 0));
        req.setRoomNumber("LH-101");
        req.setSection("A");
        req.setSemester(3);

        when(subjectRepository.findById(10L)).thenReturn(Optional.of(subject));
        when(departmentRepository.findById(1L)).thenReturn(Optional.of(department));
        when(userRepository.findById(2L)).thenReturn(Optional.of(faculty));
        when(timetableRepository.existsRoomConflict("LH-101", DayOfWeek.MONDAY, LocalTime.of(9, 0), LocalTime.of(10, 0), null))
                .thenReturn(true);

        assertThatThrownBy(() -> timetableService.createTimetableEntry(req))
                .isInstanceOf(InvalidRequestException.class)
                .hasMessageContaining("already occupied");
    }

    @Test
    @DisplayName("Should reject timetable entry if faculty is already scheduled")
    void createTimetableEntry_FacultyConflict_ThrowsException() {
        TimetableDto.Request req = new TimetableDto.Request();
        req.setSubjectId(10L);
        req.setDepartmentId(1L);
        req.setFacultyId(2L);
        req.setDayOfWeek(DayOfWeek.MONDAY);
        req.setStartTime(LocalTime.of(9, 0));
        req.setEndTime(LocalTime.of(10, 0));
        req.setRoomNumber("LH-102");
        req.setSection("B");
        req.setSemester(3);

        when(subjectRepository.findById(10L)).thenReturn(Optional.of(subject));
        when(departmentRepository.findById(1L)).thenReturn(Optional.of(department));
        when(userRepository.findById(2L)).thenReturn(Optional.of(faculty));
        when(timetableRepository.existsRoomConflict("LH-102", DayOfWeek.MONDAY, LocalTime.of(9, 0), LocalTime.of(10, 0), null))
                .thenReturn(false);
        when(timetableRepository.existsFacultyConflict(2L, DayOfWeek.MONDAY, LocalTime.of(9, 0), LocalTime.of(10, 0), null))
                .thenReturn(true);

        assertThatThrownBy(() -> timetableService.createTimetableEntry(req))
                .isInstanceOf(InvalidRequestException.class)
                .hasMessageContaining("Faculty member is already scheduled");
    }

    @Test
    @DisplayName("Should retrieve class timetable")
    void getClassTimetable_Success() {
        TimetableEntry entry = TimetableEntry.builder()
                .id(1L).subject(subject).faculty(faculty).department(department)
                .dayOfWeek(DayOfWeek.MONDAY).startTime(LocalTime.of(9, 0)).endTime(LocalTime.of(10, 0))
                .roomNumber("LH-101").section("A").semester(3)
                .build();

        when(timetableRepository.findByDepartmentIdAndSemesterAndSection(1L, 3, "A"))
                .thenReturn(List.of(entry));

        List<TimetableDto.Response> res = timetableService.getClassTimetable(1L, 3, "A");

        assertThat(res).hasSize(1);
        assertThat(res.get(0).getSubjectCode()).isEqualTo("CS201");
    }
}
