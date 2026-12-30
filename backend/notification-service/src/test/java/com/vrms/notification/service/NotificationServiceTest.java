package com.vrms.notification.service;

import com.vrms.notification.entity.Notification;
import com.vrms.notification.event.RentalEvent;
import com.vrms.notification.repository.NotificationRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class NotificationServiceTest {

    @Mock private NotificationRepository notificationRepository;
    @InjectMocks private NotificationService notificationService;

    @Test
    void saveFromEvent_persistsUnreadNotificationWithKafkaChannel() {
        RentalEvent event = RentalEvent.builder()
                .userId(2L).bookingId(15L).eventType("BOOKING_CREATED")
                .title("Booking Created (#15)").message("Your booking is ready.")
                .deliveryChannel("KAFKA").build();

        when(notificationRepository.save(any(Notification.class))).thenAnswer(inv -> {
            Notification n = inv.getArgument(0);
            n.setNotificationId(100L);
            return n;
        });

        Notification saved = notificationService.saveFromEvent(event);
        assertEquals(100L, saved.getNotificationId());
        assertEquals("KAFKA", saved.getDeliveryChannel());
        assertFalse(saved.getIsRead());
    }
}
