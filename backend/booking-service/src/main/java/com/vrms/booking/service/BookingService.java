package com.vrms.booking.service;

import com.vrms.booking.dto.CreateBookingRequest;
import com.vrms.booking.entity.Booking;
import com.vrms.booking.event.RentalEvent;
import com.vrms.booking.event.RentalEventPublisher;
import com.vrms.booking.repository.BookingRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.RestClient;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
@Slf4j
public class BookingService {

    private final BookingRepository bookingRepository;
    private final RentalEventPublisher eventPublisher;

    @Value("${services.vehicle-url:http://localhost:8083}")
    private String vehicleServiceUrl;

    @Value("${internal.service-key:local-internal-key}")
    private String internalKey;

    private final RestClient restClient = RestClient.create();

    @Transactional
    @SuppressWarnings("unchecked")
    public Booking createBooking(Long customerId, CreateBookingRequest req) {
        LocalDate today = LocalDate.now();
        if (req.getPickupDate().isBefore(today)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Pickup date cannot be in the past");
        }
        if (req.getReturnDate().isBefore(req.getPickupDate())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Return date must be on or after pickup date");
        }

        Map<String, Object> vehicle;
        try {
            vehicle = restClient.get()
                    .uri(vehicleServiceUrl + "/api/vehicles/" + req.getVehicleId())
                    .retrieve()
                    .body(Map.class);
        } catch (Exception ex) {
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "Unable to verify vehicle details from VehicleService");
        }

