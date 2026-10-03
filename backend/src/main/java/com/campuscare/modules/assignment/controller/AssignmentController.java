package com.campuscare.modules.assignment.controller;

import com.campuscare.common.dto.ApiResponse;
import com.campuscare.common.dto.PageResponse;
import com.campuscare.modules.assignment.dto.AssignmentDto;
import com.campuscare.modules.assignment.service.AssignmentService;
import com.campuscare.security.user.CustomUserDetails;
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
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/assignments")
@RequiredArgsConstructor
@Tag(name = "Assignment Management", description = "Endpoints for course assignments, student submissions, and grading")
public class AssignmentController {

    private final AssignmentService assignmentService;

    @PostMapping
    @PreAuthorize("hasAnyRole('FACULTY', 'ADMIN')")
    @Operation(summary = "Create Assignment", description = "Faculty creates a coursework assignment with a deadline")
    public ResponseEntity<ApiResponse<AssignmentDto.Response>> createAssignment(
            @Valid @RequestBody AssignmentDto.Request request,
            @AuthenticationPrincipal CustomUserDetails userDetails
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Assignment created successfully",
                        assignmentService.createAssignment(userDetails.getId(), request)));
    }

    @GetMapping("/subject/{subjectId}")
    @Operation(summary = "List Assignments by Subject", description = "Retrieves assignments for a subject with pagination")
    public ResponseEntity<ApiResponse<PageResponse<AssignmentDto.Response>>> getAssignmentsBySubject(
            @PathVariable Long subjectId,
            @PageableDefault(size = 15, sort = "deadline", direction = Sort.Direction.ASC) Pageable pageable
    ) {
        return ResponseEntity.ok(ApiResponse.success(assignmentService.getAssignmentsBySubject(subjectId, pageable)));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get Assignment by ID")
    public ResponseEntity<ApiResponse<AssignmentDto.Response>> getAssignmentById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(assignmentService.getAssignmentById(id)));
    }

    @PostMapping("/{id}/submit")
    @PreAuthorize("hasRole('STUDENT')")
    @Operation(summary = "Submit Assignment", description = "Student submits their coursework text/file")
    public ResponseEntity<ApiResponse<AssignmentDto.SubmissionResponse>> submitAssignment(
            @PathVariable Long id,
            @RequestBody AssignmentDto.SubmissionRequest request,
            @AuthenticationPrincipal CustomUserDetails userDetails
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Assignment submitted successfully",
                        assignmentService.submitAssignment(userDetails.getId(), id, request)));
    }

    @GetMapping("/{id}/my-submission")
    @PreAuthorize("hasRole('STUDENT')")
    @Operation(summary = "Get Student's Own Submission for Assignment")
    public ResponseEntity<ApiResponse<AssignmentDto.SubmissionResponse>> getMySubmission(
            @PathVariable Long id,
            @AuthenticationPrincipal CustomUserDetails userDetails
    ) {
        return ResponseEntity.ok(ApiResponse.success(assignmentService.getStudentSubmission(userDetails.getId(), id)));
    }

    @GetMapping("/{id}/submissions")
    @PreAuthorize("hasAnyRole('FACULTY', 'ADMIN')")
    @Operation(summary = "Get Submissions for Assignment (Faculty only)")
    public ResponseEntity<ApiResponse<PageResponse<AssignmentDto.SubmissionResponse>>> getSubmissions(
            @PathVariable Long id,
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @PageableDefault(size = 20, sort = "submittedAt", direction = Sort.Direction.DESC) Pageable pageable
    ) {
        return ResponseEntity.ok(ApiResponse.success(assignmentService.getSubmissionsForAssignment(userDetails.getId(), id, pageable)));
    }

    @PatchMapping("/submissions/{submissionId}/grade")
    @PreAuthorize("hasAnyRole('FACULTY', 'ADMIN')")
    @Operation(summary = "Grade Submission", description = "Faculty reviews and marks a student's submission")
    public ResponseEntity<ApiResponse<AssignmentDto.SubmissionResponse>> gradeSubmission(
            @PathVariable Long submissionId,
            @Valid @RequestBody AssignmentDto.GradeRequest request,
            @AuthenticationPrincipal CustomUserDetails userDetails
    ) {
        return ResponseEntity.ok(ApiResponse.success("Submission graded successfully",
                assignmentService.gradeSubmission(userDetails.getId(), submissionId, request)));
    }
}
