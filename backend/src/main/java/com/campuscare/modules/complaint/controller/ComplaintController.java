package com.campuscare.modules.complaint.controller;

import com.campuscare.common.dto.ApiResponse;
import com.campuscare.common.dto.PageResponse;
import com.campuscare.common.exception.InvalidRequestException;
import com.campuscare.modules.complaint.domain.ComplaintStatus;
import com.campuscare.modules.complaint.dto.ComplaintCategoryDto;
import com.campuscare.modules.complaint.dto.ComplaintDto;
import com.campuscare.modules.complaint.service.ComplaintCategoryService;
import com.campuscare.modules.complaint.service.ComplaintService;
import com.campuscare.modules.storage.service.StorageService;
import com.campuscare.security.user.CustomUserDetails;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;
import java.util.Set;

@RestController
@RequestMapping("/api/v1/complaints")
@RequiredArgsConstructor
@Tag(name = "Complaints & Suggestions", description = "Student complaint submission, anonymous grievance handling, tracking and feedback")
@SecurityRequirement(name = "bearerAuth")
public class ComplaintController {

    private final ComplaintService complaintService;
    private final ComplaintCategoryService categoryService;
    private final StorageService storageService;

    private static final Set<String> ALLOWED_EXTENSIONS = Set.of(
            "jpg", "jpeg", "png", "webp", "pdf", "txt", "doc", "docx", "mp4", "mp3", "wav"
    );
    private static final long MAX_FILE_SIZE = 25 * 1024 * 1024; // 25 MB

    @GetMapping("/categories")
    @Operation(summary = "Get active complaint categories for student selection")
    public ResponseEntity<ApiResponse<List<ComplaintCategoryDto.Response>>> getActiveCategories() {
        return ResponseEntity.ok(ApiResponse.success(categoryService.getActiveCategories(), "Active categories retrieved."));
    }

    @PostMapping
    @PreAuthorize("hasRole('STUDENT')")
    @Operation(summary = "Submit a complaint or suggestion (supports Normal or Anonymous)")
    public ResponseEntity<ApiResponse<ComplaintDto.Response>> createComplaint(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @Valid @RequestBody ComplaintDto.CreateRequest request
    ) {
        ComplaintDto.Response res = complaintService.createComplaint(userDetails.getId(), request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success(res, "Complaint submitted successfully. Ticket ID: " + res.getTicketId()));
    }

    @GetMapping("/my-complaints")
    @PreAuthorize("hasRole('STUDENT')")
    @Operation(summary = "Get list of own complaints/suggestions for authenticated student")
    public ResponseEntity<ApiResponse<PageResponse<ComplaintDto.Response>>> getMyComplaints(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @RequestParam(required = false) ComplaintStatus status,
            @RequestParam(required = false) Long categoryId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size
    ) {
        Pageable pageable = PageRequest.of(page, size);
        PageResponse<ComplaintDto.Response> res = complaintService.getStudentComplaints(
                userDetails.getId(), status, categoryId, pageable
        );
        return ResponseEntity.ok(ApiResponse.success(res, "Student complaints retrieved."));
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasRole('STUDENT')")
    @Operation(summary = "Get details, conversation thread and timeline of own complaint")
    public ResponseEntity<ApiResponse<ComplaintDto.DetailResponse>> getComplaintDetails(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @PathVariable Long id
    ) {
        ComplaintDto.DetailResponse res = complaintService.getComplaintDetailsForStudent(userDetails.getId(), id);
        return ResponseEntity.ok(ApiResponse.success(res, "Complaint details retrieved."));
    }

    @PostMapping("/{id}/reply")
    @PreAuthorize("hasRole('STUDENT')")
    @Operation(summary = "Post student reply or response to additional info request")
    public ResponseEntity<ApiResponse<ComplaintDto.MessageResponse>> postReply(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @PathVariable Long id,
            @Valid @RequestBody ComplaintDto.MessageRequest request
    ) {
        ComplaintDto.MessageResponse res = complaintService.postMessage(userDetails.getId(), id, request, false);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success(res, "Reply posted successfully."));
    }

    @PostMapping("/{id}/reopen")
    @PreAuthorize("hasRole('STUDENT')")
    @Operation(summary = "Request reopening of a resolved or closed complaint")
    public ResponseEntity<ApiResponse<Void>> requestReopen(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @PathVariable Long id,
            @Valid @RequestBody ComplaintDto.ReopenRequestDto request
    ) {
        complaintService.requestReopen(userDetails.getId(), id, request);
        return ResponseEntity.ok(ApiResponse.success("Reopen request submitted for review.", null));
    }

    @PostMapping("/{id}/feedback")
    @PreAuthorize("hasRole('STUDENT')")
    @Operation(summary = "Submit rating and feedback for a resolved/closed complaint")
    public ResponseEntity<ApiResponse<ComplaintDto.FeedbackResponse>> submitFeedback(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @PathVariable Long id,
            @Valid @RequestBody ComplaintDto.FeedbackRequest request
    ) {
        ComplaintDto.FeedbackResponse res = complaintService.submitFeedback(userDetails.getId(), id, request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success(res, "Feedback recorded successfully. Thank you!"));
    }

    @PostMapping(value = "/attachments/upload", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasAnyRole('STUDENT', 'FACULTY', 'ADMIN')")
    @Operation(summary = "Securely upload an attachment for a complaint or reply")
    public ResponseEntity<ApiResponse<ComplaintDto.AttachmentPayload>> uploadAttachment(
            @RequestParam("file") MultipartFile file
    ) throws IOException {
        if (file.isEmpty()) {
            throw new InvalidRequestException("Cannot upload an empty file.");
        }

        if (file.getSize() > MAX_FILE_SIZE) {
            throw new InvalidRequestException("File exceeds maximum allowed size of 25 MB.");
        }

        String originalName = file.getOriginalFilename() != null ? file.getOriginalFilename().trim() : "file";
        String ext = "";
        int dotIdx = originalName.lastIndexOf('.');
        if (dotIdx > 0) {
            ext = originalName.substring(dotIdx + 1).toLowerCase();
        }

        if (!ALLOWED_EXTENSIONS.contains(ext)) {
            throw new InvalidRequestException("Unsupported or disallowed file extension: " + ext);
        }

        String fileKey = storageService.store(file, "complaints");
        String fileUrl = "/api/v1/storage/" + fileKey;

        ComplaintDto.AttachmentPayload payload = ComplaintDto.AttachmentPayload.builder()
                .fileKey(fileKey)
                .fileName(originalName)
                .fileType(file.getContentType() != null ? file.getContentType() : "application/octet-stream")
                .fileSize(file.getSize())
                .fileUrl(fileUrl)
                .build();

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success(payload, "File uploaded successfully."));
    }
}
