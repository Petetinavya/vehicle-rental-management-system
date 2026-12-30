package com.vrms.payment.service;

import com.vrms.payment.dto.PaymentRequest;
import com.vrms.payment.entity.Payment;
import com.vrms.payment.event.PaymentEventPublisher;
import com.vrms.payment.event.RentalEvent;
import com.vrms.payment.repository.PaymentRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.RestClient;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.time.Year;
import java.util.*;

@Service
@RequiredArgsConstructor
@Slf4j
public class PaymentService {

    private final PaymentRepository paymentRepository;
    private final PaymentEventPublisher eventPublisher;
    private final RestClient restClient = RestClient.create();

    @Value("${services.booking-url:http://localhost:8084}")
    private String bookingUrl;

    @Value("${internal.service-key:local-internal-key}")
    private String internalKey;

    @Transactional
    public Payment processSimulatedPayment(Long customerId, PaymentRequest req) {
        Optional<Payment> existingPaid = paymentRepository.findFirstByBookingIdAndPaymentStatus(req.getBookingId(), "PAID");
        if (existingPaid.isPresent()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "This booking has already been paid.");
        }

        String method = normalizeMethod(req.getPaymentMethod());
        String suffix = UUID.randomUUID().toString().replace("-", "").substring(0, 8).toUpperCase();
        String year = String.valueOf(Year.now().getValue());

        Payment payment = Payment.builder()
                .bookingId(req.getBookingId())
                .customerId(customerId)
                .amount(req.getAmount())
                .paymentMethod(method)
                .paymentStatus("PAID")
                .transactionRef("SIM-TXN-" + year + "-" + suffix)
                .invoiceNumber("INV-VRMS-" + year + "-" + suffix)
                .cardLast4(req.getCardLast4() != null && req.getCardLast4().length() >= 4
                        ? req.getCardLast4().substring(req.getCardLast4().length() - 4) : null)
                .paymentNotes(req.getPaymentNotes() != null && !req.getPaymentNotes().isBlank()
                        ? req.getPaymentNotes() : "Simulated " + method + " payment (demo mode)")
                .simulated(true)
                .paidAt(LocalDateTime.now())
                .build();

        Payment saved = paymentRepository.save(payment);

        // Confirm the booking via internal service call
        try {
            restClient.patch()
                    .uri(bookingUrl + "/api/bookings/internal/" + req.getBookingId() + "/confirm")
                    .header("X-Internal-Key", internalKey)
                    .retrieve()
                    .toBodilessEntity();
        } catch (Exception ex) {
            log.warn("Could not auto-confirm booking #{} after payment: {}", req.getBookingId(), ex.getMessage());
        }

        // Publish Kafka event
        eventPublisher.publishPaymentCompleted(RentalEvent.builder()
                .eventType("PAYMENT_COMPLETED")
                .userId(customerId)
                .bookingId(saved.getBookingId())
                .amount(saved.getAmount())
                .title("Payment Confirmed (#" + saved.getBookingId() + ")")
                .message("Simulated payment of INR " + saved.getAmount() + " via " + saved.getPaymentMethod()
                        + " completed. Invoice " + saved.getInvoiceNumber() + " (Ref: " + saved.getTransactionRef() + ").")
                .timestamp(LocalDateTime.now())
                .build());

        return saved;
    }

    public List<Payment> getAllPayments() {
        return paymentRepository.findAllByOrderByCreatedAtDesc();
    }

    public List<Payment> getCustomerPayments(Long customerId) {
        return paymentRepository.findByCustomerIdOrderByCreatedAtDesc(customerId);
    }

    public Payment getById(Long id) {
        return paymentRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Payment not found with ID: " + id));
    }

    public Payment getByBookingId(Long bookingId) {
        return paymentRepository.findByBookingIdOrderByCreatedAtDesc(bookingId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "No payment record found for booking #" + bookingId));
    }

    @Transactional
    public Payment refund(Long id) {
        Payment p = getById(id);
        if ("REFUNDED".equalsIgnoreCase(p.getPaymentStatus())) return p;
        p.setPaymentStatus("REFUNDED");
        p.setPaymentNotes("Simulated refund issued by admin on " + LocalDateTime.now().toLocalDate());
        return paymentRepository.save(p);
    }

    public Map<String, Object> buildInvoice(Long paymentId) {
        Payment p = getById(paymentId);
        BigDecimal total = p.getAmount();
        BigDecimal subtotal = total.divide(new BigDecimal("1.18"), 2, RoundingMode.HALF_UP);
        BigDecimal gst = total.subtract(subtotal);

        Map<String, Object> invoice = new LinkedHashMap<>();
        invoice.put("invoiceNumber", p.getInvoiceNumber());
        invoice.put("transactionRef", p.getTransactionRef());
        invoice.put("paymentId", p.getPaymentId());
        invoice.put("bookingId", p.getBookingId());
        invoice.put("customerId", p.getCustomerId());
        invoice.put("paymentMethod", p.getPaymentMethod());
        invoice.put("paymentStatus", p.getPaymentStatus());
        invoice.put("cardLast4", p.getCardLast4());
        invoice.put("subtotal", subtotal);
        invoice.put("gstTax18Percent", gst);
        invoice.put("totalAmount", total);
        invoice.put("currency", "INR");
        invoice.put("paidAt", p.getPaidAt());
        invoice.put("simulated", true);
        invoice.put("disclaimer", "SIMULATED PAYMENT RECEIPT — For academic/capstone demonstration only. No real money was charged.");
        invoice.put("issuedBy", "DriveEase Vehicle Rental Management System");
        return invoice;
    }

    private String normalizeMethod(String m) {
        if (m == null) return "CARD";
        String up = m.trim().toUpperCase();
        return switch (up) {
            case "CARD", "UPI", "NET_BANKING", "WALLET" -> up;
            default -> throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Unsupported payment method: " + m);
        };
    }
}
