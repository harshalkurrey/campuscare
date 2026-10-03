package com.campuscare.security.totp;

import org.springframework.stereotype.Service;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.nio.ByteBuffer;
import java.security.SecureRandom;
import java.util.Base64;

@Service
public class TotpService {

    private static final int TIME_STEP_SECONDS = 30;
    private static final int CODE_DIGITS = 6;
    private static final int MODULO = 1000000;
    private static final String HMAC_ALGORITHM = "HmacSHA1";

    public String generateSecret() {
        byte[] buffer = new byte[20];
        new SecureRandom().nextBytes(buffer);
        // Base64 or standard Base32 - using url-safe Base64 for clean persistence
        return Base64.getUrlEncoder().withoutPadding().encodeToString(buffer);
    }

    public String getQrCodeUri(String email, String secret) {
        return String.format("otpauth://totp/CampusCare:%s?secret=%s&issuer=CampusCare", email, secret);
    }

    public boolean verifyCode(String secret, int code) {
        if (secret == null || secret.isBlank()) {
            return false;
        }

        long currentInterval = System.currentTimeMillis() / 1000 / TIME_STEP_SECONDS;

        // Check current, previous, and next interval for network/clock tolerance (+/- 30s)
        for (int i = -1; i <= 1; i++) {
            int calculated = generateTotp(secret, currentInterval + i);
            if (calculated == code) {
                return true;
            }
        }
        return false;
    }

    private int generateTotp(String secret, long interval) {
        try {
            byte[] key = Base64.getUrlDecoder().decode(secret);
            byte[] data = ByteBuffer.allocate(8).putLong(interval).array();

            Mac mac = Mac.getInstance(HMAC_ALGORITHM);
            mac.init(new SecretKeySpec(key, HMAC_ALGORITHM));
            byte[] hash = mac.doFinal(data);

            // Dynamic truncation (RFC 4226 / RFC 6238)
            int offset = hash[hash.length - 1] & 0xF;
            int binary = ((hash[offset] & 0x7F) << 24)
                    | ((hash[offset + 1] & 0xFF) << 16)
                    | ((hash[offset + 2] & 0xFF) << 8)
                    | (hash[offset + 3] & 0xFF);

            return binary % MODULO;
        } catch (Exception e) {
            return -1;
        }
    }
}
