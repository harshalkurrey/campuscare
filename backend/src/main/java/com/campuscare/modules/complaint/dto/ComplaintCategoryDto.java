package com.campuscare.modules.complaint.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.*;

import java.time.LocalDateTime;

public class ComplaintCategoryDto {

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class Request {
        @NotBlank(message = "Category code is required.")
        @Size(max = 50)
        private String code;

        @NotBlank(message = "Category name is required.")
        @Size(max = 100)
        private String name;

        private String description;
        private Boolean active;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class Response {
        private Long id;
        private String code;
        private String name;
        private String description;
        private boolean active;
        private LocalDateTime createdAt;
    }
}
