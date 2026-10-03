package com.campuscare.modules.marks.controller;

import com.campuscare.common.dto.ApiResponse;
import com.campuscare.common.dto.PageResponse;
import com.campuscare.modules.marks.dto.MarkDto;
import com.campuscare.modules.marks.service.MarkService;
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

import java.util.List;

@RestController
@RequestMapping("/api/v1/marks")
@RequiredArgsConstructor
@Tag(name = "Marks & Academic Performance", description = "Endpoints for recording student marks and viewing performance analytics")
public class MarkController {

    private final MarkService markService;

    @PostMapping
    @PreAuthorize("hasAnyRole('FACULTY', 'ADMIN')")
    @Operation(summary = "Record Student Mark", description = "Faculty enters or updates an assessment score for an authorized student and subject")
    public ResponseEntity<ApiResponse<MarkDto.Response>> recordMark(
            @Valid @RequestBody MarkDto.EntryRequest request,
            @AuthenticationPrincipal CustomUserDetails userDetails
    ) {
        return ResponseEntity.ok(ApiResponse.success("Mark recorded successfully",
                markService.recordMark(userDetails.getId(), request)));
    }

    @GetMapping("/students/{studentId}")
    @PreAuthorize("@resourceSecurity.isOwner(authentication, #studentId) or hasAnyRole('FACULTY', 'ADMIN')")
    @Operation(summary = "Get Student Marks", description = "Retrieves marks list for student with IDOR protection")
    public ResponseEntity<ApiResponse<List<MarkDto.Response>>> getStudentMarks(
            @PathVariable Long studentId,
            @RequestParam(required = false) Long subjectId
    ) {
        return ResponseEntity.ok(ApiResponse.success(markService.getStudentMarks(studentId, subjectId)));
    }

    @GetMapping("/students/{studentId}/summary")
    @PreAuthorize("@resourceSecurity.isOwner(authentication, #studentId) or hasAnyRole('FACULTY', 'ADMIN')")
    @Operation(summary = "Get Academic Performance Summary", description = "Calculates aggregate percentages, GPA estimate, and subject breakdown")
    public ResponseEntity<ApiResponse<MarkDto.AcademicSummaryResponse>> getStudentAcademicSummary(
            @PathVariable Long studentId
    ) {
        return ResponseEntity.ok(ApiResponse.success(markService.getStudentAcademicSummary(studentId)));
    }

    @GetMapping("/subject/{subjectId}")
    @PreAuthorize("hasAnyRole('FACULTY', 'ADMIN')")
    @Operation(summary = "Get Marks for Subject", description = "Faculty retrieves class marks for their subject")
    public ResponseEntity<ApiResponse<PageResponse<MarkDto.Response>>> getSubjectMarks(
            @PathVariable Long subjectId,
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @PageableDefault(size = 20, sort = "createdAt", direction = Sort.Direction.DESC) Pageable pageable
    ) {
        return ResponseEntity.ok(ApiResponse.success(markService.getSubjectMarks(userDetails.getId(), subjectId, pageable)));
    }
}
