# Stockit — Full-Stack Inventory & Restock Management Platform

![Next.js](https://img.shields.io/badge/Next.js-App%20Router-000000?logo=nextdotjs)
![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-4.x-06B6D4?logo=tailwindcss&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-Python%203.11+-009688?logo=fastapi&logoColor=white)
![NestJS](https://img.shields.io/badge/NestJS-Node%2024.9+-E0234E?logo=nestjs&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-15+-4169E1?logo=postgresql&logoColor=white)

A production-hardened, role-based inventory and restock management web application built as a **monorepo**. Stockit integrates an existing **FastAPI** backend (authentication, user management, and item catalog) with a **NestJS** backend (transactional stock ledger and Kanban restock workflow) behind a **Next.js (App Router)** frontend using **TypeScript** and **Tailwind CSS**.

---

## Table of Contents

1. [Application Overview](#application-overview)
2. [Architecture Diagram](#architecture-diagram)
3. [Tech Stack](#tech-stack)
4. [Monorepo Structure](#monorepo-structure)
5. [API Ownership & Endpoint Reference](#api-ownership--endpoint-reference)
6. [Authentication & Real-Time RBAC Flow](#authentication--real-time-rbac-flow)
7. [Database Schema, Relations & Concurrency](#database-schema-relations--concurrency)
8. [Exploration Tasks Implemented](#exploration-tasks-implemented)
9. [Security & Scale Hardening](#security--scale-hardening)
10. [Environment Variables](#environment-variables)
11. [Setup & Run Instructions](#setup--run-instructions)
12. [Testing & Verification](#testing--verification)
13. [Troubleshooting](#troubleshooting)

---

## Application Overview

Modern warehouse teams need strict separation between **catalog administration** (who can log in, what products exist) and **day-to-day stock operations** (recording sales without overselling, requesting restocks, and approving/receiving shipments).

**Stockit** solves this with a multi-service architecture sharing a single PostgreSQL database and a single JWT authentication flow:
- **Catalog & Identity (`Fast-API`)** manages users, role approvals, Google OAuth, and item master records.
- **Transactional Operations (`Nest-API`)** enforces strict inventory integrity: direct manual `IN` additions are disabled; stock can only be deducted via locked `OUT` ledger entries and replenished when a restock order moves through the Kanban pipeline to `RECEIVED`.
- **Unified Web App (`web`)** provides a role-adaptive dashboard, interactive drag-and-drop Restock Board, Stock Ledger panel, Warehouse Map, and Google Analytics tracking.

---

## Architecture Diagram

### System Overview

```mermaid
flowchart LR
    User["User Browser"]
    Web["Next.js Web App (:3000)\nApp Router • TypeScript • Tailwind CSS"]
    FastAPI["FastAPI Service (:8000)\nAuth • Users • Items Catalog"]
    NestJS["NestJS Service (:4000)\nStock Ledger • Restock Orders"]
    PG[("PostgreSQL (:5432)\nShared Database")]
    Ext["External Services\nGoogle OAuth • Google Maps • Google Analytics"]

    User --> Web
    Web -- "REST + Bearer JWT" --> FastAPI
    Web -- "REST + Bearer JWT" --> NestJS
    Web -. "OAuth / Maps / GA" .-> Ext
    FastAPI -- "SQLAlchemy + Alembic" --> PG
    NestJS -- "TypeORM + Pessimistic Locks" --> PG
```

### Cross-Service Authentication & Restock Flow

```mermaid
sequenceDiagram
    actor User
    participant Web as Next.js (:3000)
    participant FastAPI as FastAPI (:8000)
    participant NestJS as NestJS (:4000)
    participant DB as PostgreSQL

    User->>Web: Login (Email/Password or Google)
    Web->>FastAPI: POST /auth/login or /auth/google
    FastAPI->>DB: Verify user & role
    FastAPI-->>Web: Signed HS256 JWT (sub, role)

    User->>Web: Drag Restock Order to RECEIVED
    Web->>NestJS: PATCH /restock-orders/:id/status (Bearer JWT)
    NestJS->>DB: Verify JWT & live user role (SELECT id, role FROM users)
    NestJS->>DB: BEGIN TRANSACTION + SELECT ... FOR UPDATE (order & item)
    NestJS->>DB: Increment items.quantity + Insert IN stock_ledger entry
    NestJS->>DB: COMMIT
    NestJS-->>Web: Updated Order + New Item Quantity + Ledger Entry
```

---

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Frontend** | Next.js (App Router), React, TypeScript, Tailwind CSS v4, HTML5 Drag-and-Drop |
| **Backend 1 (Auth & Catalog)** | FastAPI, Python 3.11+, SQLAlchemy, Alembic, Pydantic, `bcrypt==4.2.0`, `slowapi==0.1.10`, Pytest |
| **Backend 2 (Operations)** | NestJS, TypeScript, TypeORM, Passport JWT, `class-validator`, `dotenv`, Jest |
| **Database** | PostgreSQL 15+ (shared across both services with strict FKs & `CHECK` constraints) |
| **External APIs** | Google OAuth 2.0 (Identity Services), Google Maps JavaScript API, Google Analytics (`gtag`) |

---

## Monorepo Structure

```text
M5Project-Stockit/
├── Fast-API/                           # FastAPI Service (Port 8000)
│   ├── alembic/                        # Alembic DB migrations (run FIRST)
│   ├── app/
│   │   ├── core/
│   │   │   ├── rate_limit.py           # slowapi Limiter configuration
│   │   │   └── security.py             # JWT signing/verification, bcrypt, Google OAuth
│   │   ├── database/                   # SQLAlchemy engine & SessionLocal
│   │   ├── models/                     # User & Item ORM models
│   │   ├── routers/                    # auth.py, items.py, users.py
│   │   ├── schemas/                    # Pydantic request/response schemas
│   │   └── main.py                     # App entrypoint, CORS, 429 handler, admin seed
│   ├── tests/                          # Pytest API & security test suite (8 tests)
│   └── requirements.txt                # Pinned Python dependencies
│
├── Nest-API/                           # NestJS Service (Port 4000)
│   ├── src/
│   │   ├── auth/                       # JwtStrategy (live DB role check), RolesGuard
│   │   ├── items/                      # Read/write TypeORM Item entity (shared table)
│   │   ├── migrations/                 # TypeORM migrations (run SECOND; fail-fast)
│   │   ├── restock-orders/             # Kanban workflow, DTOs, service, controller, specs
│   │   ├── stock-ledger/               # OUT-only sales, DTOs, service, controller, specs
│   │   ├── data-source.ts              # TypeORM CLI data source
│   │   └── main.ts                     # CORS & global ValidationPipe
│   └── package.json                    # Dependencies (Node >= 24.9)
│
├── web/                                # Next.js App Router Frontend (Port 3000)
│   └── src/
│       ├── app/
│       │   ├── (auth)/                 # /login, /signup
│       │   ├── (dashboard)/            # /dashboard, /items, /stock-ledger, /restock-orders, /users, /warehouse
│       │   ├── error.tsx               # Global error boundary (#0F3D3E theme)
│       │   └── not-found.tsx           # Custom 404 page (#0F3D3E theme)
│       ├── components/                 # Sidebar, GoogleSignInButton, AnalyticsTracker, PendingApproval
│       ├── features/                   # items/, stock-ledger/, restock-orders/, users/, warehouse/
│       └── lib/                        # apiClient.ts (FastAPI), nestApiClient.ts (NestJS), analytics.ts
│
└── README.md
```

---

## API Ownership & Endpoint Reference

Both backends own strictly separated domains—there is zero endpoint duplication.

### 1. FastAPI (`http://localhost:8000`) — Auth, Users & Item Catalog

| Method | Endpoint | Access / Role | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/auth/signup` | Public *(10/min)* | Register a new user (defaults to `pending` role) |
| `POST` | `/auth/login` | Public *(10/min)* | Email/password login; returns `access_token` & `role` |
| `POST` | `/auth/google` | Public *(10/min)* | Google OAuth login (verifies audience & `email_verified`) |
| `GET` | `/users` | `admin` | List all registered users and their roles |
| `PATCH` | `/users/{id}/role` | `admin` | Promote/update a user's role (`pending`, `staff`, `inventory_manager`, `admin`) |
| `GET` | `/items` | Authenticated (non-pending) | Paginated, searchable, sortable item catalog (`page`, `limit`, `search`, `sort`) |
| `POST` | `/items` | `admin`, `inventory_manager` | Create a new catalog item |
| `PUT` | `/items/{id}` | `admin`, `inventory_manager` | Update item details |
| `DELETE` | `/items/{id}` | `admin`, `inventory_manager` | Delete an item (blocked if referenced in `stock_ledger` or `restock_orders`) |
| `GET` | `/health` | Public | Service health check |

### 2. NestJS (`http://localhost:4000`) — Stock Ledger & Restock Workflow

| Method | Endpoint | Access / Role | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/stock-ledger` | `admin`, `inventory_manager`, `staff` | Record an `OUT` stock movement (sale) inside a locked DB transaction. Direct `IN` is blocked. |
| `GET` | `/stock-ledger` | Authenticated (non-pending) | List ledger entries (`?itemId=&limit=`; default `100`, max `500`) |
| `POST` | `/restock-orders` | `admin`, `inventory_manager`, `staff` | Create a new restock request in `REQUESTED` status |
| `GET` | `/restock-orders` | Authenticated (non-pending) | List restock orders (`?status=&limit=`; default `100`, max `500`) |
| `GET` | `/restock-orders/:id` | Authenticated (non-pending) | Fetch a single restock order by ID |
| `PATCH` | `/restock-orders/:id/status` | `admin`, `inventory_manager` | Transition order status (`REQUESTED → APPROVED → ORDERED → RECEIVED`). Moving to `RECEIVED` atomically increments `items.quantity` and logs an `IN` ledger entry. |
| `DELETE` | `/restock-orders/:id` | `admin`, `inventory_manager` | Delete an unreceived restock order (`RECEIVED` orders cannot be deleted) |

---

## Authentication & Real-Time RBAC Flow

1. **Single Login:** Users sign in once via `POST /auth/login` or `POST /auth/google` on **FastAPI**.
2. **Shared Secret:** FastAPI signs an `HS256` JWT (`sub`, `role`) using `SECRET_KEY`. NestJS validates the exact same token using the shared `SECRET_KEY`.
3. **Zero Stale-Token Trust:** On every protected request, **NestJS** (`JwtStrategy`) queries PostgreSQL (`SELECT id, role FROM users WHERE id = $1`) rather than blindly trusting the JWT payload:
   - Deleted users immediately receive `401 Unauthorized`.
   - `pending` users immediately receive `403 Forbidden`.
   - Promoted users gain new permissions immediately without re-logging in.
4. **Automatic Frontend Logout:** Both `web/src/lib/apiClient.ts` and `web/src/lib/nestApiClient.ts` intercept `401` responses, clear stored auth state, and redirect to `/login`.

### Role Permissions Matrix

| Role | Dashboard & Items View | Record Sales (`OUT`) | Create Restock Request | Approve / Order / Receive Restock | Manage Items | Manage Users |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **`pending`** | Blocked (`PendingApproval`) | No | No | No | No | No |
| **`staff`** | Yes | Yes | Yes | No | No | No |
| **`inventory_manager`** | Yes | Yes | Yes | Yes | Yes | No |
| **`admin`** | Yes | Yes | Yes | Yes | Yes | Yes |

---

## Database Schema, Relations & Concurrency

Both services share one PostgreSQL database with clear table ownership:
- **FastAPI (Alembic)** owns: `users`, `items`
- **NestJS (TypeORM)** owns: `stock_ledger`, `restock_orders`

### Integrity & Concurrency Safeguards
- **Foreign Keys (`ON DELETE RESTRICT`):** `fk_stock_ledger_item` and `fk_restock_orders_item` prevent deleting any item that has historical movements or restock orders.
- **Database `CHECK` Constraints:**
  - `items.quantity >= 0` (database-level guarantee against negative stock)
  - `stock_ledger.type IN ('IN', 'OUT')` and `quantity > 0`
  - `restock_orders.requested_qty > 0 AND requested_qty <= 10000`
  - `restock_orders.status IN ('REQUESTED', 'APPROVED', 'ORDERED', 'RECEIVED')`
- **Indexes:** `idx_stock_ledger_item_id` and `idx_restock_orders_item_id` for fast filtered lookups.
- **Pessimistic Row Locking:** Both `StockLedgerService.recordMovement` and `RestockOrdersService.updateStatus` run inside `dataSource.transaction` with `lock: { mode: 'pessimistic_write' }`, preventing race conditions during concurrent sales or parallel `RECEIVED` updates.
- **Fail-Fast Migration Guard:** The NestJS migration (`InitStockitSchema`) checks for the `items` table before creating tables/FKs and throws a clear error if Alembic has not been run first.

---

## Exploration Tasks Implemented

1. **Role-Based UI Behaviour:** Navigation (`Sidebar.tsx`), item actions (`ItemsTable.tsx`), Kanban permissions (`RestockBoard.tsx`), admin panel (`UsersPageClient.tsx`), and `PendingApproval.tsx` adapt dynamically to the user's role.
2. **Public API Integration (Google Maps):** `/warehouse` (`WarehouseMap.tsx`) integrates the Google Maps JavaScript API with geocoding and graceful error/missing-key fallbacks.
3. **Analytics Tracking (Google Analytics):** `AnalyticsTracker.tsx` loads `gtag` and automatically records Next.js App Router `page_view` events on navigation.
4. **Tailwind UI Animations:** Smooth sidebar width transitions, loading `animate-pulse` / `animate-spin` states, and custom keyframe utilities in `globals.css`.
5. **Drag-and-Drop Interaction:** `RestockBoard.tsx` implements an HTML5 Kanban drag-and-drop board with valid-transition enforcement, drop-target highlighting, role gating (`admin` / `inventory_manager`), and button fallbacks for touch/keyboard accessibility.

---

## Security & Scale Hardening

- **Brute-Force Rate Limiting:** `slowapi==0.1.10` enforces `10/minute` per IP on `/auth/login`, `/auth/signup`, and `/auth/google`, returning a frontend-compatible `429` JSON body (`{"detail": "Too many attempts. Please wait a minute and try again."}`).
- **Strict Input & Password Validation:** Pydantic enforces a 72-byte UTF-8 bcrypt limit; NestJS enforces global `ValidationPipe({ whitelist: true, forbidNonWhitelisted: true })` with `@Max(10000)` and 32-bit integer bounds.
- **Parameterized SQL Only:** All ORM and raw queries use bound parameters (`$1` / `:id`), eliminating SQL injection risks.
- **Bounded List Queries:** NestJS `GET /stock-ledger` and `GET /restock-orders` clamp `limit` to `1..500` (default `100`).
- **Explicit CORS:** Both backends restrict origins via environment variables (no wildcard `*` with credentials).

---

## Environment Variables

### 1. `Fast-API/.env`
```env
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/stockit
SECRET_KEY=replace-with-a-strong-shared-secret
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=60
ADMIN_EMAIL=admin@stockit.local
ADMIN_PASSWORD=ChangeMe123!
GOOGLE_CLIENT_ID=your-google-oauth-client-id.apps.googleusercontent.com
CORS_ORIGINS=http://localhost:3000,http://127.0.0.1:3000
```

### 2. `Nest-API/.env`
```env
PORT=4000
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/stockit
SECRET_KEY=replace-with-a-strong-shared-secret
CORS_ORIGINS=http://localhost:3000,http://127.0.0.1:3000
```
> **Note:** `DATABASE_URL` and `SECRET_KEY` **must match** `Fast-API/.env`.

### 3. `web/.env.local`
```env
NEXT_PUBLIC_API_URL=http://localhost:8000
NEXT_PUBLIC_NEST_API_URL=http://localhost:4000
NEXT_PUBLIC_GOOGLE_CLIENT_ID=your-google-oauth-client-id.apps.googleusercontent.com
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=your-google-maps-api-key
NEXT_PUBLIC_GA_ID=G-XXXXXXXXXX
```

---

## Setup & Run Instructions

### Prerequisites
- **Node.js** `>= 24.9` *(required for NestJS Jest ESM tests)*
- **Python** `3.11+`
- **PostgreSQL** `15+`

### Step 1 — Start FastAPI (Run Alembic Migrations FIRST)
```bash
cd Fast-API
python -m venv venv
.\venv\Scripts\activate          # Windows PowerShell (or: source venv/bin/activate on macOS/Linux)
pip install -r requirements.txt
alembic upgrade head
uvicorn app.main:app --reload --port 8000
```

### Step 2 — Start NestJS (Run TypeORM Migrations SECOND)
> **Important:** Always run `alembic upgrade head` in `Fast-API` first. NestJS migrations add foreign keys referencing `items` and will fail fast if `items` does not exist.

```bash
cd Nest-API
npm install
npm run build
npm run migration:run
npm run start:dev
```

### Step 3 — Start Next.js Frontend
```bash
cd web
npm install
npm run dev
```

Open **`http://localhost:3000`** in your browser.

---

## Testing & Verification

```bash
# 1. FastAPI API & Security Tests (8/8 passing)
cd Fast-API
pytest -v

# 2. NestJS Unit Tests (14/14 passing — requires Node >= 24.9)
cd Nest-API
npm test

# 3. NestJS Production Build
cd Nest-API
npm run build

# 4. Frontend Type-Check, Lint & Production Build
cd web
npx tsc --noEmit && npm run lint && npm run build
```

---

## Troubleshooting

- **`Missing "items" table` during `npm run migration:run`:** You ran NestJS migrations before FastAPI. Run `alembic upgrade head` inside `Fast-API/` first, then re-run `npm run migration:run` inside `Nest-API/`.
- **NestJS `npm test` fails with `Must use import to load ES Module`:** Upgrade to **Node.js >= 24.9** (`node -v`).
- **Google Maps shows a billing/key error on `/warehouse`:** Ensure the Maps JavaScript API and billing are enabled in Google Cloud Console, and restrict `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` by HTTP referrer (`http://localhost:3000/*`).
- **`429 Too Many Requests` during manual login testing:** Auth endpoints are rate-limited to 10 requests/minute per IP; wait 60 seconds and retry.