package com.campuscare.modules.academic.service;

import com.campuscare.common.dto.PageResponse;
import com.campuscare.common.exception.InvalidRequestException;
import com.campuscare.common.exception.ResourceNotFoundException;
import com.campuscare.modules.academic.domain.Department;
import com.campuscare.modules.academic.domain.Subject;
import com.campuscare.modules.academic.dto.SubjectDto;
import com.campuscare.modules.academic.repository.DepartmentRepository;
import com.campuscare.modules.academic.repository.SubjectRepository;
import com.campuscare.modules.audit.service.AuditLogService;
import com.campuscare.modules.user.domain.Role;
import com.campuscare.modules.user.domain.User;
import com.campuscare.modules.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class SubjectService {

    private final SubjectRepository subjectRepository;
    private final DepartmentRepository departmentRepository;
    private final UserRepository userRepository;
    private final AuditLogService auditLogService;

    @Transactional(readOnly = true)
    public PageResponse<SubjectDto.Response> getSubjects(Long departmentId, Integer semester, Pageable pageable) {
        Page<Subject> page;
        if (departmentId != null && semester != null) {
            page = subjectRepository.findByDepartmentIdAndSemester(departmentId, semester, pageable);
        } else if (departmentId != null) {
            page = subjectRepository.findByDepartmentId(departmentId, pageable);
        } else {
            page = subjectRepository.findAll(pageable);
        }
        return PageResponse.from(page, page.getContent().stream().map(this::mapToResponse).toList());
    }

    @Transactional(readOnly = true)
    public SubjectDto.Response getSubjectById(Long id) {
        Subject s = subjectRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Subject not found: " + id));
        return mapToResponse(s);
    }

    @Transactional(readOnly = true)
    public List<SubjectDto.Response> getSubjectsByFaculty(Long facultyId) {
        return subjectRepository.findByFacultyIdAndIsActiveTrue(facultyId).stream()
                .map(this::mapToResponse)
                .toList();
    }

    @Transactional
    public SubjectDto.Response createSubject(SubjectDto.Request request) {
        Department dept = departmentRepository.findById(request.getDepartmentId())
                .orElseThrow(() -> new ResourceNotFoundException("Department not found: " + request.getDepartmentId()));

        if (subjectRepository.existsByCodeAndDepartmentId(request.getCode().trim().toUpperCase(), dept.getId())) {
            throw new InvalidRequestException("Subject with code " + request.getCode() + " already exists in department.");
        }

        User faculty = null;
        if (request.getFacultyId() != null) {
            faculty = userRepository.findById(request.getFacultyId())
                    .orElseThrow(() -> new ResourceNotFoundException("Faculty not found: " + request.getFacultyId()));
            if (faculty.getRole() != Role.FACULTY) {
                throw new InvalidRequestException("Assigned user must have FACULTY role.");
            }
        }

        Subject subject = Subject.builder()
                .department(dept)
                .code(request.getCode().trim().toUpperCase())
                .name(request.getName().trim())
                .semester(request.getSemester())
                .credits(request.getCredits())
                .faculty(faculty)
                .isActive(request.getIsActive() != null ? request.getIsActive() : true)
                .build();

        Subject saved = subjectRepository.save(subject);
        auditLogService.log("CREATE_SUBJECT", "SUBJECT", "Created subject: " + saved.getCode());
        return mapToResponse(saved);
    }

    @Transactional
    public SubjectDto.Response assignFaculty(Long subjectId, Long facultyId) {
        Subject subject = subjectRepository.findById(subjectId)
                .orElseThrow(() -> new ResourceNotFoundException("Subject not found: " + subjectId));

        User faculty = userRepository.findById(facultyId)
                .orElseThrow(() -> new ResourceNotFoundException("Faculty user not found: " + facultyId));

        if (faculty.getRole() != Role.FACULTY) {
            throw new InvalidRequestException("User " + facultyId + " is not a faculty member.");
        }

        subject.setFaculty(faculty);
        Subject saved = subjectRepository.save(subject);
        auditLogService.log("ASSIGN_FACULTY_SUBJECT", "SUBJECT", "Assigned faculty " + facultyId + " to subject " + subjectId);
        return mapToResponse(saved);
    }

    public SubjectDto.Response mapToResponse(Subject s) {
        String facultyName = null;
        if (s.getFaculty() != null) {
            facultyName = s.getFaculty().getEmail();
        }
        return SubjectDto.Response.builder()
                .id(s.getId())
                .departmentId(s.getDepartment().getId())
                .departmentName(s.getDepartment().getName())
                .code(s.getCode())
                .name(s.getName())
                .semester(s.getSemester())
                .credits(s.getCredits())
                .facultyId(s.getFaculty() != null ? s.getFaculty().getId() : null)
                .facultyName(facultyName)
                .isActive(s.isActive())
                .createdAt(s.getCreatedAt())
                .build();
    }
}
