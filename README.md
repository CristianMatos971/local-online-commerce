# LocalOnlineCommerce

A full-stack e-commerce MVP focused on fast, free local delivery with Pix payment integration. Built as a portfolio project with a focus on simplicity, real usability, and validation of local demand.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 19, TypeScript, Vite, Tailwind CSS 4 |
| Backend | Java 21, Spring Boot 3.2 |
| Database | PostgreSQL |
| Auth | Spring Security + JWT (Auth0 java-jwt) |
| Payments | Mercado Pago SDK (Pix) |
| Image Storage | Cloudinary |
| Containerization | Docker + Docker Compose |

---

## Architecture Overview

```
┌─────────────────┐        REST API        ┌──────────────────────┐
│                 │ ─────────────────────► │                      │
│  React Frontend │                        │  Spring Boot Backend │
│   (Vite + TS)   │ ◄───────────────────── │                      │
│                 │        JSON            └──────────┬───────────┘
└─────────────────┘                                   │
                                          ┌───────────▼───────────┐
                                          │      PostgreSQL        │
                                          └───────────────────────┘
                                                      │
                                          ┌───────────▼───────────┐
                                          │  External Services     │
                                          │  · Mercado Pago (Pix)  │
                                          │  · Cloudinary (Images) │
                                          └───────────────────────┘
```

The frontend communicates with the backend exclusively via REST. The backend handles business logic, authentication, payment processing, and image management. The database is PostgreSQL, managed via JPA/Hibernate.

---

## Features

### Customer-Facing
- Browse a curated product catalog with search and pagination
- View product details and images
- Add products to a shopping cart
- Checkout with delivery address
- Pay via Pix (QR code generated through Mercado Pago)
- Receive order confirmation with payment instructions

### Admin Panel
- Secure login with JWT authentication
- Create, edit, and manage products (with image upload via Cloudinary)
- View all incoming orders
- Filter and update order status (Received → In Delivery → Completed)

### Backend
- RESTful API with clear separation between public and admin routes
- JWT-based authentication with role-based access control
- Pix payment creation and webhook handling via Mercado Pago
- Automatic order status update on payment confirmation
- Global exception handling with structured error responses
- Database seeder for initial data setup

---

## Project Structure

```
LocalOnlineCommerce/
├── docker-compose.yml
├── backend/
│   ├── Dockerfile
│   ├── pom.xml
│   └── src/main/java/com/localcommerce/backend/
│       ├── config/         # Security, CORS, Cloudinary, MercadoPago setup
│       ├── controller/     # REST controllers (public + admin)
│       │   └── admin/      # Admin-only endpoints
│       ├── domain/         # JPA entities: Order, Product, User
│       ├── dto/            # Request/Response DTOs
│       ├── exception/      # Custom exceptions + global handler
│       ├── mapper/         # Entity ↔ DTO mapping
│       ├── repository/     # Spring Data JPA repositories + Specifications
│       ├── service/        # Business logic: Order, Product, Payment, Auth
│       └── resources/
│           └── application.properties
└── frontend/
    └── src/
        ├── app/            # App entry point and router
        ├── components/     # Reusable UI components
        │   ├── auth/       # ProtectedRoute
        │   ├── layout/     # Navbar, Footer, DeliveryAnnouncement
        │   ├── order/      # OrderCard, OrderDetailsModal, PaymentInstructions
        │   ├── product/    # ProductCard, ProductGrid, ProductFormModal
        │   └── ui/         # SearchBar, Pagination
        ├── context/        # AuthContext, CartContext
        ├── hooks/          # Custom hooks for products, orders, cart
        ├── pages/          # Route-level pages (Home, Cart, Checkout, Admin...)
        ├── services/       # API call functions
        └── types/          # TypeScript interfaces
```

---

## API Overview

### Public

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/products` | List products (paginated, filterable) |
| `GET` | `/products/{id}` | Get product details |
| `POST` | `/orders` | Place a new order |
| `POST` | `/auth/login` | Authenticate and receive JWT |
| `POST` | `/auth/register` | Register a new user |
| `POST` | `/webhook/mercadopago` | Receive Mercado Pago payment events |

### Admin (requires JWT)

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/admin/orders` | List all orders |
| `PATCH` | `/admin/orders/{id}/status` | Update order status |
| `POST` | `/admin/products` | Create a new product |
| `PUT` | `/admin/products/{id}` | Update a product |
| `DELETE` | `/admin/products/{id}` | Delete a product |

---

## Pix Payment Flow

```
Customer confirms order
        │
        ▼
Backend creates payment via Mercado Pago SDK
        │
        ▼
Mercado Pago returns Pix QR code + copia-e-cola code
        │
        ▼
Frontend displays QR code and payment instructions
        │
        ▼
Customer pays via banking app
        │
        ▼
Mercado Pago sends webhook POST to /webhook/mercadopago
        │
        ▼
Backend verifies event type and updates order status to PAID
```

---

## Environment Variables

The backend reads configuration from environment variables (via `.env` or Docker environment). The following variables are required:

| Variable | Description |
|---|---|
| `DB_URL` | PostgreSQL JDBC connection URL |
| `DB_USERNAME` | Database username |
| `DB_PASSWORD` | Database password |
| `JWT_SECRET` | Secret key used to sign JWT tokens |
| `MERCADOPAGO_ACCESS_TOKEN` | Mercado Pago API access token |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name |
| `CLOUDINARY_API_KEY` | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret |

---

## Getting Started

### Prerequisites

- Docker and Docker Compose
- Node.js 20+ (for frontend development)
- Java 21 (for backend development without Docker)

### Running with Docker

```bash
# Clone the repository
git clone https://github.com/your-username/LocalOnlineCommerce.git
cd LocalOnlineCommerce

# Create a .env file in the backend directory with the required variables
# (see Environment Variables section above)

# Start all services
docker compose up --build
```

The backend will be available at `http://localhost:8080` and the frontend at `http://localhost:5173` (or as configured in docker-compose).

### Running the Frontend Locally

```bash
cd frontend
npm install
npm run dev
```

### Running the Backend Locally

```bash
cd backend
./mvnw spring-boot:run
```

> Make sure a PostgreSQL instance is running and the environment variables are set before starting the backend.

---

## Notes

- This is an MVP. Some flows (e.g. delivery area validation, order tracking) are handled manually in this stage.
- Customer accounts exist for admin purposes. The customer-facing flow is designed to be frictionless with minimal required information.
- The project is intentionally scoped to validate local demand before adding complexity.