package com.campuscare.modules.health.controller;

import com.campuscare.common.dto.ApiResponse;
import com.campuscare.modules.health.dto.HealthResponseDto;
import com.campuscare.modules.health.service.HealthCheckService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/health")
@Tag(name = "Health Check", description = "Probes the vitality and operational connectivity of the system")
public class HealthCheckController {

    private final HealthCheckService healthCheckService;

    public HealthCheckController(HealthCheckService healthCheckService) {
        this.healthCheckService = healthCheckService;
    }

    @GetMapping
    @Operation(summary = "Check System Health", description = "Verifies Spring Boot runtime, MySQL database connection, and Redis cache")
    public ResponseEntity<ApiResponse<HealthResponseDto>> checkHealth() {
        HealthResponseDto health = healthCheckService.performHealthCheck();
        return ResponseEntity.ok(ApiResponse.success("System health check completed", health));
    }
}
