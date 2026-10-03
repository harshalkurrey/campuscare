package com.campuscare.modules.auth.controller;

import com.campuscare.common.dto.ApiResponse;
import com.campuscare.modules.auth.dto.*;
import com.campuscare.modules.auth.service.AuthService;
import com.campuscare.security.user.CustomUserDetails;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/auth")
@Tag(name = "Authentication & Access", description = "Endpoints for user onboarding, verification, session tokens, and security")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/register")
    @Operation(summary = "Register New Account", description = "Creates a pending student or faculty account and dispatches an OTP verification code")
    public ResponseEntity<ApiResponse<String>> register(
            @Valid @RequestBody RegisterRequest request,
            HttpServletRequest servletRequest) {
        
        authService.register(request, getClientIp(servletRequest), servletRequest.getHeader("User-Agent"));
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Account registration initiated. Please verify the OTP sent to your email.", null));
    }

    @PostMapping("/verify-email")
    @Operation(summary = "Verify Email OTP", description = "Validates the 6-digit OTP and activates the user account")
    public ResponseEntity<ApiResponse<String>> verifyEmail(
            @Valid @RequestBody VerifyEmailRequest request,
            HttpServletRequest servletRequest) {
        
        authService.verifyEmail(request, getClientIp(servletRequest), servletRequest.getHeader("User-Agent"));
        return ResponseEntity.ok(ApiResponse.success("Email successfully verified. You may now log in.", null));
    }

    @PostMapping("/resend-otp")
    @Operation(summary = "Resend Verification or Reset OTP", description = "Dispatches a new OTP adhering to cooldown policies")
    public ResponseEntity<ApiResponse<String>> resendOtp(
            @Valid @RequestBody ResendOtpRequest request,
            HttpServletRequest servletRequest) {
        
        authService.resendOtp(request, getClientIp(servletRequest));
        return ResponseEntity.ok(ApiResponse.success("If an account exists, a new OTP code has been dispatched.", null));
    }

    @PostMapping("/login")
    @Operation(summary = "User Login", description = "Authenticates credentials and returns access and refresh tokens")
    public ResponseEntity<ApiResponse<LoginResponse>> login(
            @Valid @RequestBody LoginRequest request,
            HttpServletRequest servletRequest) {
        
        LoginResponse response = authService.login(request, getClientIp(servletRequest), servletRequest.getHeader("User-Agent"));
        return ResponseEntity.ok(ApiResponse.success("Authentication successful", response));
    }

    @PostMapping("/refresh")
    @Operation(summary = "Rotate Access & Refresh Tokens", description = "Exchanges an active refresh token for a rotated token pair")
    public ResponseEntity<ApiResponse<TokenResponse>> refreshToken(
            @Valid @RequestBody RefreshTokenRequest request,
            HttpServletRequest servletRequest) {
        
        TokenResponse response = authService.refreshToken(request, getClientIp(servletRequest), servletRequest.getHeader("User-Agent"));
        return ResponseEntity.ok(ApiResponse.success("Token rotation successful", response));
    }

    @PostMapping("/logout")
    @Operation(summary = "User Logout", description = "Revokes current refresh token session")
    public ResponseEntity<ApiResponse<String>> logout(
            @RequestBody(required = false) RefreshTokenRequest request,
            @AuthenticationPrincipal CustomUserDetails userDetails) {
        
        Long userId = userDetails != null ? userDetails.getId() : null;
        String token = request != null ? request.getRefreshToken() : null;
        authService.logout(token, userId);
        return ResponseEntity.ok(ApiResponse.success("Logout successful", null));
    }

    @PostMapping("/logout-all")
    @Operation(summary = "Logout from All Devices", description = "Invalidates all active refresh tokens for the current user")
    public ResponseEntity<ApiResponse<String>> logoutAll(
            @AuthenticationPrincipal CustomUserDetails userDetails) {
        
        if (userDetails != null) {
            authService.logoutAllDevices(userDetails.getId());
        }
        return ResponseEntity.ok(ApiResponse.success("All active sessions revoked successfully", null));
    }

    @PostMapping("/forgot-password")
    @Operation(summary = "Request Password Reset OTP", description = "Dispatches a password reset OTP if email exists")
    public ResponseEntity<ApiResponse<String>> forgotPassword(
            @Valid @RequestBody ForgotPasswordRequest request,
            HttpServletRequest servletRequest) {
        
        authService.forgotPassword(request, getClientIp(servletRequest));
        return ResponseEntity.ok(ApiResponse.success("If an account with this email exists, a password reset code has been sent.", null));
    }

    @PostMapping("/reset-password")
    @Operation(summary = "Reset Password with OTP", description = "Verifies reset OTP and updates user credentials")
    public ResponseEntity<ApiResponse<String>> resetPassword(
            @Valid @RequestBody ResetPasswordRequest request,
            HttpServletRequest servletRequest) {
        
        authService.resetPassword(request, getClientIp(servletRequest));
        return ResponseEntity.ok(ApiResponse.success("Password has been reset successfully. Please log in with your new password.", null));
    }

    private String getClientIp(HttpServletRequest request) {
        String xf = request.getHeader("X-Forwarded-For");
        if (xf != null && !xf.isBlank()) {
            return xf.split(",")[0].trim();
        }
        return request.getRemoteAddr();
    }
}
