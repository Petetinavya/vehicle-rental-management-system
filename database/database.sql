-- =====================================================================
-- Vehicle Rental Management System (VRMS)
-- MySQL 8.0 Database Schema & Sample Seed Data
-- Database: vehicle_rental_db
--
-- Demo Accounts (passwords hashed with BCrypt cost 10):
--   Admin    : admin@driveease.com    (set password via DataInitializer or DB update)
--   Customer : aarav@example.com
--   Customer : priya@example.com
--   Customer : rohan@example.com
-- Note: For security, default demo passwords are documented in README.md
--       and can be overridden using DEMO_ADMIN_PASSWORD / DEMO_CUSTOMER_PASSWORD
--       environment variables on first startup.
-- =====================================================================

CREATE DATABASE IF NOT EXISTS vehicle_rental_db
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

USE vehicle_rental_db;

-- Drop in FK-safe order for clean re-initialization
DROP TABLE IF EXISTS feedback;
DROP TABLE IF EXISTS notifications;
DROP TABLE IF EXISTS payments;
DROP TABLE IF EXISTS bookings;
DROP TABLE IF EXISTS revoked_tokens;
DROP TABLE IF EXISTS vehicles;
DROP TABLE IF EXISTS users;

-- ---------------------------------------------------------------------
-- 1. USERS TABLE
-- ---------------------------------------------------------------------
CREATE TABLE users (
    user_id        BIGINT AUTO_INCREMENT PRIMARY KEY,
    full_name      VARCHAR(100) NOT NULL,
    email          VARCHAR(150) NOT NULL UNIQUE,
    password       VARCHAR(255) NOT NULL,
    phone          VARCHAR(20),
    address        VARCHAR(255),
    license_number VARCHAR(50),
    role           ENUM('ADMIN', 'CUSTOMER') NOT NULL DEFAULT 'CUSTOMER',
    active         BOOLEAN NOT NULL DEFAULT TRUE,
    created_at     DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at     DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_users_role (role),
    INDEX idx_users_email (email)
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------
-- 2. REVOKED TOKENS TABLE (JWT Logout / Invalidation Strategy)
-- ---------------------------------------------------------------------
CREATE TABLE revoked_tokens (
    token_id   BIGINT AUTO_INCREMENT PRIMARY KEY,
    token_hash VARCHAR(64) NOT NULL UNIQUE,
    expires_at DATETIME NOT NULL,
    revoked_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_revoked_expires (expires_at)
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------
-- 3. VEHICLES TABLE
-- ---------------------------------------------------------------------
CREATE TABLE vehicles (
    vehicle_id          BIGINT AUTO_INCREMENT PRIMARY KEY,
    vehicle_name        VARCHAR(120) NOT NULL,
    brand               VARCHAR(80)  NOT NULL,
    model               VARCHAR(80)  NOT NULL,
    vehicle_type        ENUM('SUV', 'SEDAN', 'HATCHBACK', 'LUXURY', 'ELECTRIC', 'BIKE', 'VAN') NOT NULL,
    registration_number VARCHAR(40)  NOT NULL UNIQUE,
    price_per_day       DECIMAL(10, 2) NOT NULL,
    availability_status ENUM('AVAILABLE', 'BOOKED', 'MAINTENANCE') NOT NULL DEFAULT 'AVAILABLE',
    image_url           VARCHAR(500),
    description         TEXT,
    fuel_type           VARCHAR(30) DEFAULT 'Petrol',
    transmission        VARCHAR(30) DEFAULT 'Automatic',
    seating_capacity    INT DEFAULT 5,
    model_year          INT DEFAULT 2024,
    created_at          DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at          DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_vehicles_type (vehicle_type),
    INDEX idx_vehicles_status (availability_status),
    INDEX idx_vehicles_price (price_per_day),
    CONSTRAINT chk_price_positive CHECK (price_per_day > 0),
    CONSTRAINT chk_seats_positive CHECK (seating_capacity > 0)
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------
-- 4. BOOKINGS TABLE
-- ---------------------------------------------------------------------
CREATE TABLE bookings (
    booking_id             BIGINT AUTO_INCREMENT PRIMARY KEY,
    customer_id            BIGINT NOT NULL,
    vehicle_id             BIGINT NOT NULL,
    pickup_date            DATE NOT NULL,
    return_date            DATE NOT NULL,
    total_days             INT NOT NULL,
    price_per_day_snapshot DECIMAL(10, 2) NOT NULL,
    total_amount           DECIMAL(10, 2) NOT NULL,
    booking_status         ENUM('PENDING', 'CONFIRMED', 'CANCELLED', 'COMPLETED') NOT NULL DEFAULT 'PENDING',
    pickup_location        VARCHAR(200) DEFAULT 'Main City Hub',
    notes                  VARCHAR(500),
    created_at             DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at             DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_bookings_customer FOREIGN KEY (customer_id) REFERENCES users(user_id) ON DELETE CASCADE,
    CONSTRAINT fk_bookings_vehicle  FOREIGN KEY (vehicle_id)  REFERENCES vehicles(vehicle_id) ON DELETE RESTRICT,
    CONSTRAINT chk_booking_dates CHECK (return_date >= pickup_date),
    CONSTRAINT chk_total_days CHECK (total_days >= 1),
    INDEX idx_bookings_customer (customer_id),
    INDEX idx_bookings_vehicle (vehicle_id),
    INDEX idx_bookings_status (booking_status),
    INDEX idx_bookings_dates (pickup_date, return_date)
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------
-- 5. PAYMENTS TABLE (Simulated Payment Records)
-- ---------------------------------------------------------------------
CREATE TABLE payments (
    payment_id      BIGINT AUTO_INCREMENT PRIMARY KEY,
    booking_id      BIGINT NOT NULL,
    customer_id     BIGINT NOT NULL,
    amount          DECIMAL(10, 2) NOT NULL,
    payment_method  ENUM('CARD', 'UPI', 'NET_BANKING', 'WALLET') NOT NULL DEFAULT 'CARD',
    payment_status  ENUM('PENDING', 'PAID', 'FAILED', 'REFUNDED') NOT NULL DEFAULT 'PENDING',
    transaction_ref VARCHAR(80) NOT NULL UNIQUE,
    invoice_number  VARCHAR(80) NOT NULL UNIQUE,
    card_last4      VARCHAR(4),
    payment_notes   VARCHAR(255),
    simulated       BOOLEAN NOT NULL DEFAULT TRUE,
    paid_at         DATETIME,
    created_at      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_payments_booking  FOREIGN KEY (booking_id)  REFERENCES bookings(booking_id) ON DELETE CASCADE,
    CONSTRAINT fk_payments_customer FOREIGN KEY (customer_id) REFERENCES users(user_id) ON DELETE CASCADE,
    INDEX idx_payments_booking (booking_id),
    INDEX idx_payments_customer (customer_id),
    INDEX idx_payments_status (payment_status)
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------
-- 6. NOTIFICATIONS TABLE
-- ---------------------------------------------------------------------
CREATE TABLE notifications (
    notification_id  BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id          BIGINT NOT NULL,
    booking_id       BIGINT,
    event_type       ENUM('BOOKING_CREATED', 'PAYMENT_COMPLETED', 'BOOKING_CANCELLED', 'VEHICLE_RETURNED') NOT NULL,
    title            VARCHAR(150) NOT NULL,
    message          TEXT NOT NULL,
    delivery_channel VARCHAR(30) NOT NULL DEFAULT 'KAFKA',
    is_read          BOOLEAN NOT NULL DEFAULT FALSE,
    created_at       DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_notifications_user FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
    INDEX idx_notifications_user (user_id),
    INDEX idx_notifications_read (is_read)
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------
-- 7. FEEDBACK TABLE
-- ---------------------------------------------------------------------
CREATE TABLE feedback (
    feedback_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id     BIGINT NOT NULL,
    vehicle_id  BIGINT NOT NULL,
    booking_id  BIGINT,
    rating      INT NOT NULL,
    comment     TEXT NOT NULL,
    created_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_feedback_user    FOREIGN KEY (user_id)    REFERENCES users(user_id) ON DELETE CASCADE,
    CONSTRAINT fk_feedback_vehicle FOREIGN KEY (vehicle_id) REFERENCES vehicles(vehicle_id) ON DELETE CASCADE,
    CONSTRAINT chk_rating_range CHECK (rating BETWEEN 1 AND 5),
    INDEX idx_feedback_vehicle (vehicle_id),
    INDEX idx_feedback_user (user_id)
) ENGINE=InnoDB;

-- =====================================================================
-- SAMPLE SEED DATA
-- =====================================================================

-- Note: Placeholder BCrypt hash below is replaced automatically on first
-- AuthService boot via DataInitializer if using the default dev setup.
-- Or insert your own BCrypt-encoded hashes generated via Spring Security.
INSERT INTO users (user_id, full_name, email, password, phone, address, license_number, role, active) VALUES
(1, 'System Administrator', 'admin@driveease.com', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', '+91-9000000001', 'DriveEase HQ, Hyderabad', 'ADMIN-0001', 'ADMIN', TRUE),
(2, 'Aarav Sharma',         'aarav@example.com',   '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', '+91-9876543210', '42 Jubilee Hills, Hyderabad', 'TS09-2021-445566', 'CUSTOMER', TRUE),
(3, 'Priya Nair',           'priya@example.com',   '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', '+91-9876543211', '18 Indiranagar, Bengaluru',   'KA01-2020-778899', 'CUSTOMER', TRUE),
(4, 'Rohan Verma',          'rohan@example.com',   '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', '+91-9876543212', '77 Banjara Hills, Hyderabad', 'TS09-2022-112233', 'CUSTOMER', TRUE);

INSERT INTO vehicles (
    vehicle_id, vehicle_name, brand, model, vehicle_type, registration_number,
    price_per_day, availability_status, image_url, description,
    fuel_type, transmission, seating_capacity, model_year
) VALUES
(1,  'Toyota Fortuner Legender', 'Toyota',       'Fortuner',     'SUV',       'TS-09-EV-1001', 4500.00, 'AVAILABLE',   'https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?auto=format&fit=crop&w=1000&q=80', 'Commanding full-size SUV with 4x4 capability, plush leather cabin, and ample luggage space for highway road trips.', 'Diesel', 'Automatic', 7, 2024),
(2,  'Hyundai Creta SX(O)',      'Hyundai',      'Creta',        'SUV',       'TS-09-EV-1002', 2600.00, 'AVAILABLE',   'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=1000&q=80', 'Versatile compact SUV featuring panoramic sunroof, ventilated seats, ADAS safety suite, and smooth city handling.', 'Petrol', 'Automatic', 5, 2024),
(3,  'Honda City e:HEV',         'Honda',        'City',         'SEDAN',     'KA-01-EV-1003', 2400.00, 'AVAILABLE',   'https://images.unsplash.com/photo-1555215695-3004980ad54e?auto=format&fit=crop&w=1000&q=80', 'Refined hybrid executive sedan delivering remarkable mileage, whisper-quiet cabin, and generous rear legroom.', 'Hybrid', 'Automatic', 5, 2024),
(4,  'Tesla Model 3 Long Range', 'Tesla',        'Model 3',      'ELECTRIC',  'TS-09-EL-1004', 5200.00, 'AVAILABLE',   'https://images.unsplash.com/photo-1560958089-b8a1929cea89?auto=format&fit=crop&w=1000&q=80', 'All-electric performance sedan with 500+ km range, minimalist glass roof cockpit, and Autopilot convenience.', 'Electric', 'Automatic', 5, 2025),
(5,  'BMW 5 Series 530i',        'BMW',          '530i M Sport', 'LUXURY',    'KA-01-LX-1005', 8500.00, 'AVAILABLE',   'https://images.unsplash.com/photo-1523983388277-336a66bf9bcd?auto=format&fit=crop&w=1000&q=80', 'Executive luxury saloon blending dynamic German engineering, ambient lighting, and Harman Kardon surround sound.', 'Petrol', 'Automatic', 5, 2024),
(6,  'Mercedes-Benz GLC 300',    'Mercedes-Benz','GLC 300',      'LUXURY',    'TS-09-LX-1006', 9200.00, 'BOOKED',      'https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?auto=format&fit=crop&w=1000&q=80', 'First-class luxury SUV featuring MBUX dual-screen infotainment, air suspension, and Burmester audio experience.', 'Petrol', 'Automatic', 5, 2025),
(7,  'Maruti Suzuki Swift ZXi',  'Maruti Suzuki','Swift',        'HATCHBACK', 'TS-09-HB-1007', 1200.00, 'AVAILABLE',   'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=1000&q=80', 'Nimble and economical city hatchback ideal for daily commutes, easy parking, and budget-friendly weekend drives.', 'Petrol', 'Manual', 5, 2024),
(8,  'Tata Nexon EV Empowered',  'Tata',         'Nexon EV',     'ELECTRIC',  'TS-09-EL-1008', 2200.00, 'AVAILABLE',   'https://images.unsplash.com/photo-1593941707882-a5bba14938c7?auto=format&fit=crop&w=1000&q=80', 'Zero-emission electric SUV with fast DC charging, connected car tech, and a 5-star Global NCAP safety rating.', 'Electric', 'Automatic', 5, 2024),
(9,  'Skoda Slavia Style',       'Skoda',        'Slavia',       'SEDAN',     'TS-09-SD-1009', 2300.00, 'AVAILABLE',   'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1000&q=80', 'Turbocharged European sedan with crisp handling, generous boot capacity, and premium two-tone interior trim.', 'Petrol', 'Automatic', 5, 2024),
(10, 'Royal Enfield Interceptor','Royal Enfield','Interceptor 650','BIKE',     'KA-01-BK-1010', 1100.00, 'AVAILABLE',   'https://images.unsplash.com/photo-1558981806-ec527fa84c39?auto=format&fit=crop&w=1000&q=80', 'Classic twin-cylinder cruiser engineered for scenic weekend rides, effortless torque, and timeless roadster style.', 'Petrol', 'Manual', 2, 2024),
(11, 'Toyota Innova Hycross',    'Toyota',       'Innova Hycross','VAN',       'TS-09-VN-1011', 3800.00, 'AVAILABLE',   'https://images.unsplash.com/photo-1544636331-e26879cd4d9b?auto=format&fit=crop&w=1000&q=80', 'Spacious family MPV with ottoman captain seats, hybrid efficiency, and tri-zone climate control for long tours.', 'Hybrid', 'Automatic', 7, 2024),
(12, 'Volkswagen Polo GT',       'Volkswagen',   'Polo GT',      'HATCHBACK', 'TS-09-HB-1012', 1600.00, 'MAINTENANCE', 'https://images.unsplash.com/photo-1541899481282-d53bffe3c35d?auto=format&fit=crop&w=1000&q=80', 'Sporty hot hatchback with razor-sharp steering and solid German build quality. Currently undergoing routine service.', 'Petrol', 'Automatic', 5, 2023);

INSERT INTO bookings (
    booking_id, customer_id, vehicle_id, pickup_date, return_date,
    total_days, price_per_day_snapshot, total_amount, booking_status, pickup_location, notes
) VALUES
(1, 2, 1, DATE_SUB(CURDATE(), INTERVAL 15 DAY), DATE_SUB(CURDATE(), INTERVAL 12 DAY), 4, 4500.00, 18000.00, 'COMPLETED', 'Hyderabad Airport Hub', 'Family road trip to Araku Valley'),
(2, 3, 4, DATE_SUB(CURDATE(), INTERVAL 10 DAY), DATE_SUB(CURDATE(), INTERVAL 8 DAY),  3, 5200.00, 15600.00, 'COMPLETED', 'Bengaluru MG Road Hub', 'Corporate client visits'),
(3, 2, 6, DATE_ADD(CURDATE(), INTERVAL 1 DAY),  DATE_ADD(CURDATE(), INTERVAL 4 DAY),  4, 9200.00, 36800.00, 'CONFIRMED', 'Jubilee Hills Station', 'Weekend executive getaway'),
(4, 4, 3, DATE_ADD(CURDATE(), INTERVAL 5 DAY),  DATE_ADD(CURDATE(), INTERVAL 7 DAY),  3, 2400.00, 7200.00,  'PENDING',   'Gachibowli Tech Hub',   'Airport pickup and business meetings'),
(5, 3, 7, DATE_SUB(CURDATE(), INTERVAL 20 DAY), DATE_SUB(CURDATE(), INTERVAL 19 DAY), 2, 1200.00, 2400.00,  'CANCELLED', 'Indiranagar Hub',       'Plans rescheduled');

INSERT INTO payments (
    payment_id, booking_id, customer_id, amount, payment_method, payment_status,
    transaction_ref, invoice_number, card_last4, payment_notes, simulated, paid_at
) VALUES
(1, 1, 2, 18000.00, 'CARD',        'PAID',     'SIM-TXN-2026-0001', 'INV-VRMS-2026-0001', '4242', 'Simulated Visa card payment', TRUE, DATE_SUB(NOW(), INTERVAL 15 DAY)),
(2, 2, 3, 15600.00, 'UPI',         'PAID',     'SIM-TXN-2026-0002', 'INV-VRMS-2026-0002', NULL,   'Simulated UPI payment',       TRUE, DATE_SUB(NOW(), INTERVAL 10 DAY)),
(3, 3, 2, 36800.00, 'NET_BANKING', 'PAID',     'SIM-TXN-2026-0003', 'INV-VRMS-2026-0003', NULL,   'Simulated NetBanking payment',TRUE, DATE_SUB(NOW(), INTERVAL 1 DAY)),
(4, 5, 3, 2400.00,  'CARD',        'REFUNDED', 'SIM-TXN-2026-0004', 'INV-VRMS-2026-0004', '8811', 'Refunded on cancellation',    TRUE, DATE_SUB(NOW(), INTERVAL 20 DAY));

INSERT INTO notifications (user_id, booking_id, event_type, title, message, delivery_channel, is_read) VALUES
(2, 1, 'VEHICLE_RETURNED',  'Vehicle Returned Successfully', 'Your Toyota Fortuner Legender (Booking #1) has been returned. Thank you for riding with DriveEase!', 'KAFKA', TRUE),
(2, 3, 'BOOKING_CREATED',   'Booking Created (#3)',          'Your booking for Mercedes-Benz GLC 300 is created. Complete simulated payment to lock your dates.', 'KAFKA', TRUE),
(2, 3, 'PAYMENT_COMPLETED', 'Payment Confirmed (#3)',        'Simulated payment of INR 36,800.00 received. Invoice INV-VRMS-2026-0003 is ready.', 'KAFKA', FALSE),
(3, 2, 'PAYMENT_COMPLETED', 'Payment Confirmed (#2)',        'Simulated payment of INR 15,600.00 received for Tesla Model 3 Long Range.', 'KAFKA', TRUE),
(3, 5, 'BOOKING_CANCELLED', 'Booking Cancelled (#5)',        'Your booking #5 for Maruti Suzuki Swift ZXi has been cancelled and refund recorded.', 'KAFKA', FALSE);

INSERT INTO feedback (user_id, vehicle_id, booking_id, rating, comment) VALUES
(2, 1, 1, 5, 'Spotless Fortuner and super smooth highway comfort. Pickup at the airport took less than five minutes!'),
(3, 4, 2, 5, 'Driving the Tesla Model 3 was unforgettable. Full charge at pickup and seamless booking experience.'),
(4, 3, NULL, 4, 'Honda City Hybrid gave awesome mileage in city traffic and very spacious back seat.'),
(2, 2, NULL, 5, 'Creta SX(O) felt brand new with crisp AC and great sunroof for our weekend getaway.'),
(3, 5, NULL, 5, 'BMW 530i turned heads at our corporate event. Worth every rupee for a special occasion!'),
(4, 10, NULL, 4, 'Royal Enfield Interceptor 650 sounded phenomenal on the Nandi Hills morning ride.');
