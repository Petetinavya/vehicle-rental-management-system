package com.vrms.vehicle.config;

import com.vrms.vehicle.entity.Vehicle;
import com.vrms.vehicle.repository.VehicleRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.util.List;

@Component
@RequiredArgsConstructor
@Slf4j
public class VehicleDataInitializer implements CommandLineRunner {

    private final VehicleRepository vehicleRepository;

    @Override
    public void run(String... args) {
        if (vehicleRepository.count() > 0) return;

        log.info("Seeding 12 sample fleet vehicles...");
        vehicleRepository.saveAll(List.of(
            v("Toyota Fortuner Legender", "Toyota", "Fortuner", "SUV", "TS-09-EV-1001", "4500.00", "AVAILABLE",
              "https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?auto=format&fit=crop&w=1000&q=80",
              "Commanding full-size SUV with 4x4 capability, plush leather cabin, and ample luggage space for highway road trips.",
              "Diesel", "Automatic", 7, 2024),
            v("Hyundai Creta SX(O)", "Hyundai", "Creta", "SUV", "TS-09-EV-1002", "2600.00", "AVAILABLE",
              "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=1000&q=80",
              "Versatile compact SUV featuring panoramic sunroof, ventilated seats, ADAS safety suite, and smooth city handling.",
              "Petrol", "Automatic", 5, 2024),
            v("Honda City e:HEV", "Honda", "City", "SEDAN", "KA-01-EV-1003", "2400.00", "AVAILABLE",
              "https://images.unsplash.com/photo-1555215695-3004980ad54e?auto=format&fit=crop&w=1000&q=80",
              "Refined hybrid executive sedan delivering remarkable mileage, whisper-quiet cabin, and generous rear legroom.",
              "Hybrid", "Automatic", 5, 2024),
            v("Tesla Model 3 Long Range", "Tesla", "Model 3", "ELECTRIC", "TS-09-EL-1004", "5200.00", "AVAILABLE",
              "https://images.unsplash.com/photo-1560958089-b8a1929cea89?auto=format&fit=crop&w=1000&q=80",
              "All-electric performance sedan with 500+ km range, minimalist glass roof cockpit, and Autopilot convenience.",
              "Electric", "Automatic", 5, 2025),
            v("BMW 5 Series 530i", "BMW", "530i M Sport", "LUXURY", "KA-01-LX-1005", "8500.00", "AVAILABLE",
              "https://images.unsplash.com/photo-1523983388277-336a66bf9bcd?auto=format&fit=crop&w=1000&q=80",
              "Executive luxury saloon blending dynamic German engineering, ambient lighting, and Harman Kardon surround sound.",
              "Petrol", "Automatic", 5, 2024),
            v("Mercedes-Benz GLC 300", "Mercedes-Benz", "GLC 300", "LUXURY", "TS-09-LX-1006", "9200.00", "AVAILABLE",
              "https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?auto=format&fit=crop&w=1000&q=80",
              "First-class luxury SUV featuring MBUX dual-screen infotainment, air suspension, and Burmester audio experience.",
              "Petrol", "Automatic", 5, 2025),
            v("Maruti Suzuki Swift ZXi", "Maruti Suzuki", "Swift", "HATCHBACK", "TS-09-HB-1007", "1200.00", "AVAILABLE",
              "https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=1000&q=80",
              "Nimble and economical city hatchback ideal for daily commutes, easy parking, and budget-friendly weekend drives.",
              "Petrol", "Manual", 5, 2024),
            v("Tata Nexon EV Empowered", "Tata", "Nexon EV", "ELECTRIC", "TS-09-EL-1008", "2200.00", "AVAILABLE",
              "https://images.unsplash.com/photo-1593941707882-a5bba14938c7?auto=format&fit=crop&w=1000&q=80",
              "Zero-emission electric SUV with fast DC charging, connected car tech, and a 5-star Global NCAP safety rating.",
              "Electric", "Automatic", 5, 2024),
            v("Skoda Slavia Style", "Skoda", "Slavia", "SEDAN", "TS-09-SD-1009", "2300.00", "AVAILABLE",
              "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1000&q=80",
              "Turbocharged European sedan with crisp handling, generous boot capacity, and premium two-tone interior trim.",
              "Petrol", "Automatic", 5, 2024),
            v("Royal Enfield Interceptor", "Royal Enfield", "Interceptor 650", "BIKE", "KA-01-BK-1010", "1100.00", "AVAILABLE",
              "https://images.unsplash.com/photo-1558981806-ec527fa84c39?auto=format&fit=crop&w=1000&q=80",
              "Classic twin-cylinder cruiser engineered for scenic weekend rides, effortless torque, and timeless roadster style.",
              "Petrol", "Manual", 2, 2024),
            v("Toyota Innova Hycross", "Toyota", "Innova Hycross", "VAN", "TS-09-VN-1011", "3800.00", "AVAILABLE",
              "https://images.unsplash.com/photo-1544636331-e26879cd4d9b?auto=format&fit=crop&w=1000&q=80",
              "Spacious family MPV with ottoman captain seats, hybrid efficiency, and tri-zone climate control for long tours.",
              "Hybrid", "Automatic", 7, 2024),
            v("Volkswagen Polo GT", "Volkswagen", "Polo GT", "HATCHBACK", "TS-09-HB-1012", "1600.00", "MAINTENANCE",
              "https://images.unsplash.com/photo-1541899481282-d53bffe3c35d?auto=format&fit=crop&w=1000&q=80",
              "Sporty hot hatchback with razor-sharp steering and solid German build quality. Currently undergoing routine service.",
              "Petrol", "Automatic", 5, 2023)
        ));
    }

    private Vehicle v(String name, String brand, String model, String type, String reg, String price, String status,
                      String img, String desc, String fuel, String trans, int seats, int year) {
        return Vehicle.builder()
                .vehicleName(name).brand(brand).model(model).vehicleType(type)
                .registrationNumber(reg).pricePerDay(new BigDecimal(price))
                .availabilityStatus(status).imageUrl(img).description(desc)
                .fuelType(fuel).transmission(trans).seatingCapacity(seats).modelYear(year)
                .build();
    }
}
