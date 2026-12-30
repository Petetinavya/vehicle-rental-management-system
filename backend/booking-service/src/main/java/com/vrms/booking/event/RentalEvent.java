package com.vrms.booking.event;

import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class RentalEvent {
    private String eventType; // BOOKING_CREATED, PAYMENT_COMPLETED, BOOKING_CANCELLED, VEHICLE_RETURNED
    private Long userId;
    private Long bookingId;
    private Long vehicleId;
    private String vehicleName;
    private BigDecimal amount;
    private String title;
    private String message;
    private String deliveryChannel;
    private LocalDateTime timestamp;
}
