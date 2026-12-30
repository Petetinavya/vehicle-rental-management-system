# System Architecture — Vehicle Rental Management System (DriveEase)

## 1. High-Level Microservices Architecture

All frontend requests from the React + Vite application enter through the **Spring Cloud API Gateway (`:8090`)**, which handles CORS, JWT validation at the edge, and Eureka-backed load-balanced routing to 6 domain microservices. Each backend microservice also enforces independent Spring Security JWT validation and role-based access control (`ADMIN` / `CUSTOMER`) for defense-in-depth.

```mermaid
flowchart TB
    Client["React + Vite Frontend (:5173)<br/>Axios + React Router + Tailwind CSS"]
    Gateway["Spring Cloud API Gateway (:8090)<br/>CORS + JwtAuthGlobalFilter"]
    Eureka["Eureka Service Discovery (:8761)"]

    subgraph Services["Spring Boot 3.3.5 Microservices"]
        Auth["auth-service (:8081)<br/>JWT + BCrypt + Revoked Tokens"]
        User["user-service (:8082)<br/>Customers + Feedback & Reviews"]
        Vehicle["vehicle-service (:8083)<br/>Fleet CRUD + Search + Availability"]
        Booking["booking-service (:8084)<br/>Bookings + Overlap Check + Pricing"]
        Payment["payment-service (:8085)<br/>Simulated Payments + Invoices"]
        Notif["notification-service (:8086)<br/>Kafka Consumer + Inbox API"]
    end

    Kafka["Apache Kafka (:9092)<br/>booking-created | payment-completed<br/>booking-cancelled | vehicle-returned"]
    DB[("MySQL 8.0 (:3306)<br/>vehicle_rental_db")]

    Client -->|"REST / Bearer JWT"| Gateway
    Gateway --> Auth
    Gateway --> User
    Gateway --> Vehicle
    Gateway --> Booking
    Gateway --> Payment
    Gateway --> Notif

    Gateway -.-> Eureka
    Auth -.-> Eureka
    User -.-> Eureka
    Vehicle -.-> Eureka
    Booking -.-> Eureka
    Payment -.-> Eureka
    Notif -.-> Eureka

    Booking -->|"GET vehicle price/status<br/>PATCH status"| Vehicle
    Payment -->|"PATCH confirm booking"| Booking
    Booking -->|"Produce Events"| Kafka
    Payment -->|"Produce Events"| Kafka
    Kafka -->|"Consume Events"| Notif
    Booking -.->|"HTTP Fallback (if broker offline)"| Notif
    Payment -.->|"HTTP Fallback (if broker offline)"| Notif

    Auth --> DB
    User --> DB
    Vehicle --> DB
    Booking --> DB
    Payment --> DB
    Notif --> DB
```

## 2. Service Registry & Port Map

| Service | Port | Responsibility |
|---------|------|----------------|
| `eureka-server` | `8761` | Service registry and health discovery |
| `api-gateway` | `8090` | Single entry point, CORS, JWT edge filter, routing |
| `auth-service` | `8081` | Registration, login, logout (token revocation), JWT issuance |
| `user-service` | `8082` | Customer CRUD, profile updates, ratings & feedback |
| `vehicle-service` | `8083` | Vehicle inventory CRUD, search, price/type filters, availability |
| `booking-service` | `8084` | Booking lifecycle, overlap checks, price calculation, Kafka producer |
| `payment-service` | `8085` | Simulated payment checkout, invoice generation, Kafka producer |
| `notification-service` | `8086` | Kafka consumer, HTTP fallback endpoint, notification inbox |
| `frontend` (Vite) | `5173` | 16-page responsive React SPA |

## 3. Event-Driven Apache Kafka Workflow

```mermaid
sequenceDiagram
    participant C as Customer (React UI)
    participant G as API Gateway (:8090)
    participant B as BookingService (:8084)
    participant P as PaymentService (:8085)
    participant K as Apache Kafka (:9092)
    participant N as NotificationService (:8086)
    participant DB as MySQL (vehicle_rental_db)

    C->>G: POST /api/bookings
    G->>B: Forward with JWT + X-User-* headers
    B->>DB: Save Booking (PENDING)
    B->>K: Publish topic "booking-created"
    K-->>N: Consume "booking-created"
    N->>DB: Insert Notification (KAFKA)

    C->>G: POST /api/payments (Simulated)
    G->>P: Forward payment request
    P->>DB: Save Payment (PAID, simulated=true)
    P->>B: PATCH /api/bookings/internal/{id}/confirm
    B->>DB: Booking -> CONFIRMED, Vehicle -> BOOKED
    P->>K: Publish topic "payment-completed"
    K-->>N: Consume "payment-completed"
    N->>DB: Insert Payment Confirmation Notification
```

## 4. Database Entity-Relationship Diagram

```mermaid
erDiagram
    USERS ||--o{ BOOKINGS : places
    USERS ||--o{ PAYMENTS : makes
    USERS ||--o{ NOTIFICATIONS : receives
    USERS ||--o{ FEEDBACK : writes
    VEHICLES ||--o{ BOOKINGS : reserved_in
    VEHICLES ||--o{ FEEDBACK : rated_by
    BOOKINGS ||--o{ PAYMENTS : paid_via

    USERS {
        bigint user_id PK
        varchar full_name
        varchar email UK
        varchar password
        enum role
        boolean active
    }
    REVOKED_TOKENS {
        bigint token_id PK
        varchar token_hash UK
        datetime expires_at
    }
    VEHICLES {
        bigint vehicle_id PK
        varchar vehicle_name
        varchar brand
        varchar model
        enum vehicle_type
        varchar registration_number UK
        decimal price_per_day
        enum availability_status
    }
    BOOKINGS {
        bigint booking_id PK
        bigint customer_id FK
        bigint vehicle_id FK
        date pickup_date
        date return_date
        int total_days
        decimal total_amount
        enum booking_status
    }
    PAYMENTS {
        bigint payment_id PK
        bigint booking_id FK
        bigint customer_id FK
        decimal amount
        enum payment_method
        enum payment_status
        varchar transaction_ref UK
        varchar invoice_number UK
        boolean simulated
    }
    NOTIFICATIONS {
        bigint notification_id PK
        bigint user_id FK
        bigint booking_id
        enum event_type
        varchar delivery_channel
        boolean is_read
    }
    FEEDBACK {
        bigint feedback_id PK
        bigint user_id FK
        bigint vehicle_id FK
        int rating
        text comment
    }
```

## 5. Dual Database & Kafka Resilience

- **MySQL 8.0 (`mysql` default profile):** Connects to `jdbc:mysql://localhost:3306/vehicle_rental_db` using environment variables (`DB_URL`, `DB_USERNAME`, `DB_PASSWORD`).
- **Local Demo Profile (`local`):** Uses a shared file-backed H2 database in MySQL compatibility mode (`AUTO_SERVER=TRUE`) so all 6 JVM microservices share one database seamlessly without requiring external DB credentials during local evaluation.
- **Kafka Resilience:** When Apache Kafka is running (`KAFKA_ENABLED=true`), events flow strictly through Kafka topics to `@KafkaListener`. If a broker is unreachable during an offline demo, producers fall back gracefully to an authenticated internal HTTP call (`X-Internal-Key`) to `notification-service` so notifications still persist and the delivery channel (`KAFKA` vs `HTTP_FALLBACK`) is transparently recorded.
