package com.campuscare.modules.audit.service;

import com.campuscare.modules.audit.domain.AuditLog;
import com.campuscare.modules.audit.repository.AuditLogRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuditLogService {

    private static final Logger log = LoggerFactory.getLogger(AuditLogService.class);

    private final AuditLogRepository auditLogRepository;

    public AuditLogService(AuditLogRepository auditLogRepository) {
        this.auditLogRepository = auditLogRepository;
    }

    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void recordEvent(Long actorUserId, String actorRole, String actionVerb,
                            String targetResource, String ipAddress, String userAgent, String snapshotJson) {
        try {
            AuditLog auditLog = new AuditLog(
                    actorUserId,
                    actorRole,
                    actionVerb,
                    targetResource,
                    ipAddress != null ? ipAddress : "UNKNOWN",
                    userAgent != null ? (userAgent.length() > 250 ? userAgent.substring(0, 250) : userAgent) : null,
                    snapshotJson
            );
            auditLogRepository.save(auditLog);
            log.info("[AUDIT] Action: {} | Actor: {} | Target: {} | IP: {}", actionVerb, actorUserId, targetResource, ipAddress);
        } catch (Exception e) {
            log.error("Failed to write audit log entry: {}", e.getMessage());
        }
    }

    public void log(String actionVerb, String targetResource, String details) {
        recordEvent(null, null, actionVerb, targetResource, "INTERNAL", null, details);
    }
}
