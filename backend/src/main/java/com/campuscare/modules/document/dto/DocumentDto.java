package com.campuscare.modules.document.dto;

import com.campuscare.modules.document.domain.DocumentCategory;
import com.campuscare.modules.notice.domain.TargetAudience;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

public class DocumentDto {

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class CreateRequest {
        @NotBlank(message = "Document title is required")
        @Size(max = 200)
        private String title;

        private String description;

        @NotNull(message = "Category is required")
        private DocumentCategory category;

        private TargetAudience targetAudience = TargetAudience.ALL;
        private Long departmentId;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class Response {
        private Long id;
        private String title;
        private String description;
        private DocumentCategory category;
        private String fileName;
        private long fileSizeBytes;
        private String contentType;
        private String fileUrl;
        private TargetAudience targetAudience;
        private Long departmentId;
        private String departmentName;
        private Long uploadedById;
        private String uploaderEmail;
        private LocalDateTime createdAt;
    }
}
