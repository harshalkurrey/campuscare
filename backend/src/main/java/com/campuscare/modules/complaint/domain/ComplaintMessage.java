package com.campuscare.modules.complaint.domain;

import com.campuscare.modules.user.domain.Role;
import com.campuscare.modules.user.domain.User;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "complaint_messages")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ComplaintMessage {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "complaint_id", nullable = false)
    private Complaint complaint;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "sender_id", nullable = false)
    private User sender;

    @Enumerated(EnumType.STRING)
    @Column(name = "sender_role", nullable = false, length = 30)
    private Role senderRole;

    @Builder.Default
    @Column(name = "is_anonymous_sender", nullable = false)
    private boolean anonymousSender = false;

    @Enumerated(EnumType.STRING)
    @Builder.Default
    @Column(name = "message_type", nullable = false, length = 40)
    private MessageType messageType = MessageType.PUBLIC_REPLY;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String content;

    @Builder.Default
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now();
}
