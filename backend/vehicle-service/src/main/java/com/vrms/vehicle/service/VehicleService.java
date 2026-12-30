package com.vrms.vehicle.service;

import com.vrms.vehicle.dto.VehicleRequest;
import com.vrms.vehicle.entity.Vehicle;
import com.vrms.vehicle.repository.VehicleRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.util.Comparator;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class VehicleService {

    private final VehicleRepository vehicleRepository;

    public List<Vehicle> getAll() {
        return vehicleRepository.findAllByOrderByCreatedAtDesc();
    }

    public Vehicle getById(Long id) {
        return vehicleRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Vehicle not found with ID: " + id));
    }

    public List<Vehicle> search(String query, String type, String status, BigDecimal minPrice, BigDecimal maxPrice, String sort) {
        String q = (query == null || query.isBlank()) ? null : query.trim();
        String t = (type == null || type.isBlank() || type.equalsIgnoreCase("ALL")) ? null : type.trim().toUpperCase();
        String s = (status == null || status.isBlank() || status.equalsIgnoreCase("ALL")) ? null : status.trim().toUpperCase();
        List<Vehicle> list = vehicleRepository.searchVehicles(q, t, s, minPrice, maxPrice);
        if ("price_asc".equalsIgnoreCase(sort)) {
            return list.stream().sorted(Comparator.comparing(Vehicle::getPricePerDay)).toList();
        } else if ("price_desc".equalsIgnoreCase(sort)) {
            return list.stream().sorted(Comparator.comparing(Vehicle::getPricePerDay).reversed()).toList();
        } else if ("name_asc".equalsIgnoreCase(sort)) {
            return list.stream().sorted(Comparator.comparing(Vehicle::getVehicleName, String.CASE_INSENSITIVE_ORDER)).toList();
        }
        return list;
    }

    public List<Vehicle> getAvailable(String type, BigDecimal maxPrice) {
        return search(null, type, "AVAILABLE", null, maxPrice, "price_asc");
    }

    public Map<String, Object> checkAvailability(Long id) {
        Vehicle v = getById(id);
        boolean available = "AVAILABLE".equalsIgnoreCase(v.getAvailabilityStatus());
        return Map.of(
                "vehicleId", v.getVehicleId(),
                "vehicleName", v.getVehicleName(),
                "availabilityStatus", v.getAvailabilityStatus(),
                "available", available,
                "pricePerDay", v.getPricePerDay()
        );
    }

    @Transactional
    public Vehicle create(VehicleRequest req) {
        if (vehicleRepository.existsByRegistrationNumberIgnoreCase(req.getRegistrationNumber().trim())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "A vehicle with this registration number already exists");
        }
        Vehicle v = Vehicle.builder()
                .vehicleName(req.getVehicleName().trim())
                .brand(req.getBrand().trim())
                .model(req.getModel().trim())
                .vehicleType(req.getVehicleType().trim().toUpperCase())
                .registrationNumber(req.getRegistrationNumber().trim().toUpperCase())
                .pricePerDay(req.getPricePerDay())
                .availabilityStatus(normalizeStatus(req.getAvailabilityStatus()))
                .imageUrl(req.getImageUrl())
                .description(req.getDescription())
                .fuelType(req.getFuelType())
                .transmission(req.getTransmission())
                .seatingCapacity(req.getSeatingCapacity())
                .modelYear(req.getModelYear())
                .build();
        return vehicleRepository.save(v);
    }

    @Transactional
    public Vehicle update(Long id, VehicleRequest req) {
        Vehicle v = getById(id);
        String newReg = req.getRegistrationNumber().trim().toUpperCase();
        if (!v.getRegistrationNumber().equalsIgnoreCase(newReg) && vehicleRepository.existsByRegistrationNumberIgnoreCase(newReg)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Registration number already in use");
        }
        v.setVehicleName(req.getVehicleName().trim());
        v.setBrand(req.getBrand().trim());
        v.setModel(req.getModel().trim());
        v.setVehicleType(req.getVehicleType().trim().toUpperCase());
        v.setRegistrationNumber(newReg);
        v.setPricePerDay(req.getPricePerDay());
        if (req.getAvailabilityStatus() != null) v.setAvailabilityStatus(normalizeStatus(req.getAvailabilityStatus()));
        v.setImageUrl(req.getImageUrl());
        v.setDescription(req.getDescription());
        if (req.getFuelType() != null) v.setFuelType(req.getFuelType());
        if (req.getTransmission() != null) v.setTransmission(req.getTransmission());
        if (req.getSeatingCapacity() != null) v.setSeatingCapacity(req.getSeatingCapacity());
        if (req.getModelYear() != null) v.setModelYear(req.getModelYear());
        return vehicleRepository.save(v);
    }

    @Transactional
    public Vehicle updateStatus(Long id, String status) {
        Vehicle v = getById(id);
        v.setAvailabilityStatus(normalizeStatus(status));
        return vehicleRepository.save(v);
    }

    @Transactional
    public void delete(Long id) {
        Vehicle v = getById(id);
        vehicleRepository.delete(v);
    }

    private String normalizeStatus(String status) {
        if (status == null || status.isBlank()) return "AVAILABLE";
        String up = status.trim().toUpperCase();
        return switch (up) {
            case "AVAILABLE", "BOOKED", "MAINTENANCE" -> up;
            default -> throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid availability status: " + status);
        };
    }
}
