package com.vrms.payment.service;

import com.vrms.payment.dto.PaymentRequest;
import com.vrms.payment.entity.Payment;
import com.vrms.payment.event.PaymentEventPublisher;
import com.vrms.payment.repository.PaymentRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.Map;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class PaymentServiceTest {

    @Mock private PaymentRepository paymentRepository;
    @Mock private PaymentEventPublisher eventPublisher;
    @InjectMocks private PaymentService paymentService;

    @Test
    void processSimulatedPayment_createsInvoiceAndPublishesEvent() {
        PaymentRequest req = new PaymentRequest();
        req.setBookingId(5L);
        req.setAmount(new BigDecimal("11800.00"));
        req.setPaymentMethod("CARD");
        req.setCardLast4("4242");

        when(paymentRepository.findFirstByBookingIdAndPaymentStatus(5L, "PAID")).thenReturn(Optional.empty());
        when(paymentRepository.save(any(Payment.class))).thenAnswer(inv -> {
            Payment p = inv.getArgument(0);
            p.setPaymentId(12L);
            return p;
        });

        Payment saved = paymentService.processSimulatedPayment(2L, req);
        assertEquals("PAID", saved.getPaymentStatus());
        assertTrue(saved.getSimulated());
        assertTrue(saved.getInvoiceNumber().startsWith("INV-VRMS-"));
        assertTrue(saved.getTransactionRef().startsWith("SIM-TXN-"));
        verify(eventPublisher).publishPaymentCompleted(any());
    }

    @Test
    void buildInvoice_calculatesGstBreakdownAccurately() {
        Payment p = Payment.builder()
                .paymentId(1L).bookingId(2L).customerId(3L)
                .amount(new BigDecimal("11800.00")).paymentMethod("UPI")
                .paymentStatus("PAID").invoiceNumber("INV-VRMS-2026-TEST")
                .transactionRef("SIM-TXN-2026-TEST").paidAt(LocalDateTime.now()).simulated(true)
                .build();
        when(paymentRepository.findById(1L)).thenReturn(Optional.of(p));

        Map<String, Object> inv = paymentService.buildInvoice(1L);
        assertEquals(new BigDecimal("10000.00"), inv.get("subtotal"));
        assertEquals(new BigDecimal("1800.00"), inv.get("gstTax18Percent"));
        assertEquals(true, inv.get("simulated"));
    }
}
