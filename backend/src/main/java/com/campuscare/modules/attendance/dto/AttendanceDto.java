package com.campuscare.modules.attendance.dto;

import com.campuscare.modules.attendance.domain.AttendanceStatus;
import com.campuscare.modules.attendance.domain.CorrectionStatus;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

public class AttendanceDto {

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class MarkRequest {
        @NotNull(message = "Student ID is required")
        private Long studentId;

        @NotNull(message = "Subject ID is required")
        private Long subjectId;

        @NotNull(message = "Attendance date is required")
        private LocalDate attendanceDate;

        @NotNull(message = "Attendance status is required")
        private AttendanceStatus status;

        private String remarks;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class RecordResponse {
        private Long id;
        private Long studentId;
        private String studentEmail;
        private Long facultyId;
        private Long subjectId;
        private String subjectName;
        private String subjectCode;
        private LocalDate attendanceDate;
        private AttendanceStatus status;
        private String remarks;
        private LocalDateTime createdAt;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class CorrectionRequest {
        @NotNull(message = "Attendance record ID is required")
        private Long attendanceId;

        @NotNull(message = "Requested status is required")
        private AttendanceStatus requestedStatus;

        @NotNull(message = "Reason is required")
        private String reason;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class CorrectionReviewRequest {
        @NotNull(message = "Review status is required")
        private CorrectionStatus status;

        private String reviewComments;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class CorrectionResponse {
        private Long id;
        private Long attendanceId;
        private Long studentId;
        private AttendanceStatus originalStatus;
        private AttendanceStatus requestedStatus;
        private String reason;
        private CorrectionStatus status;
        private Long reviewedById;
        private String reviewComments;
        private LocalDateTime reviewedAt;
        private LocalDateTime createdAt;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class OverallAnalyticsResponse {
        private long totalClasses;
        private long presentCount;
        private long absentCount;
        private double attendancePercentage;
        private List<SubjectAnalyticsResponse> subjectAnalytics;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class SubjectAnalyticsResponse {
        private Long subjectId;
        private String subjectCode;
        private String subjectName;
        private long totalClasses;
        private long presentCount;
        private long absentCount;
        private double attendancePercentage;
    }
}
