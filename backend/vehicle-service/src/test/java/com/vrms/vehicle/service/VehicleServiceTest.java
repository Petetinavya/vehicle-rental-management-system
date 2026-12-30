package com.vrms.vehicle.service;

import com.vrms.vehicle.dto.VehicleRequest;
import com.vrms.vehicle.entity.Vehicle;
import com.vrms.vehicle.repository.VehicleRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.util.Map;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class VehicleServiceTest {

    @Mock private VehicleRepository vehicleRepository;
    @InjectMocks private VehicleService vehicleService;

    @Test
    void create_validVehicle_normalizesFieldsAndSaves() {
        VehicleRequest req = new VehicleRequest();
        req.setVehicleName("Civic Touring");
        req.setBrand("Honda");
        req.setModel("Civic");
        req.setVehicleType("sedan");
        req.setRegistrationNumber("ts-09-aa-9999");
        req.setPricePerDay(new BigDecimal("2500.00"));

        when(vehicleRepository.existsByRegistrationNumberIgnoreCase("ts-09-aa-9999")).thenReturn(false);
        when(vehicleRepository.save(any(Vehicle.class))).thenAnswer(inv -> {
            Vehicle v = inv.getArgument(0);
            v.setVehicleId(99L);
            return v;
        });

        Vehicle saved = vehicleService.create(req);
        assertEquals(99L, saved.getVehicleId());
        assertEquals("SEDAN", saved.getVehicleType());
        assertEquals("TS-09-AA-9999", saved.getRegistrationNumber());
        assertEquals("AVAILABLE", saved.getAvailabilityStatus());
    }

    @Test
    void checkAvailability_availableVehicle_returnsTrue() {
        Vehicle v = Vehicle.builder().vehicleId(1L).vehicleName("Fortuner")
                .availabilityStatus("AVAILABLE").pricePerDay(new BigDecimal("4500.00")).build();
        when(vehicleRepository.findById(1L)).thenReturn(Optional.of(v));

        Map<String, Object> result = vehicleService.checkAvailability(1L);
        assertEquals(true, result.get("available"));
    }

    @Test
    void getById_missingVehicle_throwsNotFound() {
        when(vehicleRepository.findById(999L)).thenReturn(Optional.empty());
        ResponseStatusException ex = assertThrows(ResponseStatusException.class, () -> vehicleService.getById(999L));
        assertEquals(404, ex.getStatusCode().value());
    }
}
