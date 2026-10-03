package com.campuscare.modules.complaint.service;

import com.campuscare.modules.complaint.repository.ComplaintRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.security.SecureRandom;
import java.time.Year;

@Component
@RequiredArgsConstructor
public class TicketIdGenerator {

    private final ComplaintRepository complaintRepository;
    private final SecureRandom random = new SecureRandom();
    private static final String CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // Ambiguity-free alphanumeric

    public String generateTicketId() {
        int currentYear = Year.now().getValue();
        String candidate;
        int attempts = 0;

        do {
            StringBuilder sb = new StringBuilder("CC-").append(currentYear).append("-");
            for (int i = 0; i < 6; i++) {
                sb.append(CHARS.charAt(random.nextInt(CHARS.length())));
            }
            candidate = sb.toString();
            attempts++;
            if (attempts > 20) {
                // Fallback timestamp addition
                candidate = "CC-" + currentYear + "-" + (System.currentTimeMillis() % 1000000);
                break;
            }
        } while (complaintRepository.existsByTicketId(candidate));

        return candidate;
    }
}
