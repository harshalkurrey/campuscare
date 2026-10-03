package com.campuscare.modules.notification.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Primary;
import org.springframework.stereotype.Service;

@Service
@Primary
public class DevConsoleEmailServiceImpl implements EmailService {

    private static final Logger log = LoggerFactory.getLogger(DevConsoleEmailServiceImpl.class);

    @Value("${app.mail.provider:mock}")
    private String mailProvider;

    @Value("${spring.profiles.active:dev}")
    private String activeProfile;

    @Override
    public void sendVerificationOtp(String toEmail, String otpCode, int expirationMinutes) {
        if ("dev".equalsIgnoreCase(activeProfile) || "test".equalsIgnoreCase(activeProfile) || "mock".equalsIgnoreCase(mailProvider)) {
            // For local development convenience:
            log.info("[DEV-EMAIL-DISPATCH] Target: {} | Purpose: EMAIL_VERIFICATION | Code: {} | TTL: {} mins",
                    toEmail, otpCode, expirationMinutes);
        } else {
            log.info("Dispatching verification email via provider '{}' to: {}", mailProvider, toEmail);
            // Provider implementations (Brevo/Resend/SMTP) integrate here
        }
    }

    @Override
    public void sendPasswordResetOtp(String toEmail, String otpCode, int expirationMinutes) {
        if ("dev".equalsIgnoreCase(activeProfile) || "test".equalsIgnoreCase(activeProfile) || "mock".equalsIgnoreCase(mailProvider)) {
            log.info("[DEV-EMAIL-DISPATCH] Target: {} | Purpose: PASSWORD_RESET | Code: {} | TTL: {} mins",
                    toEmail, otpCode, expirationMinutes);
        } else {
            log.info("Dispatching password reset email via provider '{}' to: {}", mailProvider, toEmail);
        }
    }

    @Override
    public void sendSecurityAlert(String toEmail, String subject, String message) {
        log.info("[SECURITY-NOTIFICATION] To: {} | Subject: {} | Message: {}", toEmail, subject, message);
    }
}
