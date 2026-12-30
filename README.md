# DriveEase — Vehicle Rental Management System

A complete, full-stack, microservices-based **Vehicle Rental Management System** built with **React + Vite + Tailwind CSS**, **Spring Boot 3.3.5 Microservices**, **Eureka Service Discovery**, **Spring Cloud API Gateway**, **Apache Kafka**, **Spring Security + JWT**, and **MySQL 8.0**.

---

## ✨ Key Features

- **16 Responsive Frontend Pages** with modern dashboard UI, sidebar navigation, role-based routing, loading indicators, form validation, and toast notifications.
- **8 Spring Boot Microservices** (`eureka-server`, `api-gateway`, `auth-service`, `user-service`, `vehicle-service`, `booking-service`, `payment-service`, `notification-service`).
- **Role-Based Security (`ADMIN` / `CUSTOMER`)** using BCrypt password hashing, JJWT 0.12.6 tokens, API Gateway edge validation, downstream defense-in-depth verification, and server-side token revocation on logout.
- **Apache Kafka Event Streaming** (`booking-created`, `payment-completed`, `booking-cancelled`, `vehicle-returned`) with a resilient HTTP fallback when Kafka broker is offline.
- **Clearly Labelled Simulated Payment Flow** with automatic booking confirmation and printable GST invoice generation (no real charges).
- **Interactive Swagger/OpenAPI Docs** + **Postman v2.1 Collection** + **JUnit 5 & Mockito Unit Tests**.

---

## 🏗 Architecture

All React frontend requests flow exclusively through **Spring Cloud API Gateway (`http://localhost:8090`)**, which discovers downstream services via **Eureka (`http://localhost:8761`)**.

See full Mermaid diagrams in [documentation/architecture.md](documentation/architecture.md).

| Service | Port | Description |
|---------|------|-------------|
| `eureka-server` | `8761` | Service discovery registry |
| `api-gateway` | `8090` | Routing, CORS, JWT edge filter |
| `auth-service` | `8081` | Registration, login, logout (revocation), JWT |
| `user-service` | `8082` | Customer CRUD + Feedback & Reviews |
| `vehicle-service` | `8083` | Fleet CRUD, search, filter, availability |
| `booking-service` | `8084` | Bookings, date overlap check, pricing, Kafka producer |
| `payment-service` | `8085` | Simulated payments, invoices, Kafka producer |
| `notification-service` | `8086` | Kafka consumer + Notification inbox |
| `frontend` (Vite) | `5173` | React 18 SPA |

> **Note:** API Gateway defaults to port **`8090`** (configurable via `GATEWAY_PORT`) to avoid conflicts with default Tomcat/Jenkins services on `8080`.

---

## 📁 Project Structure

```text
Vehicle-Rental-Management-System/
├── frontend/                     # React 18 + Vite + Tailwind CSS + Axios + Recharts
├── backend/
│   ├── pom.xml                   # Maven multi-module parent
│   ├── eureka-server/
│   ├── api-gateway/
│   ├── auth-service/
│   ├── user-service/
│   ├── vehicle-service/
│   ├── booking-service/
│   ├── payment-service/
│   └── notification-service/
├── database/
│   └── database.sql              # Complete MySQL schema & sample seed data
├── documentation/
│   ├── architecture.md           # Architecture, Kafka flow & ER diagrams
│   ├── api-documentation.md      # Complete REST API reference
│   ├── project-report.md         # College capstone report
│   └── postman_collection.json   # Postman v2.1 collection
├── screenshots/                  # Application screenshots
├── docker-compose.yml            # One-command MySQL 8 + Apache Kafka (KRaft)
├── start-backend.ps1             # Starts all 8 microservices cleanly
├── stop-backend.ps1              # Stops all tracked microservices
├── .env.example                  # Sample environment variables (never commit .env)
└── README.md
```

---

## 🚀 Setup & Installation

### Prerequisites
- **Java 17** (`JAVA_HOME` configured)
- **Apache Maven 3.9+**
- **Node.js 20+** and `npm`
- **MySQL 8.0** (or use `-Profile local` for zero-setup embedded H2 in MySQL mode)
- **Docker Desktop** (optional, for running Apache Kafka + MySQL via `docker-compose.yml`)

### 1. Database Setup (MySQL 8.0)

Run the schema & sample data script in MySQL Workbench or CLI:

```bash
mysql -u root -p < database/database.sql
```

Or launch both **MySQL 8.0** and **Apache Kafka (KRaft)** using Docker:

```bash
docker compose up -d
```

### 2. Environment Configuration

Copy `.env.example` to `.env` (gitignored) and set your database password and JWT secret:

```powershell
Copy-Item .env.example .env
```

> Never commit `.env`, passwords, or JWT secrets to Git. `start-backend.ps1` automatically generates a random Base64 `JWT_SECRET` and `INTERNAL_SERVICE_KEY` if missing.

### 3. Build & Run Backend Microservices

```powershell
# Compile & run all JUnit/Mockito unit tests
cd backend
mvn clean package

# Start all 8 microservices with MySQL + Kafka (from project root)
cd ..
.\start-backend.ps1 -Profile mysql

# OR instant local demo mode (shared H2 MySQL-mode DB, no MySQL password needed):
.\start-backend.ps1 -Profile local -DisableKafka
```

To stop all services cleanly:

```powershell
.\stop-backend.ps1
```

### 4. Build & Run Frontend

```powershell
cd frontend
npm install
npm run dev
```

Open **http://localhost:5173** in your browser.

---

## 🔐 Demo Accounts (Seeded Automatically on First Boot)

| Role | Email | Default Password* |
|------|-------|-------------------|
| `ADMIN` | `admin@driveease.com` | `Admin@123` |
| `CUSTOMER` | `aarav@example.com` | `Customer@123` |
| `CUSTOMER` | `priya@example.com` | `Customer@123` |
| `CUSTOMER` | `rohan@example.com` | `Customer@123` |

*\*Default dev demo passwords can be overridden with `DEMO_ADMIN_PASSWORD` and `DEMO_CUSTOMER_PASSWORD` environment variables. Always change default passwords outside local academic demos.*

---

## 📚 API Documentation & Testing

- **Full API Reference:** [documentation/api-documentation.md](documentation/api-documentation.md)
- **Postman Collection:** Import [documentation/postman_collection.json](documentation/postman_collection.json)
- **Swagger UIs:** Available at `/swagger-ui.html` on each service port (`8081`–`8086`)
- **Eureka Dashboard:** `http://localhost:8761`

---

## 📸 Screenshots

See [screenshots/](screenshots/) for application screenshots (add captured PNGs for your capstone presentation).

---

## 📄 Capstone Report

See [documentation/project-report.md](documentation/project-report.md) for the complete academic project report including abstract, objectives, architecture, module descriptions, testing summary, and future enhancements.
