package com.vrms.notification.service;

import com.vrms.notification.entity.Notification;
import com.vrms.notification.event.RentalEvent;
import com.vrms.notification.repository.NotificationRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class NotificationService {

    private final NotificationRepository notificationRepository;

    @Transactional
    public Notification saveFromEvent(RentalEvent event) {
        Notification n = Notification.builder()
                .userId(event.getUserId())
                .bookingId(event.getBookingId())
                .eventType(event.getEventType() != null ? event.getEventType() : "BOOKING_CREATED")
                .title(event.getTitle() != null ? event.getTitle() : "Rental Update")
                .message(event.getMessage() != null ? event.getMessage() : "Your rental status has been updated.")
                .deliveryChannel(event.getDeliveryChannel() != null ? event.getDeliveryChannel() : "KAFKA")
                .isRead(false)
                .build();
        Notification saved = notificationRepository.save(n);
        log.info("Stored notification #{} [{}] for user #{} via {}",
                saved.getNotificationId(), saved.getEventType(), saved.getUserId(), saved.getDeliveryChannel());
        return saved;
    }

    public List<Notification> getForUser(Long userId) {
        return notificationRepository.findByUserIdOrderByCreatedAtDesc(userId);
    }

    public List<Notification> getAll() {
        return notificationRepository.findAllByOrderByCreatedAtDesc();
    }

    public long unreadCount(Long userId) {
        return notificationRepository.countByUserIdAndIsReadFalse(userId);
    }

    @Transactional
    public Notification markRead(Long id, Long userId, boolean isAdmin) {
        Notification n = notificationRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Notification not found"));
        if (!isAdmin && !n.getUserId().equals(userId)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Cannot modify another user's notification");
        }
        n.setIsRead(true);
        return notificationRepository.save(n);
    }

    @Transactional
    public void markAllRead(Long userId) {
        List<Notification> list = notificationRepository.findByUserIdOrderByCreatedAtDesc(userId);
        list.forEach(n -> n.setIsRead(true));
        notificationRepository.saveAll(list);
    }
}
