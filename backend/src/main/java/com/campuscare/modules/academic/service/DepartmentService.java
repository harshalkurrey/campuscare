package com.campuscare.modules.academic.service;

import com.campuscare.common.dto.PageResponse;
import com.campuscare.common.exception.InvalidRequestException;
import com.campuscare.common.exception.ResourceNotFoundException;
import com.campuscare.modules.academic.domain.Department;
import com.campuscare.modules.academic.dto.DepartmentDto;
import com.campuscare.modules.academic.repository.DepartmentRepository;
import com.campuscare.modules.audit.service.AuditLogService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Slf4j
@Service
@RequiredArgsConstructor
public class DepartmentService {

    private final DepartmentRepository departmentRepository;
    private final AuditLogService auditLogService;

    @Transactional(readOnly = true)
    public PageResponse<DepartmentDto.Response> getAllDepartments(String search, Pageable pageable) {
        Page<Department> page;
        if (search != null && !search.isBlank()) {
            page = departmentRepository.findByNameContainingIgnoreCaseOrCodeContainingIgnoreCase(
                    search.trim(), search.trim(), pageable
            );
        } else {
            page = departmentRepository.findAll(pageable);
        }
        return PageResponse.from(page, page.getContent().stream().map(this::mapToResponse).toList());
    }

    @Transactional(readOnly = true)
    public DepartmentDto.Response getDepartmentById(Long id) {
        Department dept = departmentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Department not found with ID: " + id));
        return mapToResponse(dept);
    }

    @Transactional
    public DepartmentDto.Response createDepartment(DepartmentDto.Request request) {
        if (departmentRepository.existsByCodeIgnoreCase(request.getCode().trim())) {
            throw new InvalidRequestException("Department with code already exists: " + request.getCode());
        }

        Department dept = Department.builder()
                .code(request.getCode().trim().toUpperCase())
                .name(request.getName().trim())
                .description(request.getDescription())
                .isActive(request.getIsActive() != null ? request.getIsActive() : true)
                .build();

        Department saved = departmentRepository.save(dept);
        auditLogService.log("CREATE_DEPARTMENT", "DEPARTMENT", "Created department: " + saved.getCode());
        return mapToResponse(saved);
    }

    @Transactional
    public DepartmentDto.Response updateDepartment(Long id, DepartmentDto.Request request) {
        Department dept = departmentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Department not found with ID: " + id));

        if (!dept.getCode().equalsIgnoreCase(request.getCode().trim()) &&
                departmentRepository.existsByCodeIgnoreCase(request.getCode().trim())) {
            throw new InvalidRequestException("Department code already taken: " + request.getCode());
        }

        dept.setCode(request.getCode().trim().toUpperCase());
        dept.setName(request.getName().trim());
        dept.setDescription(request.getDescription());
        if (request.getIsActive() != null) {
            dept.setActive(request.getIsActive());
        }

        Department updated = departmentRepository.save(dept);
        auditLogService.log("UPDATE_DEPARTMENT", "DEPARTMENT", "Updated department ID: " + updated.getId());
        return mapToResponse(updated);
    }

    @Transactional
    public void setDepartmentActiveStatus(Long id, boolean active) {
        Department dept = departmentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Department not found with ID: " + id));
        dept.setActive(active);
        departmentRepository.save(dept);
        auditLogService.log("TOGGLE_DEPARTMENT_STATUS", "DEPARTMENT", "Set department " + id + " active=" + active);
    }

    public DepartmentDto.Response mapToResponse(Department d) {
        return DepartmentDto.Response.builder()
                .id(d.getId())
                .code(d.getCode())
                .name(d.getName())
                .description(d.getDescription())
                .isActive(d.isActive())
                .createdAt(d.getCreatedAt())
                .updatedAt(d.getUpdatedAt())
                .build();
    }
}
