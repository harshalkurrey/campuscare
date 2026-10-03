package com.campuscare.modules.timetable.controller;

import com.campuscare.common.dto.ApiResponse;
import com.campuscare.modules.timetable.dto.TimetableDto;
import com.campuscare.modules.timetable.service.TimetableService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/timetable")
@RequiredArgsConstructor
@Tag(name = "Timetable Management", description = "Endpoints for academic scheduling and class timetables")
public class TimetableController {

    private final TimetableService timetableService;

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Create Timetable Entry (Admin only)", description = "Schedules a class slot with automatic conflict prevention")
    public ResponseEntity<ApiResponse<TimetableDto.Response>> createTimetableEntry(
            @Valid @RequestBody TimetableDto.Request request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Timetable slot scheduled successfully",
                        timetableService.createTimetableEntry(request)));
    }

    @GetMapping("/class")
    @Operation(summary = "Get Class Timetable", description = "Retrieves weekly schedule for a department, semester, and section")
    public ResponseEntity<ApiResponse<List<TimetableDto.Response>>> getClassTimetable(
            @RequestParam Long departmentId,
            @RequestParam int semester,
            @RequestParam String section
    ) {
        return ResponseEntity.ok(ApiResponse.success(
                timetableService.getClassTimetable(departmentId, semester, section)));
    }

    @GetMapping("/faculty/{facultyId}")
    @PreAuthorize("hasAnyRole('FACULTY', 'ADMIN')")
    @Operation(summary = "Get Faculty Timetable", description = "Retrieves assigned teaching schedule for faculty member")
    public ResponseEntity<ApiResponse<List<TimetableDto.Response>>> getFacultyTimetable(
            @PathVariable Long facultyId
    ) {
        return ResponseEntity.ok(ApiResponse.success(timetableService.getFacultyTimetable(facultyId)));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Delete Timetable Entry (Admin only)")
    public ResponseEntity<ApiResponse<Void>> deleteTimetableEntry(@PathVariable Long id) {
        timetableService.deleteTimetableEntry(id);
        return ResponseEntity.ok(ApiResponse.success("Timetable slot removed", null));
    }
}
