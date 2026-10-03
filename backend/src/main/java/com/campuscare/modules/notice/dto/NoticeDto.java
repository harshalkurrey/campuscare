package com.campuscare.modules.notice.dto;

import com.campuscare.modules.notice.domain.NoticeCategory;
import com.campuscare.modules.notice.domain.NoticePriority;
import com.campuscare.modules.notice.domain.TargetAudience;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

public class NoticeDto {

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class Request {
        @NotBlank(message = "Notice title is required")
        @Size(max = 200)
        private String title;

        @NotBlank(message = "Notice content is required")
        private String content;

        @NotNull(message = "Notice category is required")
        private NoticeCategory category;

        private NoticePriority priority = NoticePriority.NORMAL;
        private TargetAudience targetAudience = TargetAudience.ALL;
        private Long departmentId;
        private Boolean isPublished = true;
        private LocalDateTime expiryDate;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class Response {
        private Long id;
        private String title;
        private String content;
        private NoticeCategory category;
        private NoticePriority priority;
        private TargetAudience targetAudience;
        private Long departmentId;
        private String departmentName;
        private Long publishedById;
        private String publisherEmail;
        private boolean isPublished;
        private LocalDateTime publishDate;
        private LocalDateTime expiryDate;
        private LocalDateTime createdAt;
    }
}
