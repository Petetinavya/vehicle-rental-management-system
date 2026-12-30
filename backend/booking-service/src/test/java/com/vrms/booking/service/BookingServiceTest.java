package com.vrms.booking.service;

import com.vrms.booking.dto.CreateBookingRequest;
import com.vrms.booking.entity.Booking;
import com.vrms.booking.event.RentalEventPublisher;
import com.vrms.booking.repository.BookingRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class BookingServiceTest {

    @Mock private BookingRepository bookingRepository;
    @Mock private RentalEventPublisher eventPublisher;
    @InjectMocks private BookingService bookingService;

    @Test
    void createBooking_pastDate_throwsBadRequest() {
        CreateBookingRequest req = new CreateBookingRequest();
        req.setVehicleId(1L);
        req.setPickupDate(LocalDate.now().minusDays(2));
        req.setReturnDate(LocalDate.now().plusDays(1));

        ResponseStatusException ex = assertThrows(ResponseStatusException.class, () -> bookingService.createBooking(1L, req));
        assertEquals(400, ex.getStatusCode().value());
    }

    @Test
    void createBooking_returnBeforePickup_throwsBadRequest() {
        CreateBookingRequest req = new CreateBookingRequest();
        req.setVehicleId(1L);
        req.setPickupDate(LocalDate.now().plusDays(5));
        req.setReturnDate(LocalDate.now().plusDays(2));

        ResponseStatusException ex = assertThrows(ResponseStatusException.class, () -> bookingService.createBooking(1L, req));
        assertEquals(400, ex.getStatusCode().value());
    }

    @Test
    void cancelBooking_ownerCancels_publishesEvent() {
        Booking b = Booking.builder().bookingId(7L).customerId(2L).vehicleId(3L)
                .totalAmount(new BigDecimal("5000.00")).bookingStatus("PENDING").build();
        when(bookingRepository.findById(7L)).thenReturn(Optional.of(b));
        when(bookingRepository.save(any(Booking.class))).thenAnswer(inv -> inv.getArgument(0));
        when(bookingRepository.countByVehicleIdAndBookingStatusIn(eq(3L), any())).thenReturn(0L);

        Booking cancelled = bookingService.cancelBooking(7L, 2L, false);
        assertEquals("CANCELLED", cancelled.getBookingStatus());
        verify(eventPublisher).publish(eq(RentalEventPublisher.TOPIC_BOOKING_CANCELLED), any());
    }

    @Test
    void cancelBooking_wrongCustomer_throwsForbidden() {
        Booking b = Booking.builder().bookingId(8L).customerId(2L).vehicleId(3L).bookingStatus("PENDING").build();
        when(bookingRepository.findById(8L)).thenReturn(Optional.of(b));

        ResponseStatusException ex = assertThrows(ResponseStatusException.class, () -> bookingService.cancelBooking(8L, 99L, false));
        assertEquals(403, ex.getStatusCode().value());
    }
}
