# Architecture

## High-Level Overview

This project follows a **simple, decoupled monorepo architecture** with clear separation between frontend and backend. The goal is to keep responsibilities explicit, enable parallel development, and allow independent evolution of each layer.

```
root/
├── frontend/   # React + Vite (SPA)
├── backend/    # API (Spring Boot or Laravel)
├── docker-compose.yml
└── README.md
```

The frontend communicates with the backend exclusively through **HTTP (JSON over REST)**.

---

## Architectural Goals

* Clear separation of concerns
* Backend-agnostic frontend
* Simple deployment model
* Easy local development
* Suitable for real users and portfolio review

---

## Frontend Architecture (React + Vite)

### Responsibilities

* User interface
* Client-side routing
* Cart state management
* Form validation
* API consumption

### Key Characteristics

* Single Page Application (SPA)
* No server-side rendering in MVP
* Stateless regarding authentication (for now)

### Planned Structure:

```
frontend/
├── src/
│   ├── pages/        # Route-level components
│   ├── components/   # Reusable UI components
│   ├── services/     # API calls
│   ├── hooks/        # Custom hooks
│   ├── types/        # Shared TypeScript types
│   ├── styles/       # Global styles
│   └── main.tsx
├── index.html
├── vite.config.ts
└── package.json
```

### State Strategy (MVP)

* Cart stored in localStorage
* React state + hooks
* No global state library required initially

---

## Backend Architecture (Abstracted)

The backend is designed as a **REST API**. Technology choice (Java Spring Boot or PHP Laravel) does not affect the external contract.

### Responsibilities

* Business rules
* Data validation
* Order processing
* Delivery area validation
* Persistence

### Logical Modules

* Products
* Orders
* Payments (Pix – manual or mock)
* Delivery Area

### API Style

* RESTful endpoints
* JSON payloads
* Stateless requests

---

## Database Architecture

### Database Choice

* PostgreSQL

### Core Entities

* Product
* Order
* OrderItem
* Customer (no authentication in MVP)

Relational integrity is preferred over premature optimization.

---

## Docker Architecture

### MVP Container Strategy

* Backend: containerized
* Database: containerized
* Frontend: runs locally in dev, built to static files for production

### Services

```
services:
  api:
    backend service

  db:
    postgres database
```

Docker is used to:

* Standardize development environments
* Simplify deployment
* Avoid machine-specific configuration issues

---

## Environment Configuration

Each service uses environment variables for configuration:

* Database connection
* API base URL
* Delivery radius

Sensitive values are never committed to version control.

---

## Communication Flow

```
User Browser
     ↓
React Frontend
     ↓ HTTP
Backend API
     ↓
PostgreSQL
```

---

## Scalability Considerations (Post-MVP)

These concerns are intentionally deferred:

* Authentication
* Authorization
* Caching
* Message queues
* Microservices

The MVP favors clarity and speed over scalability.

---

## Architectural Principles

* Keep it boring
* Prefer clarity over cleverness
* Ship early
* Validate with real users
* Refactor only after learning
