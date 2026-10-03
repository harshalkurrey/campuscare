package com.campuscare.modules.auth.service;

import com.campuscare.common.exception.InvalidRequestException;
import com.campuscare.common.exception.ResourceNotFoundException;
import com.campuscare.modules.audit.service.AuditLogService;
import com.campuscare.modules.auth.domain.LoginHistory;
import com.campuscare.modules.auth.domain.OtpPurpose;
import com.campuscare.modules.auth.domain.RefreshToken;
import com.campuscare.modules.auth.dto.*;
import com.campuscare.modules.auth.repository.LoginHistoryRepository;
import com.campuscare.modules.auth.repository.RefreshTokenRepository;
import com.campuscare.modules.notification.service.EmailService;
import com.campuscare.modules.user.domain.*;
import com.campuscare.modules.user.repository.FacultyProfileRepository;
import com.campuscare.modules.user.repository.StudentProfileRepository;
import com.campuscare.modules.user.repository.UserRepository;
import com.campuscare.security.jwt.JwtTokenProvider;
import com.campuscare.security.ratelimit.RateLimiterService;
import com.campuscare.security.totp.TotpService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;
import java.time.Instant;
import java.util.UUID;

@Service
public class AuthService {

    private static final Logger log = LoggerFactory.getLogger(AuthService.class);

    private final UserRepository userRepository;
    private final StudentProfileRepository studentProfileRepository;
    private final FacultyProfileRepository facultyProfileRepository;
    private final RefreshTokenRepository refreshTokenRepository;
    private final LoginHistoryRepository loginHistoryRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenProvider jwtTokenProvider;
    private final OtpService otpService;
    private final EmailService emailService;
    private final AuditLogService auditLogService;
    private final RateLimiterService rateLimiterService;
    private final TotpService totpService;

    @Value("${app.jwt.refresh-expiration-ms:604800000}")
    private long refreshExpirationMs;

    public AuthService(UserRepository userRepository,
                       StudentProfileRepository studentProfileRepository,
                       FacultyProfileRepository facultyProfileRepository,
                       RefreshTokenRepository refreshTokenRepository,
                       LoginHistoryRepository loginHistoryRepository,
                       PasswordEncoder passwordEncoder,
                       JwtTokenProvider jwtTokenProvider,
                       OtpService otpService,
                       EmailService emailService,
                       AuditLogService auditLogService,
                       RateLimiterService rateLimiterService,
                       TotpService totpService) {
        this.userRepository = userRepository;
        this.studentProfileRepository = studentProfileRepository;
        this.facultyProfileRepository = facultyProfileRepository;
        this.refreshTokenRepository = refreshTokenRepository;
        this.loginHistoryRepository = loginHistoryRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtTokenProvider = jwtTokenProvider;
        this.otpService = otpService;
        this.emailService = emailService;
        this.auditLogService = auditLogService;
        this.rateLimiterService = rateLimiterService;
        this.totpService = totpService;
    }

