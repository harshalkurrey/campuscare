package com.campuscare.modules.academic.controller;

import com.campuscare.common.dto.ApiResponse;
import com.campuscare.common.dto.PageResponse;
import com.campuscare.modules.academic.dto.CourseDto;
import com.campuscare.modules.academic.dto.SectionDto;
import com.campuscare.modules.academic.service.AcademicStructureService;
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
@RequestMapping("/api/v1/academic")
@RequiredArgsConstructor
@Tag(name = "Academic Structure", description = "Endpoints for courses, programs, and academic sections")
public class AcademicStructureController {

    private final AcademicStructureService academicStructureService;

    // Courses
    @GetMapping("/departments/{departmentId}/courses")
    @Operation(summary = "List courses for a department")
    public ResponseEntity<ApiResponse<PageResponse<CourseDto.Response>>> getCoursesByDepartment(
            @PathVariable Long departmentId,
            @PageableDefault(size = 20, sort = "name", direction = Sort.Direction.ASC) Pageable pageable
    ) {
        return ResponseEntity.ok(ApiResponse.success(academicStructureService.getCoursesByDepartment(departmentId, pageable)));
    }

    @PostMapping("/courses")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Create course/program (Admin only)")
    public ResponseEntity<ApiResponse<CourseDto.Response>> createCourse(
            @Valid @RequestBody CourseDto.Request request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Course created successfully", academicStructureService.createCourse(request)));
    }

    // Sections
    @GetMapping("/departments/{departmentId}/sections")
    @Operation(summary = "Get sections for department and semester")
    public ResponseEntity<ApiResponse<List<SectionDto.Response>>> getSections(
            @PathVariable Long departmentId,
            @RequestParam int semester,
            @RequestParam(required = false) String academicYear
    ) {
        return ResponseEntity.ok(ApiResponse.success(academicStructureService.getSections(departmentId, semester, academicYear)));
    }

    @PostMapping("/sections")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Create academic section (Admin only)")
    public ResponseEntity<ApiResponse<SectionDto.Response>> createSection(
            @Valid @RequestBody SectionDto.Request request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Section created successfully", academicStructureService.createSection(request)));
    }
}
