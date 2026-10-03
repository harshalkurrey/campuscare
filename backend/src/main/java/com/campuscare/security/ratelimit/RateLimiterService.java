package com.campuscare.security.ratelimit;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.stereotype.Service;

import java.time.Duration;
import java.time.Instant;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class RateLimiterService {

    private static final Logger log = LoggerFactory.getLogger(RateLimiterService.class);

    private final RedisTemplate<String, Object> redisTemplate;
    private final Map<String, MemoryRateRecord> fallbackMemoryStore = new ConcurrentHashMap<>();

    public RateLimiterService(RedisTemplate<String, Object> redisTemplate) {
        this.redisTemplate = redisTemplate;
    }

    private static class MemoryRateRecord {
        int count;
        Instant resetTime;

        MemoryRateRecord(int count, Instant resetTime) {
            this.count = count;
            this.resetTime = resetTime;
        }
    }

    public boolean isAllowed(String key, int maxRequests, Duration duration) {
        String fullKey = "ratelimit:" + key;

        // Try Redis first
        try {
            Long count = redisTemplate.opsForValue().increment(fullKey);
            if (count != null && count == 1) {
                redisTemplate.expire(fullKey, duration);
            }
            return count != null && count <= maxRequests;
        } catch (Exception e) {
            log.debug("Redis rate limiting unavailable, using in-memory fallback for key: {}", key);
            return isAllowedInMemory(key, maxRequests, duration);
        }
    }

    private synchronized boolean isAllowedInMemory(String key, int maxRequests, Duration duration) {
        Instant now = Instant.now();
        MemoryRateRecord record = fallbackMemoryStore.get(key);

        if (record == null || now.isAfter(record.resetTime)) {
            fallbackMemoryStore.put(key, new MemoryRateRecord(1, now.plus(duration)));
            return true;
        }

        if (record.count >= maxRequests) {
            return false;
        }

        record.count++;
        return true;
    }
}