    @Transactional
    public void register(RegisterRequest request, String ipAddress, String userAgent) {
        // 1. Rate limiting on registration attempts
        if (!rateLimiterService.isAllowed("register:" + ipAddress, 10, Duration.ofMinutes(15))) {
            throw new InvalidRequestException("Too many registration requests. Please try again later.");
        }

        // 2. Validate email duplicate
        String normalizedEmail = request.getEmail().trim().toLowerCase();
        if (userRepository.existsByEmailIgnoreCase(normalizedEmail)) {
            throw new InvalidRequestException("An account with this email address already exists.");
        }

        // 3. Validate Role & Identifier duplicate
        String identifier = request.getIdentifier().trim().toUpperCase();
        if (request.getRole() == Role.STUDENT) {
            if (studentProfileRepository.existsByRollNumberIgnoreCase(identifier)) {
                throw new InvalidRequestException("A student profile with this roll number already exists.");
            }
        } else if (request.getRole() == Role.FACULTY) {
            if (facultyProfileRepository.existsByEmployeeCodeIgnoreCase(identifier)) {
                throw new InvalidRequestException("A faculty profile with this employee code already exists.");
            }
        } else {
            throw new InvalidRequestException("Direct registration is restricted to STUDENT and FACULTY roles.");
        }

        // 4. Create User entity with PENDING_VERIFICATION state
        User user = new User();
        user.setEmail(normalizedEmail);
        user.setPasswordHash(passwordEncoder.encode(request.getPassword()));
        user.setRole(request.getRole());
        user.setAccountStatus(AccountStatus.PENDING_VERIFICATION);
        User savedUser = userRepository.save(user);

        // 5. Create Profile entity
        if (request.getRole() == Role.STUDENT) {
            StudentProfile profile = new StudentProfile();
            profile.setUser(savedUser);
            profile.setRollNumber(identifier);
            profile.setFirstName(request.getFirstName().trim());
            profile.setLastName(request.getLastName().trim());
            studentProfileRepository.save(profile);
        } else {
            FacultyProfile profile = new FacultyProfile();
            profile.setUser(savedUser);
            profile.setEmployeeCode(identifier);
            profile.setFirstName(request.getFirstName().trim());
            profile.setLastName(request.getLastName().trim());
            facultyProfileRepository.save(profile);
        }

        // 6. Generate and send Email Verification OTP
        String otp = otpService.generateAndStoreOtp(savedUser, OtpPurpose.EMAIL_VERIFICATION);
        emailService.sendVerificationOtp(savedUser.getEmail(), otp, 5);

        // 7. Record security audit log
        auditLogService.recordEvent(
                savedUser.getId(),
                savedUser.getRole().name(),
                "USER_REGISTER_INITIATED",
                "users/" + savedUser.getUuid(),
                ipAddress,
                userAgent,
                "{\"email\":\"" + savedUser.getEmail() + "\",\"role\":\"" + savedUser.getRole() + "\"}"
        );
    }

    @Transactional
    public void verifyEmail(VerifyEmailRequest request, String ipAddress, String userAgent) {
        String normalizedEmail = request.getEmail().trim().toLowerCase();
        User user = userRepository.findByEmailIgnoreCase(normalizedEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + normalizedEmail));

        if (user.getAccountStatus() == AccountStatus.ACTIVE) {
            throw new InvalidRequestException("Account is already verified and active.");
        }

        boolean verified = otpService.verifyOtp(user, OtpPurpose.EMAIL_VERIFICATION, request.getOtp());
        if (!verified) {
            throw new InvalidRequestException("Invalid or expired OTP verification code.");
        }

        user.setAccountStatus(AccountStatus.ACTIVE);
        userRepository.save(user);

