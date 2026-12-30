package com.vrms.payment.controller;

import com.vrms.payment.dto.PaymentRequest;
import com.vrms.payment.entity.Payment;
import com.vrms.payment.service.PaymentService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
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
@RequestMapping("/api/payments")
@RequiredArgsConstructor
@Tag(name = "Payments (Simulated)", description = "Simulated payment processing, invoices, and payment history APIs")
public class PaymentController {

    private final PaymentService paymentService;

    @PostMapping
    @Operation(summary = "Create a simulated payment record and confirm booking")
    @SuppressWarnings("unchecked")
    public ResponseEntity<Payment> pay(@Valid @RequestBody PaymentRequest req, Authentication auth) {
        Map<String, Object> creds = (Map<String, Object>) auth.getCredentials();
        Long userId = Long.valueOf(String.valueOf(creds.get("userId")));
        return ResponseEntity.status(HttpStatus.CREATED).body(paymentService.processSimulatedPayment(userId, req));
    }

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "View all payment records (Admin only)")
    public ResponseEntity<List<Payment>> getAll() {
        return ResponseEntity.ok(paymentService.getAllPayments());
    }

    @GetMapping("/my")
    @Operation(summary = "View payment history for logged-in customer")
    @SuppressWarnings("unchecked")
    public ResponseEntity<List<Payment>> myPayments(Authentication auth) {
        Map<String, Object> creds = (Map<String, Object>) auth.getCredentials();
        Long userId = Long.valueOf(String.valueOf(creds.get("userId")));
        return ResponseEntity.ok(paymentService.getCustomerPayments(userId));
    }

    @GetMapping("/booking/{bookingId}")
    @Operation(summary = "Get payment record for a specific booking")
    @SuppressWarnings("unchecked")
    public ResponseEntity<Payment> getByBooking(@PathVariable Long bookingId, Authentication auth) {
        Payment p = paymentService.getByBookingId(bookingId);
        verifyOwnerOrAdmin(p.getCustomerId(), auth);
        return ResponseEntity.ok(p);
    }

    @GetMapping("/{id}/invoice")
    @Operation(summary = "Generate invoice for a payment")
    public ResponseEntity<Map<String, Object>> invoice(@PathVariable Long id, Authentication auth) {
        Payment p = paymentService.getById(id);
        verifyOwnerOrAdmin(p.getCustomerId(), auth);
        return ResponseEntity.ok(paymentService.buildInvoice(id));
    }

    @PatchMapping("/{id}/refund")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Mark simulated payment as refunded (Admin only)")
    public ResponseEntity<Payment> refund(@PathVariable Long id) {
        return ResponseEntity.ok(paymentService.refund(id));
    }

    @GetMapping("/health")
    public ResponseEntity<Map<String, Object>> health() {
        return ResponseEntity.ok(Map.of("service", "payment-service", "status", "UP", "simulated", true, "timestamp", Instant.now().toString()));
    }

    @SuppressWarnings("unchecked")
    private void verifyOwnerOrAdmin(Long ownerId, Authentication auth) {
        boolean isAdmin = auth.getAuthorities().stream().anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
        if (isAdmin) return;
        Map<String, Object> creds = (Map<String, Object>) auth.getCredentials();
        Long userId = Long.valueOf(String.valueOf(creds.get("userId")));
        if (!ownerId.equals(userId)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Access denied to another customer's payment record");
        }
    }
}
