package com.campuscare.modules.marks.dto;

import com.campuscare.modules.marks.domain.AssessmentType;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;

public class MarkDto {

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class EntryRequest {
        @NotNull(message = "Student ID is required")
        private Long studentId;

        @NotNull(message = "Subject ID is required")
        private Long subjectId;

        @NotNull(message = "Assessment type is required")
        private AssessmentType assessmentType;

        @Min(value = 1, message = "Max marks must be > 0")
        private double maxMarks;

        @Min(value = 0, message = "Obtained marks cannot be negative")
        private double obtainedMarks;

        private String remarks;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class Response {
        private Long id;
        private Long studentId;
        private String studentEmail;
        private Long subjectId;
        private String subjectName;
        private String subjectCode;
        private Long facultyId;
        private AssessmentType assessmentType;
        private double maxMarks;
        private double obtainedMarks;
        private String remarks;
        private LocalDateTime createdAt;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class AcademicSummaryResponse {
        private Long studentId;
        private double totalObtainedMarks;
        private double totalMaxMarks;
        private double aggregatePercentage;
        private double estimatedGpa;
        private List<SubjectMarksSummary> subjects;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class SubjectMarksSummary {
        private Long subjectId;
        private String subjectName;
        private String subjectCode;
        private int credits;
        private double obtainedMarks;
        private double maxMarks;
        private double percentage;
        private List<Response> assessments;
    }
}
