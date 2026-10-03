package com.campuscare.modules.assignment.dto;

import com.campuscare.modules.assignment.domain.AssignmentStatus;
import com.campuscare.modules.assignment.domain.SubmissionStatus;
import jakarta.validation.constraints.Future;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

public class AssignmentDto {

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class Request {
        @NotNull(message = "Subject ID is required")
        private Long subjectId;

        @NotBlank(message = "Assignment title is required")
        @Size(max = 200)
        private String title;

        private String description;

        @NotNull(message = "Deadline is required")
        private LocalDateTime deadline;

        @Min(value = 1, message = "Max marks must be >= 1")
        private int maxMarks = 100;

        private String attachmentUrl;
        private AssignmentStatus status = AssignmentStatus.PUBLISHED;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class Response {
        private Long id;
        private Long subjectId;
        private String subjectName;
        private String subjectCode;
        private Long facultyId;
        private String facultyEmail;
        private String title;
        private String description;
        private LocalDateTime deadline;
        private int maxMarks;
        private String attachmentUrl;
        private AssignmentStatus status;
        private LocalDateTime createdAt;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class SubmissionRequest {
        private String submissionText;
        private String fileUrl;
        private String fileName;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class SubmissionResponse {
        private Long id;
        private Long assignmentId;
        private String assignmentTitle;
        private Long studentId;
        private String studentEmail;
        private String submissionText;
        private String fileUrl;
        private String fileName;
        private SubmissionStatus status;
        private Integer obtainedMarks;
        private String feedback;
        private LocalDateTime submittedAt;
        private LocalDateTime reviewedAt;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class GradeRequest {
        @NotNull(message = "Obtained marks are required")
        @Min(value = 0, message = "Marks cannot be negative")
        private Integer obtainedMarks;

        private String feedback;
    }
}
