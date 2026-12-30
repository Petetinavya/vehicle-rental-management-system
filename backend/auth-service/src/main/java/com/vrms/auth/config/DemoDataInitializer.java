package com.vrms.auth.config;

import com.vrms.auth.entity.Role;
import com.vrms.auth.entity.User;
import com.vrms.auth.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

/**
 * Seeds default demo accounts on first boot when the users table is empty.
 * Override passwords with DEMO_ADMIN_PASSWORD / DEMO_CUSTOMER_PASSWORD env vars.
 */
@Component
@RequiredArgsConstructor
@Slf4j
public class DemoDataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${demo.admin.password:Admin@123}")
    private String adminPassword;

    @Value("${demo.customer.password:Customer@123}")
    private String customerPassword;

    @Override
    public void run(String... args) {
        if (userRepository.count() == 0) {
            log.info("Seeding default demo accounts into users table...");
            userRepository.save(User.builder()
                    .fullName("System Administrator")
                    .email("admin@driveease.com")
                    .password(passwordEncoder.encode(adminPassword))
                    .phone("+91-9000000001")
                    .address("DriveEase HQ, Hyderabad")
                    .licenseNumber("ADMIN-0001")
                    .role(Role.ADMIN)
                    .active(true)
                    .build());

            userRepository.save(User.builder()
                    .fullName("Aarav Sharma")
                    .email("aarav@example.com")
                    .password(passwordEncoder.encode(customerPassword))
                    .phone("+91-9876543210")
                    .address("42 Jubilee Hills, Hyderabad")
                    .licenseNumber("TS09-2021-445566")
                    .role(Role.CUSTOMER)
                    .active(true)
                    .build());

            userRepository.save(User.builder()
                    .fullName("Priya Nair")
                    .email("priya@example.com")
                    .password(passwordEncoder.encode(customerPassword))
                    .phone("+91-9876543211")
                    .address("18 Indiranagar, Bengaluru")
                    .licenseNumber("KA01-2020-778899")
                    .role(Role.CUSTOMER)
                    .active(true)
                    .build());

            userRepository.save(User.builder()
                    .fullName("Rohan Verma")
                    .email("rohan@example.com")
                    .password(passwordEncoder.encode(customerPassword))
                    .phone("+91-9876543212")
                    .address("77 Banjara Hills, Hyderabad")
                    .licenseNumber("TS09-2022-112233")
                    .role(Role.CUSTOMER)
                    .active(true)
                    .build());

            log.info("Seeded 1 ADMIN and 3 CUSTOMER demo accounts.");
        }
    }
}
