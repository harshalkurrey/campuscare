package com.campuscare.modules.health.dto;

import java.util.Map;

public class HealthResponseDto {

    private String status;
    private String version;
    private String timestamp;
    private String environment;
    private Map<String, ServiceStatus> services;

    public HealthResponseDto() {}

    public HealthResponseDto(String status, String version, String timestamp, String environment, Map<String, ServiceStatus> services) {
        this.status = status;
        this.version = version;
        this.timestamp = timestamp;
        this.environment = environment;
        this.services = services;
    }

    public static class ServiceStatus {
        private String status;
        private String details;

        public ServiceStatus() {}

        public ServiceStatus(String status, String details) {
            this.status = status;
            this.details = details;
        }

        public String getStatus() {
            return status;
        }

        public void setStatus(String status) {
            this.status = status;
        }

        public String getDetails() {
            return details;
        }

        public void setDetails(String details) {
            this.details = details;
        }
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public String getVersion() {
        return version;
    }

    public void setVersion(String version) {
        this.version = version;
    }

    public String getTimestamp() {
        return timestamp;
    }

    public void setTimestamp(String timestamp) {
        this.timestamp = timestamp;
    }

    public String getEnvironment() {
        return environment;
    }

    public void setEnvironment(String environment) {
        this.environment = environment;
    }

    public Map<String, ServiceStatus> getServices() {
        return services;
    }

    public void setServices(Map<String, ServiceStatus> services) {
        this.services = services;
    }
}
