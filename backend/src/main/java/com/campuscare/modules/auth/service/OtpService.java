package com.campuscare.modules.auth.service;

import com.campuscare.common.exception.InvalidRequestException;
import com.campuscare.modules.auth.domain.OtpPurpose;
import com.campuscare.modules.auth.domain.OtpToken;
import com.campuscare.modules.auth.repository.OtpTokenRepository;
import com.campuscare.modules.user.domain.User;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.Duration;
import java.time.Instant;
import java.util.HexFormat;

@Service
public class OtpService {

    private static final Logger log = LoggerFactory.getLogger(OtpService.class);
    private static final int OTP_EXPIRATION_MINUTES = 5;
    private static final int RESEND_COOLDOWN_SECONDS = 60;
    private static final int MAX_ATTEMPTS = 5;

    private final OtpTokenRepository otpTokenRepository;
    private final RedisTemplate<String, Object> redisTemplate;
    private final SecureRandom secureRandom = new SecureRandom();

    public OtpService(OtpTokenRepository otpTokenRepository, RedisTemplate<String, Object> redisTemplate) {
        this.otpTokenRepository = otpTokenRepository;
        this.redisTemplate = redisTemplate;
    }

    @Transactional
    public String generateAndStoreOtp(User user, OtpPurpose purpose) {
        // Enforce resend cooldown
        String cooldownKey = "otp_cooldown:" + purpose.name() + ":" + user.getId();
        try {
            Boolean hasCooldown = redisTemplate.hasKey(cooldownKey);
            if (Boolean.TRUE.equals(hasCooldown)) {
                throw new InvalidRequestException("Please wait at least 60 seconds before requesting a new OTP.");
            }
        } catch (Exception e) {
            log.debug("Redis cooldown check bypassed: {}", e.getMessage());
        }

        // Generate 6-digit numeric OTP
        int rawCode = 100000 + secureRandom.nextInt(900000);
        String otpString = String.valueOf(rawCode);
        String otpHash = hashString(otpString);

        Instant expiresAt = Instant.now().plus(Duration.ofMinutes(OTP_EXPIRATION_MINUTES));

        // Save persistent fallback in MySQL
        OtpToken token = new OtpToken();
        token.setUser(user);
        token.setOtpHash(otpHash);
        token.setPurpose(purpose);
        token.setExpiresAt(expiresAt);
        token.setMaxAttempts(MAX_ATTEMPTS);
        otpTokenRepository.save(token);

        // Save fast-access record in Redis with TTL
        String redisKey = "otp:" + purpose.name() + ":" + user.getId();
        try {
            redisTemplate.opsForValue().set(redisKey, otpHash, Duration.ofMinutes(OTP_EXPIRATION_MINUTES));
            redisTemplate.opsForValue().set(cooldownKey, "active", Duration.ofSeconds(RESEND_COOLDOWN_SECONDS));
        } catch (Exception e) {
            log.debug("Redis cache write skipped, persisted in database: {}", e.getMessage());
        }

        return otpString;
    }

    @Transactional
    public boolean verifyOtp(User user, OtpPurpose purpose, String submittedOtp) {
        if (submittedOtp == null || submittedOtp.isBlank()) {
            return false;
        }

        String submittedHash = hashString(submittedOtp.trim());
        String redisKey = "otp:" + purpose.name() + ":" + user.getId();

        // Check Redis first
        try {
            Object cachedHash = redisTemplate.opsForValue().get(redisKey);
            if (cachedHash != null) {
                if (cachedHash.toString().equals(submittedHash)) {
                    redisTemplate.delete(redisKey);
                    markDbOtpConsumed(user.getId(), purpose);
                    return true;
                }
            }
        } catch (Exception e) {
            log.debug("Redis verification read skipped: {}", e.getMessage());
        }

        // Check database fallback
        return otpTokenRepository.findFirstByUserIdAndPurposeAndConsumedAtIsNullAndExpiresAtAfterOrderByCreatedAtDesc(
                user.getId(), purpose, Instant.now())
                .map(token -> {
                    if (token.getAttemptCount() >= token.getMaxAttempts()) {
                        throw new InvalidRequestException("Maximum OTP verification attempts exceeded. Please request a new OTP.");
                    }

                    token.setAttemptCount(token.getAttemptCount() + 1);

                    if (token.getOtpHash().equals(submittedHash)) {
                        token.setConsumedAt(Instant.now());
                        otpTokenRepository.save(token);
                        return true;
                    }

                    otpTokenRepository.save(token);
                    return false;
                })
                .orElse(false);
    }

    private void markDbOtpConsumed(Long userId, OtpPurpose purpose) {
        otpTokenRepository.findFirstByUserIdAndPurposeAndConsumedAtIsNullAndExpiresAtAfterOrderByCreatedAtDesc(
                userId, purpose, Instant.now())
                .ifPresent(token -> {
                    token.setConsumedAt(Instant.now());
                    otpTokenRepository.save(token);
                });
    }

    public static String hashString(String input) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            byte[] hash = digest.digest(input.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(hash);
        } catch (NoSuchAlgorithmException e) {
            throw new RuntimeException("SHA-256 algorithm missing", e);
        }
    }
}
