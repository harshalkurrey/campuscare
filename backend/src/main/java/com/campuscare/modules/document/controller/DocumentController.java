package com.campuscare.modules.document.controller;

import com.campuscare.common.dto.ApiResponse;
import com.campuscare.common.dto.PageResponse;
import com.campuscare.modules.document.domain.DocumentCategory;
import com.campuscare.modules.document.dto.DocumentDto;
import com.campuscare.modules.document.service.DocumentService;
import com.campuscare.security.user.CustomUserDetails;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/v1/documents")
@RequiredArgsConstructor
@Tag(name = "Document Management", description = "Endpoints for academic study materials, syllabus, and circular uploads")
public class DocumentController {

    private final DocumentService documentService;

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasAnyRole('FACULTY', 'ADMIN')")
    @Operation(summary = "Upload Document Metadata & File", description = "Uploads an academic document and stores metadata")
    public ResponseEntity<ApiResponse<DocumentDto.Response>> uploadDocument(
            @RequestPart("file") MultipartFile file,
            @RequestParam("title") String title,
            @RequestParam(value = "description", required = false) String description,
            @RequestParam("category") DocumentCategory category,
            @RequestParam(value = "departmentId", required = false) Long departmentId,
            @AuthenticationPrincipal CustomUserDetails userDetails
    ) {
        DocumentDto.CreateRequest request = DocumentDto.CreateRequest.builder()
                .title(title)
                .description(description)
                .category(category)
                .departmentId(departmentId)
                .build();

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Document uploaded successfully",
                        documentService.uploadDocument(userDetails.getId(), file, request)));
    }

    @GetMapping
    @Operation(summary = "List Documents", description = "Retrieves documents filtered by caller role, category, and department")
    public ResponseEntity<ApiResponse<PageResponse<DocumentDto.Response>>> getDocuments(
            @RequestParam(required = false) Long departmentId,
            @RequestParam(required = false) DocumentCategory category,
            @RequestParam(required = false) String search,
            @PageableDefault(size = 20, sort = "createdAt", direction = Sort.Direction.DESC) Pageable pageable,
            @AuthenticationPrincipal CustomUserDetails userDetails
    ) {
        return ResponseEntity.ok(ApiResponse.success(
                documentService.getDocuments(
                        userDetails != null ? userDetails.getUser().getRole() : null,
                        departmentId,
                        category,
                        search,
                        pageable
                )));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get Document by ID")
    public ResponseEntity<ApiResponse<DocumentDto.Response>> getDocumentById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(documentService.getDocumentById(id)));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('FACULTY', 'ADMIN')")
    @Operation(summary = "Delete Document", description = "Deletes uploaded file and removes metadata")
    public ResponseEntity<ApiResponse<Void>> deleteDocument(
            @PathVariable Long id,
            @AuthenticationPrincipal CustomUserDetails userDetails
    ) {
        documentService.deleteDocument(userDetails.getId(), userDetails.getUser().getRole(), id);
        return ResponseEntity.ok(ApiResponse.success("Document deleted successfully", null));
    }
}
