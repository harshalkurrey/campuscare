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

public class SubjectDto {

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class Request {
        @NotNull(message = "Department ID is required")
        private Long departmentId;

        @NotBlank(message = "Subject code is required")
        @Size(max = 30)
        private String code;

        @NotBlank(message = "Subject name is required")
        @Size(max = 150)
        private String name;

        @Min(value = 1, message = "Semester must be >= 1")
        private int semester;

        @Min(value = 1, message = "Credits must be >= 1")
        private int credits = 3;

        private Long facultyId;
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
        private int semester;
        private int credits;
        private Long facultyId;
        private String facultyName;
        private boolean isActive;
        private LocalDateTime createdAt;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class AssignFacultyRequest {
        @NotNull(message = "Faculty ID is required")
        private Long facultyId;
    }
}
