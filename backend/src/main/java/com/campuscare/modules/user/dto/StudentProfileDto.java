package com.campuscare.modules.user.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;

public class StudentProfileDto {

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class Response {
        private Long userId;
        private String rollNumber;
        private String firstName;
        private String lastName;
        private String email;
        private String phoneNumber;
        private String department;
        private String sectionName;
        private int currentSemester;
        private String profileImageUrl;
        private String academicStatus;
        private Instant createdAt;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class UpdateRequest {
        @NotBlank(message = "First name is required")
        @Size(max = 100)
        private String firstName;

        @NotBlank(message = "Last name is required")
        @Size(max = 100)
        private String lastName;

        @Size(max = 20)
        private String phoneNumber;

        @Size(max = 100)
        private String department;

        @Size(max = 20)
        private String sectionName;

        @Min(value = 1, message = "Semester must be >= 1")
        private Integer currentSemester;

        private String profileImageUrl;
    }
}
