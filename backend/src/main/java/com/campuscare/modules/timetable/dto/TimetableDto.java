package com.campuscare.modules.timetable.dto;

import com.campuscare.modules.timetable.domain.DayOfWeek;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalTime;

public class TimetableDto {

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class Request {
        @NotNull(message = "Subject ID is required")
        private Long subjectId;

        @NotNull(message = "Faculty ID is required")
        private Long facultyId;

        @NotNull(message = "Department ID is required")
        private Long departmentId;

        @NotNull(message = "Day of week is required")
        private DayOfWeek dayOfWeek;

        @NotNull(message = "Start time is required")
        private LocalTime startTime;

        @NotNull(message = "End time is required")
        private LocalTime endTime;

        @NotBlank(message = "Room number is required")
        @Size(max = 50)
        private String roomNumber;

        @NotBlank(message = "Section is required")
        @Size(max = 20)
        private String section;

        @Min(value = 1, message = "Semester must be >= 1")
        private int semester;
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
        private Long departmentId;
        private String departmentName;
        private DayOfWeek dayOfWeek;
        private LocalTime startTime;
        private LocalTime endTime;
        private String roomNumber;
        private String section;
        private int semester;
    }
}
