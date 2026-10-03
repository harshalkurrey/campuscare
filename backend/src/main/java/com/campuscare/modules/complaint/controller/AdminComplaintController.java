package com.campuscare.modules.complaint.controller;

import com.campuscare.common.dto.ApiResponse;
import com.campuscare.common.dto.PageResponse;
import com.campuscare.modules.complaint.domain.ComplaintPriority;
import com.campuscare.modules.complaint.domain.ComplaintStatus;
import com.campuscare.modules.complaint.dto.ComplaintCategoryDto;
import com.campuscare.modules.complaint.dto.ComplaintDto;
import com.campuscare.modules.complaint.service.ComplaintCategoryService;
import com.campuscare.modules.complaint.service.ComplaintService;
import com.campuscare.security.user.CustomUserDetails;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/api/v1/admin/complaints")
@RequiredArgsConstructor
@Tag(name = "Admin Complaint Management", description = "Administrative complaint triage, status management, assignment, internal notes, analytics")
@SecurityRequirement(name = "bearerAuth")
public class AdminComplaintController {

    private final ComplaintService complaintService;
    private final ComplaintCategoryService categoryService;

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'FACULTY')")
    @Operation(summary = "Search and filter all campus complaints (with anonymous identity masking)")
    public ResponseEntity<ApiResponse<PageResponse<ComplaintDto.Response>>> listComplaints(
            @RequestParam(required = false) ComplaintStatus status,
            @RequestParam(required = false) ComplaintPriority priority,
            @RequestParam(required = false) Long categoryId,
            @RequestParam(required = false) Long departmentId,
            @RequestParam(required = false) Long assignedUserId,
            @RequestParam(required = false) Boolean isAnonymous,
            @RequestParam(required = false) String search,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime fromDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime toDate,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size
    ) {
        Pageable pageable = PageRequest.of(page, size);
        PageResponse<ComplaintDto.Response> res = complaintService.getAdminComplaints(
                status, priority, categoryId, departmentId, assignedUserId, isAnonymous, search, fromDate, toDate, pageable
        );
        return ResponseEntity.ok(ApiResponse.success(res, "Complaints list retrieved."));
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'FACULTY')")
    @Operation(summary = "Get full complaint details including timeline and internal notes (anonymous submitters masked)")
    public ResponseEntity<ApiResponse<ComplaintDto.DetailResponse>> getComplaintDetails(
            @PathVariable Long id
    ) {
        ComplaintDto.DetailResponse res = complaintService.getComplaintDetailsForAdmin(id);
        return ResponseEntity.ok(ApiResponse.success(res, "Complaint details retrieved."));
    }

    @PutMapping("/{id}/status")
    @PreAuthorize("hasAnyRole('ADMIN', 'FACULTY')")
    @Operation(summary = "Transition complaint status (SUBMITTED -> UNDER_REVIEW -> IN_PROGRESS -> RESOLVED -> CLOSED)")
    public ResponseEntity<ApiResponse<ComplaintDto.Response>> updateStatus(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @PathVariable Long id,
            @Valid @RequestBody ComplaintDto.StatusUpdateRequest request
    ) {
        ComplaintDto.Response res = complaintService.updateStatus(userDetails.getId(), id, request);
        return ResponseEntity.ok(ApiResponse.success(res, "Complaint status updated to " + res.getStatus()));
    }

    @PutMapping("/{id}/assign")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Assign complaint to a department and/or responsible staff member")
    public ResponseEntity<ApiResponse<ComplaintDto.Response>> assignComplaint(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @PathVariable Long id,
            @Valid @RequestBody ComplaintDto.AssignRequest request
    ) {
        ComplaintDto.Response res = complaintService.assignComplaint(userDetails.getId(), id, request);
        return ResponseEntity.ok(ApiResponse.success(res, "Complaint assigned successfully."));
    }

    @PutMapping("/{id}/priority")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Manually adjust complaint priority with documented rationale")
    public ResponseEntity<ApiResponse<ComplaintDto.Response>> updatePriority(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @PathVariable Long id,
            @Valid @RequestBody ComplaintDto.PriorityUpdateRequest request
    ) {
        ComplaintDto.Response res = complaintService.updatePriority(userDetails.getId(), id, request);
        return ResponseEntity.ok(ApiResponse.success(res, "Priority updated to " + res.getPriority()));
    }

    @PostMapping("/{id}/reply")
    @PreAuthorize("hasAnyRole('ADMIN', 'FACULTY')")
    @Operation(summary = "Post official admin response, internal staff note, or request additional information")
    public ResponseEntity<ApiResponse<ComplaintDto.MessageResponse>> postMessage(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @PathVariable Long id,
            @Valid @RequestBody ComplaintDto.MessageRequest request
    ) {
        ComplaintDto.MessageResponse res = complaintService.postMessage(userDetails.getId(), id, request, true);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success(res, "Message posted successfully."));
    }

    @PostMapping("/{id}/reopen/review")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Approve or reject a student reopen request")
    public ResponseEntity<ApiResponse<Void>> reviewReopen(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @PathVariable Long id,
            @Valid @RequestBody ComplaintDto.ReopenReviewDto request
    ) {
        complaintService.reviewReopen(userDetails.getId(), id, request);
        return ResponseEntity.ok(ApiResponse.success("Reopen request reviewed successfully.", null));
    }

    @PostMapping("/{id}/reveal-identity")
    @PreAuthorize("hasAuthority('ADMIN_REVEAL_ANONYMOUS_IDENTITY')")
    @Operation(summary = "Exceptional legal/safety access to reveal anonymous student identity (strictly audited)")
    public ResponseEntity<ApiResponse<ComplaintDto.IdentityRevealResponse>> revealAnonymousIdentity(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @PathVariable Long id,
            @Valid @RequestBody ComplaintDto.IdentityRevealRequest request
    ) {
        ComplaintDto.IdentityRevealResponse res = complaintService.revealAnonymousIdentity(
                userDetails.getId(), id, request
        );
        return ResponseEntity.ok(ApiResponse.success(res, "Anonymous identity revealed under security protocol."));
    }

    @GetMapping("/analytics")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Get high-level grievance analytics, distributions and resolution metrics")
    public ResponseEntity<ApiResponse<ComplaintDto.AnalyticsResponse>> getAnalytics() {
        return ResponseEntity.ok(ApiResponse.success(complaintService.getAnalytics(), "Grievance analytics retrieved."));
    }

    @GetMapping("/analytics/departments")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Get department-level complaint counts and resolution rates")
    public ResponseEntity<ApiResponse<List<ComplaintDto.DepartmentStatDto>>> getDepartmentStatistics() {
        return ResponseEntity.ok(ApiResponse.success(complaintService.getDepartmentStatistics(), "Department statistics retrieved."));
    }

    // --- Category Management ---
    @GetMapping("/categories")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "List all complaint categories (active and inactive)")
    public ResponseEntity<ApiResponse<List<ComplaintCategoryDto.Response>>> getAllCategories() {
        return ResponseEntity.ok(ApiResponse.success(categoryService.getAllCategories(), "All categories retrieved."));
    }

    @PostMapping("/categories")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Create a new complaint category")
    public ResponseEntity<ApiResponse<ComplaintCategoryDto.Response>> createCategory(
            @Valid @RequestBody ComplaintCategoryDto.Request request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success(categoryService.createCategory(request), "Category created."));
    }

    @PutMapping("/categories/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Update an existing complaint category")
    public ResponseEntity<ApiResponse<ComplaintCategoryDto.Response>> updateCategory(
            @PathVariable Long id,
            @Valid @RequestBody ComplaintCategoryDto.Request request
    ) {
        return ResponseEntity.ok(ApiResponse.success(categoryService.updateCategory(id, request), "Category updated."));
    }
}
