package com.campuscare.modules.event.controller;

import com.campuscare.common.dto.ApiResponse;
import com.campuscare.common.dto.PageResponse;
import com.campuscare.modules.event.domain.EventCategory;
import com.campuscare.modules.event.domain.EventStatus;
import com.campuscare.modules.event.dto.EventDto;
import com.campuscare.modules.event.service.EventService;
import com.campuscare.security.user.CustomUserDetails;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/events")
@RequiredArgsConstructor
@Tag(name = "Event Management", description = "Endpoints for campus events and student participation")
public class EventController {

    private final EventService eventService;

    @GetMapping
    @Operation(summary = "List Campus Events", description = "Retrieves upcoming and ongoing campus events with filtering and pagination")
    public ResponseEntity<ApiResponse<PageResponse<EventDto.Response>>> getEvents(
            @RequestParam(required = false) EventCategory category,
            @RequestParam(required = false) EventStatus status,
            @RequestParam(required = false) String search,
            @PageableDefault(size = 15, sort = "startTime", direction = Sort.Direction.ASC) Pageable pageable
    ) {
        return ResponseEntity.ok(ApiResponse.success(eventService.getEvents(category, status, search, pageable)));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get Event by ID")
    public ResponseEntity<ApiResponse<EventDto.Response>> getEventById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(eventService.getEventById(id)));
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Create Event (Admin only)")
    public ResponseEntity<ApiResponse<EventDto.Response>> createEvent(
            @Valid @RequestBody EventDto.Request request,
            @AuthenticationPrincipal CustomUserDetails userDetails
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Event created successfully", eventService.createEvent(userDetails.getId(), request)));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Update Event (Admin only)")
    public ResponseEntity<ApiResponse<EventDto.Response>> updateEvent(
            @PathVariable Long id,
            @Valid @RequestBody EventDto.Request request
    ) {
        return ResponseEntity.ok(ApiResponse.success("Event updated successfully", eventService.updateEvent(id, request)));
    }

    @PostMapping("/{id}/register")
    @PreAuthorize("hasRole('STUDENT')")
    @Operation(summary = "Register for Event (Students only)")
    public ResponseEntity<ApiResponse<EventDto.RegistrationResponse>> registerForEvent(
            @PathVariable Long id,
            @AuthenticationPrincipal CustomUserDetails userDetails
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Successfully registered for event",
                        eventService.registerForEvent(userDetails.getId(), id)));
    }

    @DeleteMapping("/{id}/register")
    @PreAuthorize("hasRole('STUDENT')")
    @Operation(summary = "Cancel Event Registration")
    public ResponseEntity<ApiResponse<Void>> cancelRegistration(
            @PathVariable Long id,
            @AuthenticationPrincipal CustomUserDetails userDetails
    ) {
        eventService.cancelRegistration(userDetails.getId(), id);
        return ResponseEntity.ok(ApiResponse.success("Event registration cancelled", null));
    }

    @GetMapping("/my-registrations")
    @PreAuthorize("hasRole('STUDENT')")
    @Operation(summary = "Get Student's Registered Events")
    public ResponseEntity<ApiResponse<PageResponse<EventDto.RegistrationResponse>>> getMyRegistrations(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @PageableDefault(size = 15, sort = "registeredAt", direction = Sort.Direction.DESC) Pageable pageable
    ) {
        return ResponseEntity.ok(ApiResponse.success(eventService.getStudentRegistrations(userDetails.getId(), pageable)));
    }
}
