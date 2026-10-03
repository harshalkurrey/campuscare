package com.campuscare.modules.document.service;

import com.campuscare.common.dto.PageResponse;
import com.campuscare.common.exception.InvalidRequestException;
import com.campuscare.common.exception.ResourceNotFoundException;
import com.campuscare.modules.academic.domain.Department;
import com.campuscare.modules.academic.repository.DepartmentRepository;
import com.campuscare.modules.audit.service.AuditLogService;
import com.campuscare.modules.document.domain.DocumentCategory;
import com.campuscare.modules.document.domain.DocumentEntity;
import com.campuscare.modules.document.dto.DocumentDto;
import com.campuscare.modules.document.repository.DocumentRepository;
import com.campuscare.modules.notice.domain.TargetAudience;
import com.campuscare.modules.storage.service.StorageService;
import com.campuscare.modules.user.domain.Role;
import com.campuscare.modules.user.domain.User;
import com.campuscare.modules.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class DocumentService {

    private final DocumentRepository documentRepository;
    private final DepartmentRepository departmentRepository;
    private final UserRepository userRepository;
    private final StorageService storageService;
    private final AuditLogService auditLogService;

    @Transactional
    public DocumentDto.Response uploadDocument(Long uploaderUserId, MultipartFile file, DocumentDto.CreateRequest req) {
        if (file.isEmpty()) {
            throw new InvalidRequestException("Uploaded file cannot be empty.");
        }

        User uploader = userRepository.findById(uploaderUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Uploader not found: " + uploaderUserId));

        Department dept = null;
        if (req.getDepartmentId() != null) {
            dept = departmentRepository.findById(req.getDepartmentId())
                    .orElseThrow(() -> new ResourceNotFoundException("Department not found: " + req.getDepartmentId()));
        }

        String fileUrl = storageService.store(file, "documents");

        DocumentEntity doc = DocumentEntity.builder()
                .title(req.getTitle().trim())
                .description(req.getDescription())
                .category(req.getCategory())
                .fileName(file.getOriginalFilename() != null ? file.getOriginalFilename() : "document")
                .fileSizeBytes(file.getSize())
                .contentType(file.getContentType() != null ? file.getContentType() : "application/octet-stream")
                .fileUrl(fileUrl)
                .targetAudience(req.getTargetAudience() != null ? req.getTargetAudience() : TargetAudience.ALL)
                .department(dept)
                .uploadedBy(uploader)
                .build();

        DocumentEntity saved = documentRepository.save(doc);
        auditLogService.log("UPLOAD_DOCUMENT", "DOCUMENT", "Uploaded document: " + saved.getTitle());
        return mapToResponse(saved);
    }

    @Transactional(readOnly = true)
    public PageResponse<DocumentDto.Response> getDocuments(
            Role userRole,
            Long departmentId,
            DocumentCategory category,
            String search,
            Pageable pageable
    ) {
        List<TargetAudience> audiences = new ArrayList<>();
        audiences.add(TargetAudience.ALL);
        if (userRole == Role.STUDENT) {
            audiences.add(TargetAudience.STUDENT);
        } else if (userRole == Role.FACULTY) {
            audiences.add(TargetAudience.FACULTY);
        } else if (userRole == Role.ADMIN) {
            audiences.add(TargetAudience.STUDENT);
            audiences.add(TargetAudience.FACULTY);
        }

        Page<DocumentEntity> page = documentRepository.findDocuments(
                audiences,
                category,
                departmentId,
                (search != null && !search.isBlank()) ? search.trim() : null,
                pageable
        );

        return PageResponse.from(page, page.getContent().stream().map(this::mapToResponse).toList());
    }

    @Transactional(readOnly = true)
    public DocumentDto.Response getDocumentById(Long id) {
        DocumentEntity doc = documentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Document not found: " + id));
        return mapToResponse(doc);
    }

    @Transactional
    public void deleteDocument(Long requestingUserId, Role userRole, Long id) {
        DocumentEntity doc = documentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Document not found: " + id));

        if (userRole != Role.ADMIN && !doc.getUploadedBy().getId().equals(requestingUserId)) {
            throw new InvalidRequestException("You are not authorized to delete this document.");
        }

        storageService.delete(doc.getFileUrl());
        documentRepository.delete(doc);
        auditLogService.log("DELETE_DOCUMENT", "DOCUMENT", "Deleted document ID: " + id);
    }

    private DocumentDto.Response mapToResponse(DocumentEntity d) {
        return DocumentDto.Response.builder()
                .id(d.getId())
                .title(d.getTitle())
                .description(d.getDescription())
                .category(d.getCategory())
                .fileName(d.getFileName())
                .fileSizeBytes(d.getFileSizeBytes())
                .contentType(d.getContentType())
                .fileUrl(d.getFileUrl())
                .targetAudience(d.getTargetAudience())
                .departmentId(d.getDepartment() != null ? d.getDepartment().getId() : null)
                .departmentName(d.getDepartment() != null ? d.getDepartment().getName() : null)
                .uploadedById(d.getUploadedBy().getId())
                .uploaderEmail(d.getUploadedBy().getEmail())
                .createdAt(d.getCreatedAt())
                .build();
    }
}
