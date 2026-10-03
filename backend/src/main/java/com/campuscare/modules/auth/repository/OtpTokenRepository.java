package com.campuscare.modules.auth.repository;

import com.campuscare.modules.auth.domain.OtpPurpose;
import com.campuscare.modules.auth.domain.OtpToken;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.Instant;
import java.util.Optional;

@Repository
public interface OtpTokenRepository extends JpaRepository<OtpToken, Long> {
    Optional<OtpToken> findFirstByUserIdAndPurposeAndConsumedAtIsNullAndExpiresAtAfterOrderByCreatedAtDesc(
            Long userId, OtpPurpose purpose, Instant now);
}
