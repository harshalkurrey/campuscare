package com.campuscare.modules.academic.controller;

import com.campuscare.common.dto.ApiResponse;
import com.campuscare.common.dto.PageResponse;
import com.campuscare.modules.academic.dto.SubjectDto;
import com.campuscare.modules.academic.service.SubjectService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/subjects")
@RequiredArgsConstructor
@Tag(name = "Subject Management", description = "Endpoints for academic subjects and faculty assignment")
public class SubjectController {

    private final SubjectService subjectService;

    @GetMapping
    @Operation(summary = "List subjects filtered by department and semester with pagination")
    public ResponseEntity<ApiResponse<PageResponse<SubjectDto.Response>>> getSubjects(
            @RequestParam(required = false) Long departmentId,
            @RequestParam(required = false) Integer semester,
            @PageableDefault(size = 20, sort = "code", direction = Sort.Direction.ASC) Pageable pageable
    ) {
        return ResponseEntity.ok(ApiResponse.success(subjectService.getSubjects(departmentId, semester, pageable)));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get subject details by ID")
    public ResponseEntity<ApiResponse<SubjectDto.Response>> getSubjectById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(subjectService.getSubjectById(id)));
    }

    @GetMapping("/faculty/{facultyId}")
    @PreAuthorize("hasAnyRole('FACULTY', 'ADMIN')")
    @Operation(summary = "List subjects taught by specific faculty member")
    public ResponseEntity<ApiResponse<List<SubjectDto.Response>>> getSubjectsByFaculty(@PathVariable Long facultyId) {
        return ResponseEntity.ok(ApiResponse.success(subjectService.getSubjectsByFaculty(facultyId)));
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Create subject (Admin only)")
    public ResponseEntity<ApiResponse<SubjectDto.Response>> createSubject(
            @Valid @RequestBody SubjectDto.Request request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Subject created successfully", subjectService.createSubject(request)));
    }

    @PatchMapping("/{id}/assign-faculty")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Assign or reassign faculty to subject (Admin only)")
    public ResponseEntity<ApiResponse<SubjectDto.Response>> assignFaculty(
            @PathVariable Long id,
            @Valid @RequestBody SubjectDto.AssignFacultyRequest request
    ) {
        return ResponseEntity.ok(ApiResponse.success("Faculty assigned to subject successfully",
                subjectService.assignFaculty(id, request.getFacultyId())));
    }
}
