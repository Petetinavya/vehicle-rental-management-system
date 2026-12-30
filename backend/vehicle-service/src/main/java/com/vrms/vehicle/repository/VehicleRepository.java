package com.vrms.vehicle.repository;

import com.vrms.vehicle.entity.Vehicle;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.util.List;

public interface VehicleRepository extends JpaRepository<Vehicle, Long> {
    boolean existsByRegistrationNumberIgnoreCase(String registrationNumber);

    List<Vehicle> findAllByOrderByCreatedAtDesc();

    @Query("SELECT v FROM Vehicle v WHERE " +
           "(:query IS NULL OR LOWER(v.vehicleName) LIKE LOWER(CONCAT('%', :query, '%')) " +
           " OR LOWER(v.brand) LIKE LOWER(CONCAT('%', :query, '%')) " +
           " OR LOWER(v.model) LIKE LOWER(CONCAT('%', :query, '%'))) AND " +
           "(:type IS NULL OR UPPER(v.vehicleType) = UPPER(:type)) AND " +
           "(:status IS NULL OR UPPER(v.availabilityStatus) = UPPER(:status)) AND " +
           "(:minPrice IS NULL OR v.pricePerDay >= :minPrice) AND " +
           "(:maxPrice IS NULL OR v.pricePerDay <= :maxPrice) " +
           "ORDER BY v.vehicleId DESC")
    List<Vehicle> searchVehicles(
            @Param("query") String query,
            @Param("type") String type,
            @Param("status") String status,
            @Param("minPrice") BigDecimal minPrice,
            @Param("maxPrice") BigDecimal maxPrice);
}
