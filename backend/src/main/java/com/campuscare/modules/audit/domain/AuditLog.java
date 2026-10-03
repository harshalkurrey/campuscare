package com.campuscare.modules.audit.domain;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "audit_logs")
public class AuditLog {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "actor_user_id")
    private Long actorUserId;

    @Column(name = "actor_role", length = 50)
    private String actorRole;

    @Column(name = "action_verb", nullable = false, length = 100)
    private String actionVerb;

    @Column(name = "target_resource", nullable = false, length = 100)
    private String targetResource;

    @Column(name = "ip_address", nullable = false, length = 45)
    private String ipAddress;

    @Column(name = "user_agent")
    private String userAgent;

    @Column(name = "mutation_snapshot_json", columnDefinition = "TEXT")
    private String mutationSnapshotJson;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt = Instant.now();

    public AuditLog() {}

    public AuditLog(Long actorUserId, String actorRole, String actionVerb, String targetResource, String ipAddress, String userAgent, String mutationSnapshotJson) {
        this.actorUserId = actorUserId;
        this.actorRole = actorRole;
        this.actionVerb = actionVerb;
        this.targetResource = targetResource;
        this.ipAddress = ipAddress;
        this.userAgent = userAgent;
        this.mutationSnapshotJson = mutationSnapshotJson;
        this.createdAt = Instant.now();
    }

    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getActorUserId() { return actorUserId; }
    public void setActorUserId(Long actorUserId) { this.actorUserId = actorUserId; }

    public String getActorRole() { return actorRole; }
    public void setActorRole(String actorRole) { this.actorRole = actorRole; }

    public String getActionVerb() { return actionVerb; }
    public void setActionVerb(String actionVerb) { this.actionVerb = actionVerb; }

    public String getTargetResource() { return targetResource; }
    public void setTargetResource(String targetResource) { this.targetResource = targetResource; }

    public String getIpAddress() { return ipAddress; }
    public void setIpAddress(String ipAddress) { this.ipAddress = ipAddress; }

    public String getUserAgent() { return userAgent; }
    public void setUserAgent(String userAgent) { this.userAgent = userAgent; }

    public String getMutationSnapshotJson() { return mutationSnapshotJson; }
    public void setMutationSnapshotJson(String mutationSnapshotJson) { this.mutationSnapshotJson = mutationSnapshotJson; }

    public Instant getCreatedAt() { return createdAt; }
}
