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

public class SectionDto {

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class Request {
        @NotNull(message = "Department ID is required")
        private Long departmentId;

        private Long courseId;

        @Min(value = 1, message = "Semester must be >= 1")
        private int semester;

        @NotBlank(message = "Section name is required")
        @Size(max = 20)
        private String name;

        @NotBlank(message = "Academic year is required (e.g. 2024-2025)")
        @Size(max = 20)
        private String academicYear;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class Response {
        private Long id;
        private Long departmentId;
        private String departmentName;
        private Long courseId;
        private String courseName;
        private int semester;
        private String name;
        private String academicYear;
        private LocalDateTime createdAt;
    }
}
