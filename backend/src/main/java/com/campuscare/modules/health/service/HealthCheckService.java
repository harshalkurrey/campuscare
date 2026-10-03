package com.campuscare.modules.health.service;

import com.campuscare.modules.health.dto.HealthResponseDto;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.redis.connection.RedisConnection;
import org.springframework.data.redis.connection.RedisConnectionFactory;
import org.springframework.stereotype.Service;

import javax.sql.DataSource;
import java.sql.Connection;
import java.sql.Statement;
import java.time.Instant;
import java.util.HashMap;
import java.util.Map;

@Service
public class HealthCheckService {

    private static final Logger log = LoggerFactory.getLogger(HealthCheckService.class);

    private final DataSource dataSource;
    private final RedisConnectionFactory redisConnectionFactory;

    @Value("${spring.profiles.active:default}")
    private String activeProfile;

    public HealthCheckService(DataSource dataSource, RedisConnectionFactory redisConnectionFactory) {
        this.dataSource = dataSource;
        this.redisConnectionFactory = redisConnectionFactory;
    }

    public HealthResponseDto performHealthCheck() {
        Map<String, HealthResponseDto.ServiceStatus> services = new HashMap<>();

        // 1. Probe MySQL Relational Database
        boolean dbUp = false;
        String dbDetails = "Connected to MySQL 8.x";
        try (Connection conn = dataSource.getConnection();
             Statement stmt = conn.createStatement()) {
            stmt.execute("SELECT 1");
            dbUp = true;
        } catch (Exception e) {
            log.warn("Database health check probe failed: {}", e.getMessage());
            dbDetails = "Database unreachable: " + e.getMessage();
        }
        services.put("database", new HealthResponseDto.ServiceStatus(dbUp ? "UP" : "DOWN", dbDetails));

        // 2. Probe Redis In-Memory Cache
        boolean redisUp = false;
        String redisDetails = "Connected to Redis 7.x";
        try (RedisConnection conn = redisConnectionFactory.getConnection()) {
            String ping = conn.ping();
            if ("PONG".equalsIgnoreCase(ping)) {
                redisUp = true;
            }
        } catch (Exception e) {
            log.warn("Redis health check probe failed (Fallback mode active): {}", e.getMessage());
            redisDetails = "Redis offline. In-memory/DB fallback mode active.";
        }
        services.put("redis", new HealthResponseDto.ServiceStatus(redisUp ? "UP" : "DOWN", redisDetails));

        // 3. Overall Application State
        String overallStatus;
        if (dbUp && redisUp) {
            overallStatus = "UP";
        } else if (dbUp) {
            overallStatus = "DEGRADED"; // DB up, Redis in fallback
        } else {
            overallStatus = "DOWN";
        }

        return new HealthResponseDto(
                overallStatus,
                "1.0.0-PROD-FOUNDATION",
                Instant.now().toString(),
                activeProfile,
                services
        );
    }
}
