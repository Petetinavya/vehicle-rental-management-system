package com.vrms.booking.event;

import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

import java.time.LocalDateTime;
import java.util.concurrent.TimeUnit;

@Component
@Slf4j
public class RentalEventPublisher {

    public static final String TOPIC_BOOKING_CREATED = "booking-created";
    public static final String TOPIC_BOOKING_CANCELLED = "booking-cancelled";
    public static final String TOPIC_VEHICLE_RETURNED = "vehicle-returned";

    private final KafkaTemplate<String, RentalEvent> kafkaTemplate;
    private final RestClient restClient;

    @Value("${kafka.enabled:true}")
    private boolean kafkaEnabled;

    @Value("${services.notification-url:http://localhost:8086}")
    private String notificationUrl;

    @Value("${internal.service-key:local-internal-key}")
    private String internalKey;

    public RentalEventPublisher(KafkaTemplate<String, RentalEvent> kafkaTemplate) {
        this.kafkaTemplate = kafkaTemplate;
        this.restClient = RestClient.create();
    }

    public void publish(String topic, RentalEvent event) {
        if (event.getTimestamp() == null) {
            event.setTimestamp(LocalDateTime.now());
        }

        if (kafkaEnabled) {
            try {
                event.setDeliveryChannel("KAFKA");
                kafkaTemplate.send(topic, String.valueOf(event.getBookingId()), event)
                        .get(3, TimeUnit.SECONDS);
                log.info("Published Kafka event [{}] to topic [{}] for booking #{}",
                        event.getEventType(), topic, event.getBookingId());
                return;
            } catch (Exception ex) {
                log.warn("Kafka broker unavailable ({}). Falling back to HTTP notification delivery for booking #{}",
                        ex.getMessage(), event.getBookingId());
            }
        }

        // Resilient HTTP fallback so NotificationService still records events when Kafka is offline
        try {
            event.setDeliveryChannel("HTTP_FALLBACK");
            restClient.post()
                    .uri(notificationUrl + "/api/notifications/internal/events")
                    .header("X-Internal-Key", internalKey)
                    .body(event)
                    .retrieve()
                    .toBodilessEntity();
            log.info("Delivered event [{}] via HTTP fallback for booking #{}",
                    event.getEventType(), event.getBookingId());
        } catch (Exception ex) {
            log.error("Failed HTTP fallback notification delivery for booking #{}: {}",
                    event.getBookingId(), ex.getMessage());
        }
    }
}
