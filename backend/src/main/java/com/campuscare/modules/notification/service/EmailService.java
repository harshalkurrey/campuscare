package com.campuscare.modules.notification.service;

public interface EmailService {
    void sendVerificationOtp(String toEmail, String otpCode, int expirationMinutes);
    void sendPasswordResetOtp(String toEmail, String otpCode, int expirationMinutes);
    void sendSecurityAlert(String toEmail, String subject, String message);
}
