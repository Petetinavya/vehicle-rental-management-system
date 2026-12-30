package com.vrms.payment.event;

import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

import java.time.LocalDateTime;
import java.util.concurrent.TimeUnit;

@Component
@Slf4j
public class PaymentEventPublisher {

    public static final String TOPIC_PAYMENT_COMPLETED = "payment-completed";

    private final KafkaTemplate<String, RentalEvent> kafkaTemplate;
    private final RestClient restClient = RestClient.create();

    @Value("${kafka.enabled:true}")
    private boolean kafkaEnabled;

    @Value("${services.notification-url:http://localhost:8086}")
    private String notificationUrl;

    @Value("${internal.service-key:local-internal-key}")
    private String internalKey;

    public PaymentEventPublisher(KafkaTemplate<String, RentalEvent> kafkaTemplate) {
        this.kafkaTemplate = kafkaTemplate;
    }

    public void publishPaymentCompleted(RentalEvent event) {
        if (event.getTimestamp() == null) event.setTimestamp(LocalDateTime.now());
        if (kafkaEnabled) {
            try {
                event.setDeliveryChannel("KAFKA");
                kafkaTemplate.send(TOPIC_PAYMENT_COMPLETED, String.valueOf(event.getBookingId()), event)
                        .get(3, TimeUnit.SECONDS);
                log.info("Published PAYMENT_COMPLETED event to Kafka for booking #{}", event.getBookingId());
                return;
            } catch (Exception ex) {
                log.warn("Kafka unavailable ({}). Using HTTP fallback for payment notification.", ex.getMessage());
            }
        }
        try {
            event.setDeliveryChannel("HTTP_FALLBACK");
            restClient.post()
                    .uri(notificationUrl + "/api/notifications/internal/events")
                    .header("X-Internal-Key", internalKey)
                    .body(event)
                    .retrieve()
                    .toBodilessEntity();
        } catch (Exception ex) {
            log.error("Failed HTTP fallback for payment event: {}", ex.getMessage());
        }
    }
}
