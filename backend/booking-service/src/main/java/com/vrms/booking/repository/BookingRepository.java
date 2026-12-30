package com.vrms.booking.repository;

import com.vrms.booking.entity.Booking;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;

public interface BookingRepository extends JpaRepository<Booking, Long> {
    List<Booking> findByCustomerIdOrderByCreatedAtDesc(Long customerId);
    List<Booking> findAllByOrderByCreatedAtDesc();

    @Query("SELECT b FROM Booking b WHERE b.vehicleId = :vehicleId " +
           "AND b.bookingStatus IN ('PENDING', 'CONFIRMED') " +
           "AND b.pickupDate <= :returnDate AND b.returnDate >= :pickupDate")
    List<Booking> findOverlappingBookings(
            @Param("vehicleId") Long vehicleId,
            @Param("pickupDate") LocalDate pickupDate,
            @Param("returnDate") LocalDate returnDate);

    long countByVehicleIdAndBookingStatusIn(Long vehicleId, List<String> statuses);
    long countByBookingStatus(String status);
}
