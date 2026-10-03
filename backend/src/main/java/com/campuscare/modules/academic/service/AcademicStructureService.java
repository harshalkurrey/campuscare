package com.campuscare.modules.academic.service;

import com.campuscare.common.dto.PageResponse;
import com.campuscare.common.exception.InvalidRequestException;
import com.campuscare.common.exception.ResourceNotFoundException;
import com.campuscare.modules.academic.domain.Course;
import com.campuscare.modules.academic.domain.Department;
import com.campuscare.modules.academic.domain.Section;
import com.campuscare.modules.academic.dto.CourseDto;
import com.campuscare.modules.academic.dto.SectionDto;
import com.campuscare.modules.academic.repository.CourseRepository;
import com.campuscare.modules.academic.repository.DepartmentRepository;
import com.campuscare.modules.academic.repository.SectionRepository;
import com.campuscare.modules.audit.service.AuditLogService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class AcademicStructureService {

    private final DepartmentRepository departmentRepository;
    private final CourseRepository courseRepository;
    private final SectionRepository sectionRepository;
    private final AuditLogService auditLogService;

    // Course Operations
    @Transactional(readOnly = true)
    public PageResponse<CourseDto.Response> getCoursesByDepartment(Long departmentId, Pageable pageable) {
        Page<Course> page = courseRepository.findByDepartmentId(departmentId, pageable);
        return PageResponse.from(page, page.getContent().stream().map(this::mapCourseToResponse).toList());
    }

    @Transactional
    public CourseDto.Response createCourse(CourseDto.Request request) {
        Department dept = departmentRepository.findById(request.getDepartmentId())
                .orElseThrow(() -> new ResourceNotFoundException("Department not found: " + request.getDepartmentId()));

        if (courseRepository.existsByCodeIgnoreCase(request.getCode().trim())) {
            throw new InvalidRequestException("Course code already exists: " + request.getCode());
        }

        Course course = Course.builder()
                .department(dept)
                .code(request.getCode().trim().toUpperCase())
                .name(request.getName().trim())
                .totalSemesters(request.getTotalSemesters())
                .isActive(request.getIsActive() != null ? request.getIsActive() : true)
                .build();

        Course saved = courseRepository.save(course);
        auditLogService.log("CREATE_COURSE", "COURSE", "Created course: " + saved.getCode());
        return mapCourseToResponse(saved);
    }

    // Section Operations
    @Transactional(readOnly = true)
    public List<SectionDto.Response> getSections(Long departmentId, int semester, String academicYear) {
        List<Section> sections;
        if (academicYear != null && !academicYear.isBlank()) {
            sections = sectionRepository.findByDepartmentIdAndSemesterAndAcademicYear(departmentId, semester, academicYear.trim());
        } else {
            sections = sectionRepository.findByDepartmentIdAndSemester(departmentId, semester);
        }
        return sections.stream().map(this::mapSectionToResponse).toList();
    }

    @Transactional
    public SectionDto.Response createSection(SectionDto.Request request) {
        Department dept = departmentRepository.findById(request.getDepartmentId())
                .orElseThrow(() -> new ResourceNotFoundException("Department not found: " + request.getDepartmentId()));

        Course course = null;
        if (request.getCourseId() != null) {
            course = courseRepository.findById(request.getCourseId())
                    .orElseThrow(() -> new ResourceNotFoundException("Course not found: " + request.getCourseId()));
        }

        if (sectionRepository.existsByDepartmentIdAndSemesterAndNameAndAcademicYear(
                dept.getId(), request.getSemester(), request.getName().trim(), request.getAcademicYear().trim())) {
            throw new InvalidRequestException("Section already exists for this department, semester and year.");
        }

        Section section = Section.builder()
                .department(dept)
                .course(course)
                .semester(request.getSemester())
                .name(request.getName().trim())
                .academicYear(request.getAcademicYear().trim())
                .build();

        Section saved = sectionRepository.save(section);
        auditLogService.log("CREATE_SECTION", "SECTION", "Created section: " + saved.getName());
        return mapSectionToResponse(saved);
    }

    private CourseDto.Response mapCourseToResponse(Course c) {
        return CourseDto.Response.builder()
                .id(c.getId())
                .departmentId(c.getDepartment().getId())
                .departmentName(c.getDepartment().getName())
                .code(c.getCode())
                .name(c.getName())
                .totalSemesters(c.getTotalSemesters())
                .isActive(c.isActive())
                .createdAt(c.getCreatedAt())
                .build();
    }

    private SectionDto.Response mapSectionToResponse(Section s) {
        return SectionDto.Response.builder()
                .id(s.getId())
                .departmentId(s.getDepartment().getId())
                .departmentName(s.getDepartment().getName())
                .courseId(s.getCourse() != null ? s.getCourse().getId() : null)
                .courseName(s.getCourse() != null ? s.getCourse().getName() : null)
                .semester(s.getSemester())
                .name(s.getName())
                .academicYear(s.getAcademicYear())
                .createdAt(s.getCreatedAt())
                .build();
    }
}
