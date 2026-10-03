package com.campuscare.modules.notice.controller;

import com.campuscare.common.dto.ApiResponse;
import com.campuscare.common.dto.PageResponse;
import com.campuscare.modules.notice.domain.NoticeCategory;
import com.campuscare.modules.notice.domain.NoticePriority;
import com.campuscare.modules.notice.dto.NoticeDto;
import com.campuscare.modules.notice.service.NoticeService;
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
@RequestMapping("/api/v1/notices")
@RequiredArgsConstructor
@Tag(name = "Notice Management", description = "Endpoints for academic circulars and targeted notices")
public class NoticeController {

    private final NoticeService noticeService;

    @GetMapping
    @Operation(summary = "Get Notice Feed", description = "Returns active notices matching caller's role, department, with category and priority filters")
    public ResponseEntity<ApiResponse<PageResponse<NoticeDto.Response>>> getNoticeFeed(
            @RequestParam(required = false) Long departmentId,
            @RequestParam(required = false) NoticeCategory category,
            @RequestParam(required = false) NoticePriority priority,
            @RequestParam(required = false) String search,
            @PageableDefault(size = 15, sort = "publishDate", direction = Sort.Direction.DESC) Pageable pageable,
            @AuthenticationPrincipal CustomUserDetails userDetails
    ) {
        return ResponseEntity.ok(ApiResponse.success(
                noticeService.getNoticeFeed(userDetails != null ? userDetails.getUser().getRole() : null,
                        departmentId, category, priority, search, pageable)));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get Notice by ID")
    public ResponseEntity<ApiResponse<NoticeDto.Response>> getNoticeById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(noticeService.getNoticeById(id)));
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Publish New Notice (Admin only)")
    public ResponseEntity<ApiResponse<NoticeDto.Response>> createNotice(
            @Valid @RequestBody NoticeDto.Request request,
            @AuthenticationPrincipal CustomUserDetails userDetails
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Notice published successfully",
                        noticeService.createNotice(userDetails.getId(), request)));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Update Notice (Admin only)")
    public ResponseEntity<ApiResponse<NoticeDto.Response>> updateNotice(
            @PathVariable Long id,
            @Valid @RequestBody NoticeDto.Request request
    ) {
        return ResponseEntity.ok(ApiResponse.success("Notice updated successfully",
                noticeService.updateNotice(id, request)));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Delete Notice (Admin only)")
    public ResponseEntity<ApiResponse<Void>> deleteNotice(@PathVariable Long id) {
        noticeService.deleteNotice(id);
        return ResponseEntity.ok(ApiResponse.success("Notice deleted successfully", null));
    }
}
