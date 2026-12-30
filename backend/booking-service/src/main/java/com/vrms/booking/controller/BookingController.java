package com.vrms.booking.controller;

import com.vrms.booking.dto.CreateBookingRequest;
import com.vrms.booking.entity.Booking;
import com.vrms.booking.service.BookingService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.time.Instant;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/bookings")
@RequiredArgsConstructor
@Tag(name = "Bookings", description = "Vehicle booking lifecycle, rental pricing, cancellation, and return APIs")
public class BookingController {

    private final BookingService bookingService;

    @Value("${internal.service-key:local-internal-key}")
    private String internalKey;

    @PostMapping
    @PreAuthorize("hasAnyRole('CUSTOMER', 'ADMIN')")
    @Operation(summary = "Create a new vehicle booking")
    @SuppressWarnings("unchecked")
    public ResponseEntity<Booking> create(@Valid @RequestBody CreateBookingRequest req, Authentication auth) {
        Map<String, Object> creds = (Map<String, Object>) auth.getCredentials();
        Long userId = Long.valueOf(String.valueOf(creds.get("userId")));
        return ResponseEntity.status(HttpStatus.CREATED).body(bookingService.createBooking(userId, req));
    }

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "View all bookings (Admin only)")
    public ResponseEntity<List<Booking>> getAll() {
        return ResponseEntity.ok(bookingService.getAllBookings());
    }

    @GetMapping("/my")
    @Operation(summary = "View booking history for logged-in customer")
    @SuppressWarnings("unchecked")
    public ResponseEntity<List<Booking>> myBookings(Authentication auth) {
        Map<String, Object> creds = (Map<String, Object>) auth.getCredentials();
        Long userId = Long.valueOf(String.valueOf(creds.get("userId")));
        return ResponseEntity.ok(bookingService.getCustomerBookings(userId));
    }

    @GetMapping("/stats")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Get booking KPI stats (Admin only)")
    public ResponseEntity<Map<String, Object>> stats() {
        return ResponseEntity.ok(bookingService.getStats());
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get booking details by ID")
    @SuppressWarnings("unchecked")
    public ResponseEntity<Booking> getById(@PathVariable Long id, Authentication auth) {
        Booking b = bookingService.getById(id);
        Map<String, Object> creds = (Map<String, Object>) auth.getCredentials();
        Long userId = Long.valueOf(String.valueOf(creds.get("userId")));
        if (!isAdmin(auth) && !b.getCustomerId().equals(userId)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Access denied to another customer's booking");
        }
        return ResponseEntity.ok(b);
    }

    @PatchMapping("/{id}/confirm")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Confirm a booking (Admin only)")
    public ResponseEntity<Booking> confirm(@PathVariable Long id) {
        return ResponseEntity.ok(bookingService.confirmBooking(id));
    }

    @PatchMapping("/internal/{id}/confirm")
    @Operation(hidden = true)
    public ResponseEntity<Booking> internalConfirm(
            @PathVariable Long id,
            @RequestHeader(value = "X-Internal-Key", required = false) String key) {
        if (key == null || !key.equals(internalKey)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Invalid internal service key");
        }
        return ResponseEntity.ok(bookingService.confirmBooking(id));
    }

    @PatchMapping("/{id}/cancel")
    @Operation(summary = "Cancel a booking (Customer owner or Admin)")
    @SuppressWarnings("unchecked")
    public ResponseEntity<Booking> cancel(@PathVariable Long id, Authentication auth) {
        Map<String, Object> creds = (Map<String, Object>) auth.getCredentials();
        Long userId = Long.valueOf(String.valueOf(creds.get("userId")));
        return ResponseEntity.ok(bookingService.cancelBooking(id, userId, isAdmin(auth)));
    }

    @PatchMapping("/{id}/return")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Mark vehicle returned and complete booking (Admin only)")
    public ResponseEntity<Booking> returnVehicle(@PathVariable Long id) {
        return ResponseEntity.ok(bookingService.returnVehicle(id));
    }

    @GetMapping("/health")
    public ResponseEntity<Map<String, Object>> health() {
        return ResponseEntity.ok(Map.of("service", "booking-service", "status", "UP", "timestamp", Instant.now().toString()));
    }

    private boolean isAdmin(Authentication auth) {
        return auth.getAuthorities().stream().anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
    }
}
