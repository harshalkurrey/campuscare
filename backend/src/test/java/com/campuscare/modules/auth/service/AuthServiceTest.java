package com.campuscare.modules.auth.service;

import com.campuscare.common.exception.InvalidRequestException;
import com.campuscare.modules.audit.service.AuditLogService;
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
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.util.ReflectionTestUtils;

import java.time.Instant;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AuthServiceTest {

    @Mock private UserRepository userRepository;
    @Mock private StudentProfileRepository studentProfileRepository;
    @Mock private FacultyProfileRepository facultyProfileRepository;
    @Mock private RefreshTokenRepository refreshTokenRepository;
    @Mock private LoginHistoryRepository loginHistoryRepository;
    @Mock private JwtTokenProvider jwtTokenProvider;
    @Mock private OtpService otpService;
    @Mock private EmailService emailService;
    @Mock private AuditLogService auditLogService;
    @Mock private RateLimiterService rateLimiterService;
    @Mock private TotpService totpService;

    private PasswordEncoder passwordEncoder;
    private AuthService authService;

    @BeforeEach
    void setUp() {
        passwordEncoder = new BCryptPasswordEncoder(10);
        authService = new AuthService(
                userRepository,
                studentProfileRepository,
                facultyProfileRepository,
                refreshTokenRepository,
                loginHistoryRepository,
                passwordEncoder,
                jwtTokenProvider,
                otpService,
                emailService,
                auditLogService,
                rateLimiterService,
                totpService
        );
        ReflectionTestUtils.setField(authService, "refreshExpirationMs", 604800000L);
        lenient().when(rateLimiterService.isAllowed(anyString(), anyInt(), any())).thenReturn(true);
    }

    @Test
    void testRegistration_Success_Student() {
        RegisterRequest req = new RegisterRequest();
        req.setFirstName("Aarav");
        req.setLastName("Sharma");
        req.setEmail("aarav@campus.edu");
        req.setPassword("SecurePass123!");
        req.setRole(Role.STUDENT);
        req.setIdentifier("2024CS101");

        when(userRepository.existsByEmailIgnoreCase("aarav@campus.edu")).thenReturn(false);
        when(studentProfileRepository.existsByRollNumberIgnoreCase("2024CS101")).thenReturn(false);
        when(userRepository.save(any(User.class))).thenAnswer(invocation -> {
            User u = invocation.getArgument(0);
            u.setId(1L);
            u.setUuid("uuid-1234");
            return u;
        });
        when(otpService.generateAndStoreOtp(any(User.class), any())).thenReturn("123456");

        authService.register(req, "127.0.0.1", "JUnit-Test");

        ArgumentCaptor<User> userCaptor = ArgumentCaptor.forClass(User.class);
        verify(userRepository).save(userCaptor.capture());
        User createdUser = userCaptor.getValue();

        assertEquals("aarav@campus.edu", createdUser.getEmail());
        assertEquals(AccountStatus.PENDING_VERIFICATION, createdUser.getAccountStatus());
        assertTrue(passwordEncoder.matches("SecurePass123!", createdUser.getPasswordHash()));
        verify(emailService).sendVerificationOtp(eq("aarav@campus.edu"), eq("123456"), eq(5));
    }

    @Test
    void testRegistration_RejectsDuplicateEmail() {
        RegisterRequest req = new RegisterRequest();
        req.setEmail("existing@campus.edu");
        req.setRole(Role.STUDENT);
        req.setIdentifier("ROLL999");
        req.setPassword("Password123!");

        when(userRepository.existsByEmailIgnoreCase("existing@campus.edu")).thenReturn(true);

        assertThrows(InvalidRequestException.class, () -> 
            authService.register(req, "127.0.0.1", "JUnit-Test")
        );
    }

    @Test
    void testEmailVerification_Success() {
        User user = new User();
        user.setId(10L);
        user.setEmail("student@campus.edu");
        user.setRole(Role.STUDENT);
        user.setAccountStatus(AccountStatus.PENDING_VERIFICATION);

        VerifyEmailRequest req = new VerifyEmailRequest();
        req.setEmail("student@campus.edu");
        req.setOtp("654321");

        when(userRepository.findByEmailIgnoreCase("student@campus.edu")).thenReturn(Optional.of(user));
        when(otpService.verifyOtp(user, com.campuscare.modules.auth.domain.OtpPurpose.EMAIL_VERIFICATION, "654321"))
                .thenReturn(true);

        authService.verifyEmail(req, "127.0.0.1", "JUnit-Test");

        assertEquals(AccountStatus.ACTIVE, user.getAccountStatus());
        verify(userRepository).save(user);
    }

    @Test
    void testLogin_RejectsUnverifiedAccount() {
        User user = new User();
        user.setId(1L);
        user.setEmail("unverified@campus.edu");
        user.setPasswordHash(passwordEncoder.encode("Password123!"));
        user.setAccountStatus(AccountStatus.PENDING_VERIFICATION);

        LoginRequest req = new LoginRequest();
        req.setEmail("unverified@campus.edu");
        req.setPassword("Password123!");

        when(userRepository.findByEmailIgnoreCase("unverified@campus.edu")).thenReturn(Optional.of(user));

        InvalidRequestException ex = assertThrows(InvalidRequestException.class, () ->
            authService.login(req, "127.0.0.1", "Chrome")
        );
        assertTrue(ex.getMessage().contains("email verification"));
    }

    @Test
    void testLogin_SuccessfulActiveStudent() {
        User user = new User();
        user.setId(2L);
        user.setEmail("active@campus.edu");
        user.setPasswordHash(passwordEncoder.encode("ValidPassword123!"));
        user.setRole(Role.STUDENT);
        user.setAccountStatus(AccountStatus.ACTIVE);

        StudentProfile profile = new StudentProfile();
        profile.setFirstName("Rohan");
        profile.setLastName("Verma");
        profile.setRollNumber("2024CS202");

        LoginRequest req = new LoginRequest();
        req.setEmail("active@campus.edu");
        req.setPassword("ValidPassword123!");

        when(userRepository.findByEmailIgnoreCase("active@campus.edu")).thenReturn(Optional.of(user));
        when(studentProfileRepository.findByUserId(2L)).thenReturn(Optional.of(profile));
        when(jwtTokenProvider.generateAccessToken(user)).thenReturn("mock.jwt.token");

        LoginResponse resp = authService.login(req, "127.0.0.1", "Chrome");

        assertFalse(resp.isRequires2FA());
        assertEquals("mock.jwt.token", resp.getAccessToken());
        assertNotNull(resp.getRefreshToken());
        assertEquals("Rohan", resp.getUser().getFirstName());
        assertEquals("2024CS202", resp.getUser().getIdentifier());
        verify(refreshTokenRepository).save(any(RefreshToken.class));
    }

    @Test
    void testLogin_FailedAttemptsTriggerLockout() {
        User user = new User();
        user.setId(3L);
        user.setEmail("target@campus.edu");
        user.setPasswordHash(passwordEncoder.encode("RealPassword"));
        user.setAccountStatus(AccountStatus.ACTIVE);
        user.setFailedLoginCount(4); // 4 prior failures

        LoginRequest req = new LoginRequest();
        req.setEmail("target@campus.edu");
        req.setPassword("WrongPassword!");

        when(userRepository.findByEmailIgnoreCase("target@campus.edu")).thenReturn(Optional.of(user));

        assertThrows(InvalidRequestException.class, () ->
            authService.login(req, "127.0.0.1", "Chrome")
        );

        assertEquals(5, user.getFailedLoginCount());
        assertNotNull(user.getLockoutUntil());
        verify(userRepository).save(user);
    }
}