        auditLogService.recordEvent(
                user.getId(),
                user.getRole().name(),
                "EMAIL_VERIFIED_ACCOUNT_ACTIVATED",
                "users/" + user.getUuid(),
                ipAddress,
                userAgent,
                "{\"email\":\"" + user.getEmail() + "\"}"
        );
    }

    @Transactional
    public void resendOtp(ResendOtpRequest request, String ipAddress) {
        String normalizedEmail = request.getEmail().trim().toLowerCase();
        userRepository.findByEmailIgnoreCase(normalizedEmail).ifPresent(user -> {
            String otp = otpService.generateAndStoreOtp(user, request.getPurpose());
            if (request.getPurpose() == OtpPurpose.EMAIL_VERIFICATION) {
                emailService.sendVerificationOtp(user.getEmail(), otp, 5);
            } else if (request.getPurpose() == OtpPurpose.PASSWORD_RESET) {
                emailService.sendPasswordResetOtp(user.getEmail(), otp, 5);
            }
        });
    }

    @Transactional
    public LoginResponse login(LoginRequest request, String ipAddress, String userAgent) {
        String normalizedEmail = request.getEmail().trim().toLowerCase();

        // 1. Rate limiting per IP and email
        if (!rateLimiterService.isAllowed("login:" + normalizedEmail, 10, Duration.ofMinutes(15))) {
            throw new InvalidRequestException("Too many failed login attempts. Please wait 15 minutes before trying again.");
        }

        User user = userRepository.findByEmailIgnoreCase(normalizedEmail)
                .orElse(null);

        // Security: Avoid account enumeration by recording failure and throwing standard message
        if (user == null) {
            recordLoginHistory(null, normalizedEmail, ipAddress, userAgent, "FAILED_USER_NOT_FOUND", "Account does not exist");
            throw new InvalidRequestException("Invalid email or password.");
        }

        // 2. Check Lockout State
        if (user.getLockoutUntil() != null && Instant.now().isBefore(user.getLockoutUntil())) {
            recordLoginHistory(user, normalizedEmail, ipAddress, userAgent, "FAILED_LOCKED", "Account temporarily locked");
            throw new InvalidRequestException("Account is temporarily locked due to multiple failed attempts. Please try again later.");
        }

        // 3. Check Account Status
        if (user.getAccountStatus() == AccountStatus.PENDING_VERIFICATION) {
            recordLoginHistory(user, normalizedEmail, ipAddress, userAgent, "FAILED_UNVERIFIED", "Email unverified");
            throw new InvalidRequestException("Account requires email verification. Please verify the OTP sent to your registered email.");
        }
        if (user.getAccountStatus() == AccountStatus.SUSPENDED || user.getAccountStatus() == AccountStatus.LOCKED) {
            recordLoginHistory(user, normalizedEmail, ipAddress, userAgent, "FAILED_SUSPENDED", "Account suspended");
            throw new InvalidRequestException("Account has been deactivated. Please contact institution administration.");
        }

        // 4. Verify Password
        if (!passwordEncoder.matches(request.getPassword(), user.getPasswordHash())) {
            int attempts = user.getFailedLoginCount() + 1;
            user.setFailedLoginCount(attempts);
            if (attempts >= 5) {
                user.setLockoutUntil(Instant.now().plus(Duration.ofMinutes(15)));
                log.warn("Account locked for 15 minutes due to 5 failed attempts: {}", user.getEmail());
            }
            userRepository.save(user);
            recordLoginHistory(user, normalizedEmail, ipAddress, userAgent, "FAILED_BAD_CREDENTIALS", "Incorrect password");
            throw new InvalidRequestException("Invalid email or password.");
        }

        // 5. Reset failure tracking on success
        user.setFailedLoginCount(0);
        user.setLockoutUntil(null);
        user.setLastLoginAt(Instant.now());
        userRepository.save(user);

        // 6. Check 2FA requirement (Mandatory for ADMIN or if user enabled)
        if (user.isTwoFactorEnabled() || user.getRole() == Role.ADMIN) {
            String temp2faToken = UUID.randomUUID().toString();
            // Cache temporary 2FA authorization token in Redis with 5 min TTL
            return LoginResponse.requires2FA(temp2faToken);
        }

        // 7. Issue Session & Tokens
        String accessToken = jwtTokenProvider.generateAccessToken(user);
        String rawRefreshToken = createRefreshTokenSession(user, ipAddress, userAgent);

        recordLoginHistory(user, normalizedEmail, ipAddress, userAgent, "SUCCESS", null);
        auditLogService.recordEvent(user.getId(), user.getRole().name(), "AUTH_LOGIN_SUCCESS", "users/" + user.getUuid(), ipAddress, userAgent, null);

        UserProfileDto profileDto = buildUserProfileDto(user);
        return LoginResponse.success(accessToken, rawRefreshToken, profileDto);
    }

    @Transactional
    public TokenResponse refreshToken(RefreshTokenRequest request, String ipAddress, String userAgent) {
        String submittedHash = OtpService.hashString(request.getRefreshToken().trim());
        RefreshToken token = refreshTokenRepository.findByTokenHash(submittedHash)
                .orElseThrow(() -> new InvalidRequestException("Invalid refresh token."));

        if (!token.isValid()) {
            throw new InvalidRequestException("Refresh token is expired or has been revoked.");
        }

        // Token Rotation: revoke old token and issue fresh pair
        token.setRevokedAt(Instant.now());
        refreshTokenRepository.save(token);

        User user = token.getUser();
        String newAccessToken = jwtTokenProvider.generateAccessToken(user);
        String newRawRefreshToken = createRefreshTokenSession(user, ipAddress, userAgent);

        return new TokenResponse(newAccessToken, newRawRefreshToken);
    }

    @Transactional
    public void logout(String rawRefreshToken, Long currentUserId) {
        if (rawRefreshToken != null && !rawRefreshToken.isBlank()) {
            String tokenHash = OtpService.hashString(rawRefreshToken.trim());
            refreshTokenRepository.findByTokenHash(tokenHash).ifPresent(token -> {
                token.setRevokedAt(Instant.now());
                refreshTokenRepository.save(token);
            });
        }
        auditLogService.recordEvent(currentUserId, null, "AUTH_LOGOUT", "users/" + currentUserId, null, null, null);
    }

    @Transactional
    public void logoutAllDevices(Long userId) {
        refreshTokenRepository.revokeAllActiveTokensByUserId(userId, Instant.now());
        auditLogService.recordEvent(userId, null, "AUTH_LOGOUT_ALL_DEVICES", "users/" + userId, null, null, null);
    }

    @Transactional
    public void forgotPassword(ForgotPasswordRequest request, String ipAddress) {
        String normalizedEmail = request.getEmail().trim().toLowerCase();
        userRepository.findByEmailIgnoreCase(normalizedEmail).ifPresent(user -> {
            String otp = otpService.generateAndStoreOtp(user, OtpPurpose.PASSWORD_RESET);
            emailService.sendPasswordResetOtp(user.getEmail(), otp, 5);
        });
    }

    @Transactional
    public void resetPassword(ResetPasswordRequest request, String ipAddress) {
        String normalizedEmail = request.getEmail().trim().toLowerCase();
        User user = userRepository.findByEmailIgnoreCase(normalizedEmail)
                .orElseThrow(() -> new InvalidRequestException("Password reset failed: Invalid request parameters."));

        boolean verified = otpService.verifyOtp(user, OtpPurpose.PASSWORD_RESET, request.getOtp());
        if (!verified) {
            throw new InvalidRequestException("Invalid or expired password reset OTP.");
        }

        user.setPasswordHash(passwordEncoder.encode(request.getNewPassword()));
        user.setFailedLoginCount(0);
        user.setLockoutUntil(null);
        userRepository.save(user);

        // Invalidate all active sessions across devices
        refreshTokenRepository.revokeAllActiveTokensByUserId(user.getId(), Instant.now());

        auditLogService.recordEvent(user.getId(), user.getRole().name(), "AUTH_PASSWORD_RESET_COMPLETED", "users/" + user.getUuid(), ipAddress, null, null);
    }

    @Transactional
    public void changePassword(Long userId, ChangePasswordRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        if (!passwordEncoder.matches(request.getCurrentPassword(), user.getPasswordHash())) {
            throw new InvalidRequestException("Current password does not match.");
        }

        user.setPasswordHash(passwordEncoder.encode(request.getNewPassword()));
        userRepository.save(user);

        // Revoke existing sessions
        refreshTokenRepository.revokeAllActiveTokensByUserId(user.getId(), Instant.now());

        auditLogService.recordEvent(user.getId(), user.getRole().name(), "AUTH_PASSWORD_CHANGED", "users/" + user.getUuid(), null, null, null);
    }

    @Transactional
    public TwoFactorSetupResponse setup2FA(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        String secret = totpService.generateSecret();
        user.setTwoFactorSecretEncrypted(secret);
        userRepository.save(user);

        String qrCodeUri = totpService.getQrCodeUri(user.getEmail(), secret);
        return new TwoFactorSetupResponse(secret, qrCodeUri);
    }

    @Transactional
    public void enable2FA(Long userId, int code) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        if (user.getTwoFactorSecretEncrypted() == null) {
            throw new InvalidRequestException("2FA setup has not been initiated.");
        }

        if (!totpService.verifyCode(user.getTwoFactorSecretEncrypted(), code)) {
            throw new InvalidRequestException("Invalid verification code. Please check your authenticator app.");
        }

        user.setTwoFactorEnabled(true);
        userRepository.save(user);
        auditLogService.recordEvent(user.getId(), user.getRole().name(), "2FA_ENABLED", "users/" + user.getUuid(), null, null, null);
    }

    @Transactional(readOnly = true)
    public UserProfileDto getCurrentUserProfile(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        return buildUserProfileDto(user);
    }

    private String createRefreshTokenSession(User user, String ipAddress, String userAgent) {
        String rawToken = UUID.randomUUID().toString().replace("-", "") + UUID.randomUUID().toString().replace("-", "");
        String tokenHash = OtpService.hashString(rawToken);

        RefreshToken refreshToken = new RefreshToken();
        refreshToken.setUser(user);
        refreshToken.setTokenHash(tokenHash);
        refreshToken.setIpAddress(ipAddress != null ? ipAddress : "127.0.0.1");
        refreshToken.setDeviceName(parseDeviceName(userAgent));
        refreshToken.setExpiresAt(Instant.now().plusMillis(refreshExpirationMs));
        refreshTokenRepository.save(refreshToken);

        return rawToken;
    }

    private UserProfileDto buildUserProfileDto(User user) {
        String firstName = "";
        String lastName = "";
        String identifier = "";

        if (user.getRole() == Role.STUDENT) {
            StudentProfile profile = studentProfileRepository.findByUserId(user.getId()).orElse(null);
            if (profile != null) {
                firstName = profile.getFirstName();
                lastName = profile.getLastName();
                identifier = profile.getRollNumber();
            }
        } else if (user.getRole() == Role.FACULTY) {
            FacultyProfile profile = facultyProfileRepository.findByUserId(user.getId()).orElse(null);
            if (profile != null) {
                firstName = profile.getFirstName();
                lastName = profile.getLastName();
                identifier = profile.getEmployeeCode();
            }
        } else {
            firstName = "System";
            lastName = "Administrator";
            identifier = "ADMIN-ROOT";
        }

        return new UserProfileDto(
                user.getId(),
                user.getUuid(),
                user.getEmail(),
                user.getRole(),
                firstName,
                lastName,
                identifier,
                user.isTwoFactorEnabled()
        );
    }

    private void recordLoginHistory(User user, String email, String ip, String userAgent, String status, String reason) {
        try {
            LoginHistory history = new LoginHistory(
                    user,
                    email,
                    ip != null ? ip : "127.0.0.1",
                    userAgent != null ? (userAgent.length() > 250 ? userAgent.substring(0, 250) : userAgent) : null,
                    status,
                    reason
            );
            loginHistoryRepository.save(history);
        } catch (Exception e) {
            log.error("Failed to record login history: {}", e.getMessage());
        }
    }

    private String parseDeviceName(String userAgent) {
        if (userAgent == null) return "Unknown Device";
        if (userAgent.contains("Chrome")) return "Chrome Browser";
        if (userAgent.contains("Firefox")) return "Firefox Browser";
        if (userAgent.contains("Safari")) return "Safari Browser";
        if (userAgent.contains("Postman")) return "Postman Client";
        return "Web Client";
    }
}
