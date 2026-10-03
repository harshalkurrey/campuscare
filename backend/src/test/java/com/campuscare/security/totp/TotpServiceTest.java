package com.campuscare.security.totp;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class TotpServiceTest {

    private final TotpService totpService = new TotpService();

    @Test
    void testSecretGenerationAndQrCodeUri() {
        String secret = totpService.generateSecret();
        assertNotNull(secret);
        assertFalse(secret.isBlank());

        String uri = totpService.getQrCodeUri("admin@campuscare.local", secret);
        assertTrue(uri.startsWith("otpauth://totp/CampusCare:admin@campuscare.local"));
        assertTrue(uri.contains("secret=" + secret));
    }

    @Test
    void testInvalidSecretOrCodeRejection() {
        assertFalse(totpService.verifyCode(null, 123456));
        assertFalse(totpService.verifyCode("", 123456));
        assertFalse(totpService.verifyCode("invalid-secret", 0));
    }
}