        if (vehicle == null) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Vehicle not found");
        }

        String status = String.valueOf(vehicle.get("availabilityStatus"));
        if ("MAINTENANCE".equalsIgnoreCase(status)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "This vehicle is currently under maintenance");
        }

        List<Booking> overlaps = bookingRepository.findOverlappingBookings(
                req.getVehicleId(), req.getPickupDate(), req.getReturnDate());
        if (!overlaps.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Selected vehicle is already booked for overlapping dates. Please choose different dates.");
        }

        BigDecimal pricePerDay = new BigDecimal(String.valueOf(vehicle.get("pricePerDay")));
        String vehicleName = String.valueOf(vehicle.get("vehicleName"));
        int totalDays = (int) ChronoUnit.DAYS.between(req.getPickupDate(), req.getReturnDate()) + 1;
        BigDecimal totalAmount = pricePerDay.multiply(BigDecimal.valueOf(totalDays));

        Booking saved = bookingRepository.save(Booking.builder()
                .customerId(customerId)
                .vehicleId(req.getVehicleId())
                .pickupDate(req.getPickupDate())
                .returnDate(req.getReturnDate())
                .totalDays(totalDays)
                .pricePerDaySnapshot(pricePerDay)
                .totalAmount(totalAmount)
                .bookingStatus("PENDING")
                .pickupLocation(req.getPickupLocation() != null && !req.getPickupLocation().isBlank()
                        ? req.getPickupLocation().trim() : "Main City Hub")
                .notes(req.getNotes())
                .build());

        eventPublisher.publish(RentalEventPublisher.TOPIC_BOOKING_CREATED, RentalEvent.builder()
                .eventType("BOOKING_CREATED")
                .userId(customerId)
                .bookingId(saved.getBookingId())
                .vehicleId(saved.getVehicleId())
                .vehicleName(vehicleName)
                .amount(totalAmount)
                .title("Booking Created (#" + saved.getBookingId() + ")")
                .message("Your booking for " + vehicleName + " (" + saved.getPickupDate() + " to "
                        + saved.getReturnDate() + ") totaling INR " + totalAmount + " is created. Complete payment to confirm.")
                .timestamp(LocalDateTime.now())
                .build());

        return saved;
    }

    public List<Booking> getAllBookings() {
        return bookingRepository.findAllByOrderByCreatedAtDesc();
    }

    public List<Booking> getCustomerBookings(Long customerId) {
        return bookingRepository.findByCustomerIdOrderByCreatedAtDesc(customerId);
    }

    public Booking getById(Long id) {
        return bookingRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Booking not found with ID: " + id));
    }

    @Transactional
    public Booking confirmBooking(Long id) {
        Booking b = getById(id);
        if ("CANCELLED".equalsIgnoreCase(b.getBookingStatus()) || "COMPLETED".equalsIgnoreCase(b.getBookingStatus())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Cannot confirm a " + b.getBookingStatus() + " booking");
        }
        b.setBookingStatus("CONFIRMED");
        Booking saved = bookingRepository.save(b);
        updateVehicleStatus(saved.getVehicleId(), "BOOKED");
        return saved;
    }

    @Transactional
    public Booking cancelBooking(Long id, Long requesterId, boolean isAdmin) {
        Booking b = getById(id);
        if (!isAdmin && !b.getCustomerId().equals(requesterId)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You can only cancel your own bookings");
        }
        if ("COMPLETED".equalsIgnoreCase(b.getBookingStatus())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Completed bookings cannot be cancelled");
        }
        if ("CANCELLED".equalsIgnoreCase(b.getBookingStatus())) {
            return b;
        }
        b.setBookingStatus("CANCELLED");
        Booking saved = bookingRepository.save(b);
        releaseVehicleIfIdle(saved.getVehicleId());

        eventPublisher.publish(RentalEventPublisher.TOPIC_BOOKING_CANCELLED, RentalEvent.builder()
                .eventType("BOOKING_CANCELLED")
                .userId(saved.getCustomerId())
                .bookingId(saved.getBookingId())
                .vehicleId(saved.getVehicleId())
                .amount(saved.getTotalAmount())
                .title("Booking Cancelled (#" + saved.getBookingId() + ")")
                .message("Your booking #" + saved.getBookingId() + " has been cancelled. If a simulated payment was completed, a refund can be processed by the admin.")
                .timestamp(LocalDateTime.now())
                .build());
        return saved;
    }

    @Transactional
    public Booking returnVehicle(Long id) {
        Booking b = getById(id);
        if (!"CONFIRMED".equalsIgnoreCase(b.getBookingStatus())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Only CONFIRMED bookings can be marked as returned");
        }
        b.setBookingStatus("COMPLETED");
        Booking saved = bookingRepository.save(b);
        releaseVehicleIfIdle(saved.getVehicleId());

        eventPublisher.publish(RentalEventPublisher.TOPIC_VEHICLE_RETURNED, RentalEvent.builder()
                .eventType("VEHICLE_RETURNED")
                .userId(saved.getCustomerId())
                .bookingId(saved.getBookingId())
                .vehicleId(saved.getVehicleId())
                .amount(saved.getTotalAmount())
                .title("Vehicle Returned (#" + saved.getBookingId() + ")")
                .message("Your vehicle for booking #" + saved.getBookingId() + " has been marked returned. Thank you for choosing DriveEase!")
                .timestamp(LocalDateTime.now())
                .build());
        return saved;
    }

    public Map<String, Object> getStats() {
        List<Booking> all = bookingRepository.findAll();
        BigDecimal totalRevenue = all.stream()
                .filter(b -> "CONFIRMED".equalsIgnoreCase(b.getBookingStatus()) || "COMPLETED".equalsIgnoreCase(b.getBookingStatus()))
                .map(Booking::getTotalAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        return Map.of(
                "totalBookings", all.size(),
                "pendingCount", all.stream().filter(b -> "PENDING".equalsIgnoreCase(b.getBookingStatus())).count(),
                "confirmedCount", all.stream().filter(b -> "CONFIRMED".equalsIgnoreCase(b.getBookingStatus())).count(),
                "completedCount", all.stream().filter(b -> "COMPLETED".equalsIgnoreCase(b.getBookingStatus())).count(),
                "cancelledCount", all.stream().filter(b -> "CANCELLED".equalsIgnoreCase(b.getBookingStatus())).count(),
                "totalRevenue", totalRevenue
        );
    }

    private void releaseVehicleIfIdle(Long vehicleId) {
        long activeCount = bookingRepository.countByVehicleIdAndBookingStatusIn(vehicleId, List.of("CONFIRMED"));
        if (activeCount == 0) {
            updateVehicleStatus(vehicleId, "AVAILABLE");
        }
    }

    private void updateVehicleStatus(Long vehicleId, String status) {
        try {
            restClient.patch()
                    .uri(vehicleServiceUrl + "/api/vehicles/internal/" + vehicleId + "/status")
                    .header("X-Internal-Key", internalKey)
                    .body(Map.of("availabilityStatus", status))
                    .retrieve()
                    .toBodilessEntity();
        } catch (Exception ex) {
            log.warn("Could not sync vehicle #{} status to {}: {}", vehicleId, status, ex.getMessage());
        }
    }
}
