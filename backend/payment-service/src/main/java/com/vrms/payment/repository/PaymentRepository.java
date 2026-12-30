package com.vrms.payment.repository;

import com.vrms.payment.entity.Payment;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface PaymentRepository extends JpaRepository<Payment, Long> {
    List<Payment> findByCustomerIdOrderByCreatedAtDesc(Long customerId);
    List<Payment> findAllByOrderByCreatedAtDesc();
    Optional<Payment> findByBookingIdOrderByCreatedAtDesc(Long bookingId);
    Optional<Payment> findFirstByBookingIdAndPaymentStatus(Long bookingId, String status);
}
