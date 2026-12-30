# REST API Documentation

**Base URL (API Gateway):** `http://localhost:8090`  
All frontend calls route exclusively through the API Gateway.

Protected endpoints require header:
```http
Authorization: Bearer <JWT_TOKEN>
```

Each microservice also exposes interactive **Swagger/OpenAPI UI** directly:
- AuthService: `http://localhost:8081/swagger-ui.html`
- UserService: `http://localhost:8082/swagger-ui.html`
- VehicleService: `http://localhost:8083/swagger-ui.html`
- BookingService: `http://localhost:8084/swagger-ui.html`
- PaymentService: `http://localhost:8085/swagger-ui.html`
- NotificationService: `http://localhost:8086/swagger-ui.html`

---

## 1. Authentication API (`/api/auth`)

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/api/auth/register` | Public | Register a new `CUSTOMER` account, returns JWT |
| POST | `/api/auth/login` | Public | Authenticate user, returns JWT + user profile |
| POST | `/api/auth/logout` | Authenticated | Revoke JWT token in `revoked_tokens` table |
| GET | `/api/auth/validate` | Authenticated | Validate token and inspect claims |
| GET | `/api/auth/me` | Authenticated | Fetch currently authenticated user |

## 2. Users & Customers API (`/api/users`)

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/api/users` | `ADMIN` | List all users (optional `?role=CUSTOMER`) |
| GET | `/api/users/me` | Authenticated | View current user profile |
| GET | `/api/users/{id}` | Owner / `ADMIN` | View user details by ID |
| POST | `/api/users` | `ADMIN` | Create customer account |
| PUT | `/api/users/{id}` | Owner / `ADMIN` | Update profile details |
| PATCH | `/api/users/{id}/status` | `ADMIN` | Activate/deactivate customer (`{ "active": true }`) |
| DELETE | `/api/users/{id}` | `ADMIN` | Delete customer account |

## 3. Feedback & Reviews API (`/api/feedback`)

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/api/feedback` | Public | List all customer reviews |
| GET | `/api/feedback/vehicle/{vehicleId}` | Public | List reviews for a vehicle |
| POST | `/api/feedback` | Authenticated | Submit rating (1–5) and comment |
| DELETE | `/api/feedback/{id}` | Owner / `ADMIN` | Delete a review |

## 4. Vehicles API (`/api/vehicles`)

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/api/vehicles` | Public | View all vehicles (supports filter query params) |
| GET | `/api/vehicles/search` | Public | Filter by `query`, `type`, `status`, `minPrice`, `maxPrice`, `sort` |
| GET | `/api/vehicles/available` | Public | List available vehicles |
| GET | `/api/vehicles/{id}` | Public | View single vehicle details |
| GET | `/api/vehicles/{id}/availability` | Public | Check vehicle availability status |
| POST | `/api/vehicles` | `ADMIN` | Add new vehicle |
| PUT | `/api/vehicles/{id}` | `ADMIN` | Update vehicle |
| PATCH | `/api/vehicles/{id}/status` | `ADMIN` | Update availability status (`AVAILABLE`, `BOOKED`, `MAINTENANCE`) |
| DELETE | `/api/vehicles/{id}` | `ADMIN` | Delete vehicle |

## 5. Bookings API (`/api/bookings`)

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/api/bookings` | Authenticated | Create booking (overlap validation + price calc + Kafka event) |
| GET | `/api/bookings/my` | Authenticated | View current customer booking history |
| GET | `/api/bookings` | `ADMIN` | View all bookings |
| GET | `/api/bookings/stats` | `ADMIN` | Booking KPI statistics & revenue |
| GET | `/api/bookings/{id}` | Owner / `ADMIN` | View booking by ID |
| PATCH | `/api/bookings/{id}/confirm` | `ADMIN` | Confirm booking & mark vehicle `BOOKED` |
| PATCH | `/api/bookings/{id}/cancel` | Owner / `ADMIN` | Cancel booking & emit Kafka event |
| PATCH | `/api/bookings/{id}/return` | `ADMIN` | Mark vehicle returned, complete booking, emit Kafka event |

## 6. Payments API — Simulated (`/api/payments`)

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/api/payments` | Authenticated | Record simulated payment, confirm booking, emit Kafka event |
| GET | `/api/payments/my` | Authenticated | Customer payment history |
| GET | `/api/payments` | `ADMIN` | All payment records |
| GET | `/api/payments/booking/{bookingId}` | Owner / `ADMIN` | Payment linked to a booking |
| GET | `/api/payments/{id}/invoice` | Owner / `ADMIN` | Generate itemized GST invoice JSON |
| PATCH | `/api/payments/{id}/refund` | `ADMIN` | Mark simulated payment as `REFUNDED` |

## 7. Notifications API (`/api/notifications`)

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/api/notifications/my` | Authenticated | List user notifications |
| GET | `/api/notifications/unread-count` | Authenticated | Unread notification badge count |
| GET | `/api/notifications` | `ADMIN` | View all system notifications |
| PATCH | `/api/notifications/{id}/read` | Owner / `ADMIN` | Mark single notification read |
| PATCH | `/api/notifications/read-all` | Authenticated | Mark all notifications read |
