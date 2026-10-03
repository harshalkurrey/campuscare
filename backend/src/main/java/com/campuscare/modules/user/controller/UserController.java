package com.campuscare.modules.user.controller;

import com.campuscare.common.dto.ApiResponse;
import com.campuscare.modules.auth.domain.LoginHistory;
import com.campuscare.modules.auth.dto.*;
import com.campuscare.modules.auth.repository.LoginHistoryRepository;
import com.campuscare.modules.auth.service.AuthService;
import com.campuscare.security.user.CustomUserDetails;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/users")
@Tag(name = "User Management & Profile", description = "Endpoints for user profile, credential updates, sessions, and 2FA")
public class UserController {

    private final AuthService authService;
    private final LoginHistoryRepository loginHistoryRepository;

    public UserController(AuthService authService, LoginHistoryRepository loginHistoryRepository) {
        this.authService = authService;
        this.loginHistoryRepository = loginHistoryRepository;
    }

    @GetMapping("/me")
    @PreAuthorize("isAuthenticated()")
    @Operation(summary = "Get Current User Profile", description = "Returns sanitized profile information for the authenticated session")
    public ResponseEntity<ApiResponse<UserProfileDto>> getCurrentUser(
            @AuthenticationPrincipal CustomUserDetails userDetails) {
        
        UserProfileDto profile = authService.getCurrentUserProfile(userDetails.getId());
        return ResponseEntity.ok(ApiResponse.success(profile));
    }

    @PostMapping("/me/change-password")
    @PreAuthorize("isAuthenticated()")
    @Operation(summary = "Change Password", description = "Updates password and terminates all other active device sessions")
    public ResponseEntity<ApiResponse<String>> changePassword(
            @Valid @RequestBody ChangePasswordRequest request,
            @AuthenticationPrincipal CustomUserDetails userDetails) {
        
        authService.changePassword(userDetails.getId(), request);
        return ResponseEntity.ok(ApiResponse.success("Password changed successfully. All other active sessions have been terminated.", null));
    }

    @PostMapping("/me/2fa/setup")
    @PreAuthorize("isAuthenticated()")
    @Operation(summary = "Initiate 2FA Setup", description = "Generates a TOTP secret key and QR code URI for authenticator enrollment")
    public ResponseEntity<ApiResponse<TwoFactorSetupResponse>> setup2FA(
            @AuthenticationPrincipal CustomUserDetails userDetails) {
        
        TwoFactorSetupResponse response = authService.setup2FA(userDetails.getId());
        return ResponseEntity.ok(ApiResponse.success("2FA setup initiated", response));
    }

    @PostMapping("/me/2fa/enable")
    @PreAuthorize("isAuthenticated()")
    @Operation(summary = "Enable 2FA", description = "Verifies authenticator app code and enables 2FA requirement on account")
    public ResponseEntity<ApiResponse<String>> enable2FA(
            @RequestParam int code,
            @AuthenticationPrincipal CustomUserDetails userDetails) {
        
        authService.enable2FA(userDetails.getId(), code);
        return ResponseEntity.ok(ApiResponse.success("Two-Factor Authentication is now enabled on your account.", null));
    }

    @GetMapping("/me/login-history")
    @PreAuthorize("isAuthenticated()")
    @Operation(summary = "Get Recent Login Activity", description = "Returns the last 10 login events for the authenticated account")
    public ResponseEntity<ApiResponse<List<LoginHistory>>> getLoginHistory(
            @AuthenticationPrincipal CustomUserDetails userDetails) {
        
        List<LoginHistory> history = loginHistoryRepository.findTop10ByUserIdOrderByCreatedAtDesc(userDetails.getId());
        return ResponseEntity.ok(ApiResponse.success(history));
    }

    @GetMapping("/admin-test")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Admin Role Test Endpoint", description = "Demonstrates strict server-side RBAC restriction")
    public ResponseEntity<ApiResponse<String>> adminOnlyEndpoint() {
        return ResponseEntity.ok(ApiResponse.success("Access Granted: You possess authorized ADMIN privileges.", null));
    }
}
