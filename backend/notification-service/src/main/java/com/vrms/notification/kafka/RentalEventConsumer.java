package com.vrms.notification.kafka;

import com.vrms.notification.event.RentalEvent;
import com.vrms.notification.service.NotificationService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
@Slf4j
public class RentalEventConsumer {

    private final NotificationService notificationService;

    @KafkaListener(
            topics = {"booking-created", "payment-completed", "booking-cancelled", "vehicle-returned"},
            groupId = "${spring.kafka.consumer.group-id:vrms-notification-group}",
            autoStartup = "${kafka.enabled:true}"
    )
    public void consumeRentalEvent(RentalEvent event) {
        log.info("Kafka consumer received [{}] event for booking #{}", event.getEventType(), event.getBookingId());
        if (event.getDeliveryChannel() == null) {
            event.setDeliveryChannel("KAFKA");
        }
        notificationService.saveFromEvent(event);
    }
}
