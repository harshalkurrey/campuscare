package com.campuscare.modules.complaint.service;

import com.campuscare.modules.complaint.domain.ComplaintPriority;
import com.campuscare.modules.complaint.domain.ComplaintType;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Locale;

@Service
public class PriorityEngineService {

    private static final List<String> URGENT_KEYWORDS = List.of(
            "fire", "spark", "short circuit", "electric shock", "ragging", "harassment",
            "assault", "violence", "gas leak", "poison", "emergency", "suicide", "bleeding",
            "electrocution", "physical threat", "danger", "burst pipe"
    );

    private static final List<String> HIGH_KEYWORDS = List.of(
            "no water", "power cut", "blackout", "broken lock", "leakage", "theft", "stolen",
            "food poisoning", "insects in food", "spoiled food", "exam clash", "admit card issue",
            "water overflow", "severe", "urgent", "contaminated"
    );

    private static final List<String> LOW_KEYWORDS = List.of(
            "suggestion", "feedback", "feature request", "paint", "beautification",
            "fan speed", "minor", "recommendation", "book request"
    );

    public ComplaintPriority calculatePriority(String title, String description, String categoryCode, ComplaintType complaintType) {
        if (complaintType == ComplaintType.SUGGESTION) {
            return ComplaintPriority.LOW;
        }

        String fullText = ((title != null ? title : "") + " " + (description != null ? description : "")).toLowerCase(Locale.ROOT);

        // 1. Check Urgent keywords
        for (String kw : URGENT_KEYWORDS) {
            if (fullText.contains(kw)) {
                return ComplaintPriority.URGENT;
            }
        }

        // 2. Critical Safety Categories
        if ("SECURITY".equalsIgnoreCase(categoryCode)) {
            return ComplaintPriority.HIGH;
        }

        // 3. Check High keywords
        for (String kw : HIGH_KEYWORDS) {
            if (fullText.contains(kw)) {
                return ComplaintPriority.HIGH;
            }
        }

        // 4. Utilities Categories default to MEDIUM or HIGH if affecting essentials
        if ("WATER".equalsIgnoreCase(categoryCode) || "ELECTRICITY".equalsIgnoreCase(categoryCode) || "FOOD_MESS".equalsIgnoreCase(categoryCode)) {
            return ComplaintPriority.MEDIUM;
        }

        // 5. Check Low keywords
        for (String kw : LOW_KEYWORDS) {
            if (fullText.contains(kw)) {
                return ComplaintPriority.LOW;
            }
        }

        // Default to MEDIUM
        return ComplaintPriority.MEDIUM;
    }
}
