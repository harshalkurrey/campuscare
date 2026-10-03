package com.campuscare.modules.attendance.controller;

import com.campuscare.common.dto.ApiResponse;
import com.campuscare.common.dto.PageResponse;
import com.campuscare.modules.attendance.dto.AttendanceDto;
import com.campuscare.modules.attendance.service.AttendanceService;
import com.campuscare.security.user.CustomUserDetails;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/attendance")
@RequiredArgsConstructor
@Tag(name = "Attendance Management", description = "Endpoints for manual one-by-one attendance marking and analytics")
public class AttendanceController {

    private final AttendanceService attendanceService;

    @PostMapping("/mark")
    @PreAuthorize("hasAnyRole('FACULTY', 'ADMIN')")
    @Operation(summary = "Mark Student Attendance One-by-One", description = "Faculty marks attendance for a specific student and subject")
    public ResponseEntity<ApiResponse<AttendanceDto.RecordResponse>> markAttendance(
            @Valid @RequestBody AttendanceDto.MarkRequest request,
            @AuthenticationPrincipal CustomUserDetails userDetails
    ) {
        return ResponseEntity.ok(ApiResponse.success("Attendance marked successfully",
                attendanceService.markAttendance(userDetails.getId(), request)));
    }

    @GetMapping("/students/{studentId}")
    @PreAuthorize("@resourceSecurity.isOwner(authentication, #studentId) or hasAnyRole('FACULTY', 'ADMIN')")
    @Operation(summary = "Get Student Attendance Records", description = "Retrieves attendance records for a student with pagination and optional subject filter")
    public ResponseEntity<ApiResponse<PageResponse<AttendanceDto.RecordResponse>>> getStudentAttendance(
            @PathVariable Long studentId,
            @RequestParam(required = false) Long subjectId,
            @PageableDefault(size = 20, sort = "attendanceDate", direction = Sort.Direction.DESC) Pageable pageable
    ) {
        return ResponseEntity.ok(ApiResponse.success(attendanceService.getStudentAttendance(studentId, subjectId, pageable)));
    }

    @GetMapping("/students/{studentId}/analytics")
    @PreAuthorize("@resourceSecurity.isOwner(authentication, #studentId) or hasAnyRole('FACULTY', 'ADMIN')")
    @Operation(summary = "Get Attendance Analytics", description = "Calculates overall and subject-wise attendance percentages")
    public ResponseEntity<ApiResponse<AttendanceDto.OverallAnalyticsResponse>> getAttendanceAnalytics(
            @PathVariable Long studentId
    ) {
        return ResponseEntity.ok(ApiResponse.success(attendanceService.getAttendanceAnalytics(studentId)));
    }
}
