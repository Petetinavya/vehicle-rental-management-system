package com.vrms.vehicle.dto;

import jakarta.validation.constraints.*;
import lombok.Data;

import java.math.BigDecimal;

@Data
public class VehicleRequest {
    @NotBlank(message = "Vehicle name is required")
    @Size(max = 120)
    private String vehicleName;

    @NotBlank(message = "Brand is required")
    @Size(max = 80)
    private String brand;

    @NotBlank(message = "Model is required")
    @Size(max = 80)
    private String model;

    @NotBlank(message = "Vehicle type is required")
    private String vehicleType;

    @NotBlank(message = "Registration number is required")
    @Size(max = 40)
    private String registrationNumber;

    @NotNull(message = "Price per day is required")
    @DecimalMin(value = "1.00", message = "Price per day must be positive")
    private BigDecimal pricePerDay;

    private String availabilityStatus = "AVAILABLE";
    private String imageUrl;
    private String description;
    private String fuelType = "Petrol";
    private String transmission = "Automatic";
    @Min(1) @Max(20)
    private Integer seatingCapacity = 5;
    @Min(1990) @Max(2030)
    private Integer modelYear = 2024;
}
