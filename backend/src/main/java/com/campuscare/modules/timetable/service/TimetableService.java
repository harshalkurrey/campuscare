package com.campuscare.modules.timetable.service;

import com.campuscare.common.exception.InvalidRequestException;
import com.campuscare.common.exception.ResourceNotFoundException;
import com.campuscare.modules.academic.domain.Department;
import com.campuscare.modules.academic.domain.Subject;
import com.campuscare.modules.academic.repository.DepartmentRepository;
import com.campuscare.modules.academic.repository.SubjectRepository;
import com.campuscare.modules.audit.service.AuditLogService;
import com.campuscare.modules.timetable.domain.TimetableEntry;
import com.campuscare.modules.timetable.dto.TimetableDto;
import com.campuscare.modules.timetable.repository.TimetableRepository;
import com.campuscare.modules.user.domain.Role;
import com.campuscare.modules.user.domain.User;
import com.campuscare.modules.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class TimetableService {

    private final TimetableRepository timetableRepository;
    private final SubjectRepository subjectRepository;
    private final DepartmentRepository departmentRepository;
    private final UserRepository userRepository;
    private final AuditLogService auditLogService;

    @Transactional
    public TimetableDto.Response createTimetableEntry(TimetableDto.Request req) {
        if (!req.getStartTime().isBefore(req.getEndTime())) {
            throw new InvalidRequestException("Start time must be before end time.");
        }

        Subject subject = subjectRepository.findById(req.getSubjectId())
                .orElseThrow(() -> new ResourceNotFoundException("Subject not found: " + req.getSubjectId()));

        Department dept = departmentRepository.findById(req.getDepartmentId())
                .orElseThrow(() -> new ResourceNotFoundException("Department not found: " + req.getDepartmentId()));

        User faculty = userRepository.findById(req.getFacultyId())
                .orElseThrow(() -> new ResourceNotFoundException("Faculty not found: " + req.getFacultyId()));

        if (faculty.getRole() != Role.FACULTY && faculty.getRole() != Role.ADMIN) {
            throw new InvalidRequestException("Assigned instructor must have FACULTY or ADMIN role.");
        }

        // Room Conflict Check
        if (timetableRepository.existsRoomConflict(req.getRoomNumber().trim(), req.getDayOfWeek(), req.getStartTime(), req.getEndTime(), null)) {
            throw new InvalidRequestException("Room " + req.getRoomNumber() + " is already occupied on " + req.getDayOfWeek() + " during this time period.");
        }

        // Faculty Conflict Check
        if (timetableRepository.existsFacultyConflict(faculty.getId(), req.getDayOfWeek(), req.getStartTime(), req.getEndTime(), null)) {
            throw new InvalidRequestException("Faculty member is already scheduled for another class on " + req.getDayOfWeek() + " during this time period.");
        }

        TimetableEntry entry = TimetableEntry.builder()
                .subject(subject)
                .faculty(faculty)
                .department(dept)
                .dayOfWeek(req.getDayOfWeek())
                .startTime(req.getStartTime())
                .endTime(req.getEndTime())
                .roomNumber(req.getRoomNumber().trim())
                .section(req.getSection().trim())
                .semester(req.getSemester())
                .build();

        TimetableEntry saved = timetableRepository.save(entry);
        auditLogService.log("CREATE_TIMETABLE_ENTRY", "TIMETABLE",
                String.format("Scheduled %s for section %s on %s", subject.getCode(), req.getSection(), req.getDayOfWeek()));

        return mapToResponse(saved);
    }

    @Transactional(readOnly = true)
    public List<TimetableDto.Response> getClassTimetable(Long departmentId, int semester, String section) {
        return timetableRepository.findByDepartmentIdAndSemesterAndSection(departmentId, semester, section.trim()).stream()
                .map(this::mapToResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<TimetableDto.Response> getFacultyTimetable(Long facultyId) {
        return timetableRepository.findByFacultyId(facultyId).stream()
                .map(this::mapToResponse)
                .toList();
    }

    @Transactional
    public void deleteTimetableEntry(Long id) {
        TimetableEntry entry = timetableRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Timetable entry not found: " + id));
        timetableRepository.delete(entry);
        auditLogService.log("DELETE_TIMETABLE_ENTRY", "TIMETABLE", "Deleted timetable entry ID: " + id);
    }

    private TimetableDto.Response mapToResponse(TimetableEntry t) {
        return TimetableDto.Response.builder()
                .id(t.getId())
                .subjectId(t.getSubject().getId())
                .subjectName(t.getSubject().getName())
                .subjectCode(t.getSubject().getCode())
                .facultyId(t.getFaculty().getId())
                .facultyEmail(t.getFaculty().getEmail())
                .departmentId(t.getDepartment().getId())
                .departmentName(t.getDepartment().getName())
                .dayOfWeek(t.getDayOfWeek())
                .startTime(t.getStartTime())
                .endTime(t.getEndTime())
                .roomNumber(t.getRoomNumber())
                .section(t.getSection())
                .semester(t.getSemester())
                .build();
    }
}
