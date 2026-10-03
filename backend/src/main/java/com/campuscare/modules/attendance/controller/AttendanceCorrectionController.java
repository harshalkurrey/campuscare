package com.campuscare.modules.attendance.controller;

import com.campuscare.common.dto.ApiResponse;
import com.campuscare.modules.attendance.dto.AttendanceDto;
import com.campuscare.modules.attendance.service.AttendanceService;
import com.campuscare.security.user.CustomUserDetails;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/attendance/corrections")
@RequiredArgsConstructor
@Tag(name = "Attendance Corrections", description = "Endpoints for student correction requests and faculty reviews")
public class AttendanceCorrectionController {

    private final AttendanceService attendanceService;

    @PostMapping("/request")
    @PreAuthorize("hasRole('STUDENT')")
    @Operation(summary = "Submit Attendance Correction Request", description = "Student submits a request to correct an attendance record")
    public ResponseEntity<ApiResponse<AttendanceDto.CorrectionResponse>> requestCorrection(
            @Valid @RequestBody AttendanceDto.CorrectionRequest request,
            @AuthenticationPrincipal CustomUserDetails userDetails
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Correction request submitted",
                        attendanceService.submitCorrectionRequest(userDetails.getId(), request)));
    }

    @PatchMapping("/{correctionId}/review")
    @PreAuthorize("hasAnyRole('FACULTY', 'ADMIN')")
    @Operation(summary = "Review Attendance Correction Request", description = "Faculty or Admin reviews and approves/rejects correction")
    public ResponseEntity<ApiResponse<AttendanceDto.CorrectionResponse>> reviewCorrection(
            @PathVariable Long correctionId,
            @Valid @RequestBody AttendanceDto.CorrectionReviewRequest request,
            @AuthenticationPrincipal CustomUserDetails userDetails
    ) {
        return ResponseEntity.ok(ApiResponse.success("Correction request reviewed",
                attendanceService.reviewCorrection(userDetails.getId(), correctionId, request)));
    }
}
