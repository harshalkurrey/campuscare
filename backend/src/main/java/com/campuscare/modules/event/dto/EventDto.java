package com.campuscare.modules.event.dto;

import com.campuscare.modules.event.domain.EventCategory;
import com.campuscare.modules.event.domain.EventStatus;
import com.campuscare.modules.event.domain.RegistrationStatus;
import jakarta.validation.constraints.Future;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

public class EventDto {

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class Request {
        @NotBlank(message = "Event title is required")
        @Size(max = 200)
        private String title;

        @NotBlank(message = "Event description is required")
        private String description;

        @NotBlank(message = "Venue is required")
        @Size(max = 150)
        private String venue;

        @NotNull(message = "Start time is required")
        private LocalDateTime startTime;

        @NotNull(message = "End time is required")
        private LocalDateTime endTime;

        @NotNull(message = "Category is required")
        private EventCategory category;

        @NotBlank(message = "Organizer is required")
        @Size(max = 100)
        private String organizer;

        private Boolean registrationRequired = false;
        private Integer capacity = 0;
        private EventStatus status = EventStatus.UPCOMING;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class Response {
        private Long id;
        private String title;
        private String description;
        private String venue;
        private LocalDateTime startTime;
        private LocalDateTime endTime;
        private EventCategory category;
        private String organizer;
        private boolean registrationRequired;
        private int capacity;
        private long registeredCount;
        private EventStatus status;
        private Long createdById;
        private LocalDateTime createdAt;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class RegistrationResponse {
        private Long id;
        private Long eventId;
        private String eventTitle;
        private Long studentId;
        private RegistrationStatus status;
        private LocalDateTime registeredAt;
    }
}
