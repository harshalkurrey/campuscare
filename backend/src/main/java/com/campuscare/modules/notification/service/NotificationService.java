package com.campuscare.modules.notification.service;

import com.campuscare.common.dto.PageResponse;
import com.campuscare.common.exception.ResourceNotFoundException;
import com.campuscare.modules.notification.domain.Notification;
import com.campuscare.modules.notification.domain.NotificationType;
import com.campuscare.modules.notification.dto.NotificationDto;
import com.campuscare.modules.notification.repository.NotificationRepository;
import com.campuscare.modules.user.domain.User;
import com.campuscare.modules.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

@Slf4j
@Service
@RequiredArgsConstructor
public class NotificationService {

    private final NotificationRepository notificationRepository;
    private final UserRepository userRepository;

    @Transactional(readOnly = true)
    public PageResponse<NotificationDto.Response> getUserNotifications(Long userId, Pageable pageable) {
        Page<Notification> page = notificationRepository.findByRecipientId(userId, pageable);
        return PageResponse.from(page, page.getContent().stream().map(this::mapToResponse).toList());
    }

    @Transactional(readOnly = true)
    public NotificationDto.UnreadCountResponse getUnreadCount(Long userId) {
        long count = notificationRepository.countByRecipientIdAndIsReadFalse(userId);
        return NotificationDto.UnreadCountResponse.builder().unreadCount(count).build();
    }

    @Transactional
    public void markAsRead(Long userId, Long notificationId) {
        Notification notif = notificationRepository.findById(notificationId)
                .orElseThrow(() -> new ResourceNotFoundException("Notification not found: " + notificationId));

        if (notif.getRecipient().getId().equals(userId)) {
            notif.setRead(true);
            notif.setReadAt(LocalDateTime.now());
            notificationRepository.save(notif);
        }
    }

    @Transactional
    public void markAllAsRead(Long userId) {
        notificationRepository.markAllAsReadForUser(userId, LocalDateTime.now());
    }

    @Async
    @Transactional
    public void sendNotification(Long recipientId, String title, String message, NotificationType type, String refId, String refType) {
        try {
            User recipient = userRepository.findById(recipientId).orElse(null);
            if (recipient == null) return;

            Notification notif = Notification.builder()
                    .recipient(recipient)
                    .title(title)
                    .message(message)
                    .type(type)
                    .referenceId(refId)
                    .referenceType(refType)
                    .build();

            notificationRepository.save(notif);
        } catch (Exception e) {
            log.warn("Failed to dispatch notification to user {}: {}", recipientId, e.getMessage());
        }
    }

    private NotificationDto.Response mapToResponse(Notification n) {
        return NotificationDto.Response.builder()
                .id(n.getId())
                .recipientId(n.getRecipient().getId())
                .title(n.getTitle())
                .message(n.getMessage())
                .type(n.getType())
                .isRead(n.isRead())
                .readAt(n.getReadAt())
                .referenceId(n.getReferenceId())
                .referenceType(n.getReferenceType())
                .createdAt(n.getCreatedAt())
                .build();
    }
}
