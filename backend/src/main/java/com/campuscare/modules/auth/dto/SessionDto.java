package com.campuscare.modules.auth.dto;

import java.time.Instant;

public class SessionDto {

    private Long id;
    private String deviceName;
    private String ipAddress;
    private Instant createdAt;
    private Instant expiresAt;

    public SessionDto() {}

    public SessionDto(Long id, String deviceName, String ipAddress, Instant createdAt, Instant expiresAt) {
        this.id = id;
        this.deviceName = deviceName;
        this.ipAddress = ipAddress;
        this.createdAt = createdAt;
        this.expiresAt = expiresAt;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getDeviceName() { return deviceName; }
    public void setDeviceName(String deviceName) { this.deviceName = deviceName; }

    public String getIpAddress() { return ipAddress; }
    public void setIpAddress(String ipAddress) { this.ipAddress = ipAddress; }

    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }

    public Instant getExpiresAt() { return expiresAt; }
    public void setExpiresAt(Instant expiresAt) { this.expiresAt = expiresAt; }
}
