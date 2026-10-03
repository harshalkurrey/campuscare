package com.campuscare.modules.academic.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

public class CourseDto {

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class Request {
        @NotNull(message = "Department ID is required")
        private Long departmentId;

        @NotBlank(message = "Course code is required")
        @Size(max = 20, message = "Course code cannot exceed 20 characters")
        private String code;

        @NotBlank(message = "Course name is required")
        @Size(max = 150, message = "Course name cannot exceed 150 characters")
        private String name;

        @Min(value = 1, message = "Total semesters must be at least 1")
        private int totalSemesters = 8;

        private Boolean isActive;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class Response {
        private Long id;
        private Long departmentId;
        private String departmentName;
        private String code;
        private String name;
        private int totalSemesters;
        private boolean isActive;
        private LocalDateTime createdAt;
    }
}
