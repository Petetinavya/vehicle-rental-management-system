# College Capstone Project Report
## Vehicle Rental Management System (DriveEase)

---

### 1. Abstract
The **Vehicle Rental Management System (DriveEase)** is a full-stack, microservices-based web application designed to digitize and streamline vehicle fleet discovery, booking management, simulated payment invoicing, and event-driven customer notifications. Built using **React (Vite + Tailwind CSS)** on the frontend and **8 Spring Boot 3.3.5 microservices** orchestrated via **Eureka Service Discovery**, **Spring Cloud API Gateway**, **Apache Kafka**, **Spring Security + JWT**, and **MySQL 8.0**, the platform demonstrates enterprise-grade separation of concerns, security, scalability, and user experience.

### 2. Problem Statement
Traditional vehicle rental operations rely on manual booking registers, phone inquiries, error-prone availability checks, and delayed payment receipts. These limitations lead to double bookings, poor visibility into fleet utilization, lack of self-service customer portals, and weak audit trails.

### 3. Objectives
1. Provide a responsive, intuitive web application for both **Customers** and **Administrators** across 16 dedicated pages.
2. Decompose the backend into cohesive **Spring Boot microservices** with centralized routing via **Spring Cloud API Gateway** and service discovery via **Eureka**.
3. Enforce strong authentication and role-based authorization using **BCrypt**, **JWT**, and server-side **token revocation** on logout.
4. Guarantee accurate booking operations with **date overlap prevention**, automatic **inclusive rental day pricing**, and vehicle availability synchronization.
5. Implement asynchronous **Apache Kafka** event streaming across booking, payment, cancellation, and return workflows.
6. Provide clearly labelled **simulated payment processing** with itemized GST invoice generation.
7. Deliver comprehensive unit tests (**JUnit 5 + Mockito**), **Swagger/OpenAPI** documentation, a **Postman collection**, and complete setup guides.

### 4. Technology Stack
- **Frontend:** React 18, Vite 5, Tailwind CSS 3, Axios, React Router v6, Recharts, Lucide React
- **Backend:** Java 17, Spring Boot 3.3.5, Spring Cloud 2023.0.3 (Gateway, Netflix Eureka), Spring Security, Spring Data JPA, Hibernate, Bean Validation, Maven
- **Messaging:** Apache Kafka (`spring-kafka`) with JSON event serialization and resilient HTTP fallback
- **Security:** JJWT 0.12.6 (HMAC-SHA), BCrypt cost-10 password hashing, SHA-256 token revocation table
- **Database:** MySQL 8.0 (`vehicle_rental_db`) + H2 MySQL-mode `local` profile for zero-setup demos
- **Testing & Docs:** JUnit 5, Mockito, SpringDoc OpenAPI / Swagger UI, Postman v2.1

### 5. System Modules
1. **Eureka Server (`8761`):** Dynamic service registration and discovery.
2. **API Gateway (`8090`):** Single entry point, CORS handling, JWT edge verification, header forwarding.
3. **AuthService (`8081`):** Customer registration, login, logout (revocation), token validation.
4. **UserService (`8082`):** Customer profile CRUD, admin customer lifecycle controls, feedback & ratings API.
5. **VehicleService (`8083`):** Fleet CRUD, search/filter by type, price, status, and sorting.
6. **BookingService (`8084`):** Reservation creation, date overlap checks, price calculation, confirm/cancel/return lifecycle, KPI statistics, Kafka event producer.
7. **PaymentService (`8085`):** Simulated checkout (Card/UPI/Net Banking/Wallet), invoice generation with 18% GST breakdown, refunds, Kafka event producer.
8. **NotificationService (`8086`):** Kafka consumer listening to 4 topics (`booking-created`, `payment-completed`, `booking-cancelled`, `vehicle-returned`) + REST inbox API.

### 6. Frontend Pages (16 Pages)
1. Home Page (`/`)
2. Login Page (`/login`)
3. Customer Registration Page (`/register`)
4. Admin Dashboard (`/admin/dashboard`)
5. Customer Dashboard (`/customer/dashboard`)
6. Vehicle Listing Page (`/vehicles`)
7. Vehicle Details Page (`/vehicles/:id`)
8. Search Available Vehicles (`/search`)
9. Vehicle Booking Page (`/book/:vehicleId`)
10. Payment Page — Simulated (`/payment/:bookingId`)
11. Booking History Page (`/bookings`)
12. My Profile & Notifications Page (`/profile`)
13. Feedback and Reviews Page (`/feedback`)
14. Admin Vehicle Management Page (`/admin/vehicles`)
15. Admin Booking Management Page (`/admin/bookings`)
16. Customer Management Page (`/admin/customers`)

### 7. Testing Summary
- **Unit Testing (JUnit 5 + Mockito):** Automated tests covering registration, duplicate email rejection, invalid login credentials, vehicle creation normalization, availability checking, booking date validation, ownership enforcement on cancellation, simulated payment invoice/GST calculation, admin deletion protection, and notification persistence.
- **Integration Verification:** End-to-end API testing through API Gateway (`:8090`) covering auth flow, RBAC enforcement, vehicle CRUD, booking creation, simulated payment, invoice generation, vehicle return, and notification creation.
- **Frontend Production Build:** Verified with `vite build` producing an optimized bundle with zero compilation errors.

### 8. Future Enhancements
- Real payment gateway integration (Razorpay / Stripe test mode with webhooks).
- GPS live fleet tracking and geofencing alerts.
- Email/SMS delivery via SendGrid or Twilio plugged into `NotificationService`.
- Dynamic surge/weekend pricing engine.
- Containerized Kubernetes deployment with Helm charts and centralized Config Server.
