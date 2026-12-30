package com.vrms.vehicle.controller;

import com.vrms.vehicle.dto.VehicleRequest;
import com.vrms.vehicle.entity.Vehicle;
import com.vrms.vehicle.service.VehicleService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/vehicles")
@RequiredArgsConstructor
@Tag(name = "Vehicles", description = "Vehicle catalog, search, availability, and admin CRUD APIs")
public class VehicleController {

    private final VehicleService vehicleService;

    @Value("${internal.service-key}")
    private String internalServiceKey;

    @GetMapping
    @Operation(summary = "View all vehicles (supports optional search/filter query params)")
    public ResponseEntity<List<Vehicle>> getAll(
            @RequestParam(required = false) String query,
            @RequestParam(required = false) String type,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) BigDecimal minPrice,
            @RequestParam(required = false) BigDecimal maxPrice,
            @RequestParam(required = false) String sort) {
        if (query != null || type != null || status != null || minPrice != null || maxPrice != null || sort != null) {
            return ResponseEntity.ok(vehicleService.search(query, type, status, minPrice, maxPrice, sort));
        }
        return ResponseEntity.ok(vehicleService.getAll());
    }

    @GetMapping("/search")
    @Operation(summary = "Search and filter vehicles by query, type, price, and status")
    public ResponseEntity<List<Vehicle>> search(
            @RequestParam(required = false) String query,
            @RequestParam(required = false) String type,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) BigDecimal minPrice,
            @RequestParam(required = false) BigDecimal maxPrice,
            @RequestParam(required = false) String sort) {
        return ResponseEntity.ok(vehicleService.search(query, type, status, minPrice, maxPrice, sort));
    }

    @GetMapping("/available")
    @Operation(summary = "List currently available vehicles")
    public ResponseEntity<List<Vehicle>> available(
            @RequestParam(required = false) String type,
            @RequestParam(required = false) BigDecimal maxPrice) {
        return ResponseEntity.ok(vehicleService.getAvailable(type, maxPrice));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get vehicle details by ID")
    public ResponseEntity<Vehicle> getById(@PathVariable Long id) {
        return ResponseEntity.ok(vehicleService.getById(id));
    }

    @GetMapping("/{id}/availability")
    @Operation(summary = "Check vehicle availability status")
    public ResponseEntity<Map<String, Object>> checkAvailability(@PathVariable Long id) {
        return ResponseEntity.ok(vehicleService.checkAvailability(id));
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Add a new vehicle (Admin only)")
    public ResponseEntity<Vehicle> create(@Valid @RequestBody VehicleRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(vehicleService.create(req));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Update vehicle details (Admin only)")
    public ResponseEntity<Vehicle> update(@PathVariable Long id, @Valid @RequestBody VehicleRequest req) {
        return ResponseEntity.ok(vehicleService.update(id, req));
    }

    @PatchMapping("/{id}/status")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Update vehicle availability status (Admin only)")
    public ResponseEntity<Vehicle> updateStatus(@PathVariable Long id, @RequestBody Map<String, String> body) {
        return ResponseEntity.ok(vehicleService.updateStatus(id, body.get("availabilityStatus")));
    }

    @PatchMapping("/internal/{id}/status")
    @Operation(hidden = true)
    public ResponseEntity<Vehicle> internalUpdateStatus(
            @PathVariable Long id,
            @RequestHeader(value = "X-Internal-Key", required = false) String key,
            @RequestBody Map<String, String> body) {
        if (key == null || !key.equals(internalServiceKey)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Invalid internal service key");
        }
        return ResponseEntity.ok(vehicleService.updateStatus(id, body.get("availabilityStatus")));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Delete a vehicle (Admin only)")
    public ResponseEntity<Map<String, String>> delete(@PathVariable Long id) {
        vehicleService.delete(id);
        return ResponseEntity.ok(Map.of("message", "Vehicle deleted successfully"));
    }

    @GetMapping("/health")
    public ResponseEntity<Map<String, Object>> health() {
        return ResponseEntity.ok(Map.of("service", "vehicle-service", "status", "UP", "timestamp", Instant.now().toString()));
    }
}
