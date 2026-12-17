# Stockit

Full-stack inventory management system built with a split backend architecture (FastAPI + NestJS), a shared PostgreSQL 15 database, and a Next.js App Router frontend.

## Architecture & Ports

| Service | Directory | Port | Responsibilities |
| :--- | :--- | :--- | :--- |
| FastAPI | `Fast-API/` | `8000` | Auth (email/password + Google OAuth), JWT issuing, Users & Roles, Product Catalog CRUD (`/items`), Alembic migrations |
| NestJS | `Nest-API/` | `4000` | Stock operations: `stock-ledger` (OUT-only direct writes + history) and `restock-orders` (Kanban workflow + auto-IN ledger sync), shared JWT verification |
| Next.js | `web/` | `3000` | App Router UI, TypeScript, Tailwind CSS, persistent Login/Signup switch, route guard, role-aware dashboard |
| PostgreSQL 15 | `Fast-API/docker-compose.yml` | `5435` -> `5432` | Shared relational database (`users`, `items`, `stock_ledger`, `restock_orders`) |

> Note: `Fast-API/docker-compose.yml` runs PostgreSQL (`db`) and FastAPI (`web`). `Nest-API` and `web` currently run locally in separate terminals.

## Core Workflow (Clear Ownership)

1. **Product Inventory (`/items`)** - Catalog master data (`name`, `category`, `brand`, `price`, opening stock on create). Preset dropdowns include an `Other` option for custom category/brand values. Includes server-side search, category filter, and sorting.
   - On **Edit**, `quantity` is **read-only for `staff`** (enforced in both UI and FastAPI `PUT /items/{id}` with `403`). `admin` and `inventory_manager` can update `quantity`, including down to `0`.
2. **Restock Board (`/restock-board`)** - Incoming stock Kanban (`REQUESTED` <-> `APPROVED` <-> `ORDERED` -> `RECEIVED`).
   - Moving an order to `RECEIVED` runs inside a PostgreSQL transaction with `pessimistic_write` row locks: `items.quantity` increases once, the card locks, and an `IN` entry is automatically recorded in `stock_ledger`.
   - Includes low-stock-first product search, board search, stage filter, and sorting.
3. **Sell & Ledger (`/stock-ledger`)** - Outgoing stock form (`OUT` only) with product search, reason (`Sale`, `Damaged`, `Lost`, `Supplier Return`), optional customer/note, and live sale value preview.
   - `POST /stock-ledger` rejects direct `IN` requests with `400 Bad Request` so additions flow through Restock Board.
   - The ledger history table displays both `IN` (from received restock orders) and `OUT` (from Sell) entries with search, type/product filters, and sorting.
4. **Users & Roles (`/users`)** - Admin-only page for reviewing `pending` accounts and assigning `staff` or `inventory_manager`.

## Database & JWT Rules

- **Schema ownership:** Alembic (`Fast-API/alembic/versions/`) manages `users` and `items`. NestJS maps `Item` with `synchronize: false` so it never alters FastAPI-owned columns.
- **Shared JWT secret:** `Nest-API/.env` `SECRET_KEY` must match `Fast-API/.env` `SECRET_KEY`.
- **CORS & validation:** `Nest-API/src/main.ts` reads `CORS_ORIGINS` (defaults to `http://localhost:3000`) with `credentials: true` and enables global `ValidationPipe` (`whitelist`, `forbidNonWhitelisted`, `transform`).

## Environment Setup

Copy the template files and fill in your local values (never commit `.env` or `.env.local`):

```powershell
Copy-Item "Fast-API\.env.example" "Fast-API\.env"
Copy-Item "Nest-API\.env.example" "Nest-API\.env"
Copy-Item "web\.env.example" "web\.env.local"
```

Keep `SECRET_KEY` identical in `Fast-API\.env` and `Nest-API\.env`, and match `DATABASE_URL` port `5435` when using `Fast-API\docker-compose.yml`.

## Local Development (Windows PowerShell)

### 1. Start PostgreSQL (via Docker Compose)

```powershell
cd "Fast-API"
docker compose up -d db
```

### 2. Run Alembic Migrations & Start FastAPI (`:8000`)

```powershell
cd "Fast-API"
.\venv\Scripts\python.exe -m alembic upgrade head
.\venv\Scripts\python.exe -m uvicorn app.main:app --reload --port 8000
```

Swagger docs: `http://localhost:8000/docs`

### 3. Start NestJS (`:4000`)

```powershell
cd "Nest-API"
npm install
npm run start:dev
```

### 4. Start Next.js (`:3000`)

```powershell
cd "web"
npm install
npm run dev
```

Open `http://localhost:3000`.

## Key API Endpoints

- **FastAPI (`:8000`)**
  - `POST /auth/signup`, `POST /auth/login`, `POST /auth/google`
  - `GET /users` (admin only)
  - `GET /items` (supports `page`, `limit`, `search`, `category`, `brand`, `sort`), `POST /items`, `GET /items/{id}`, `PUT /items/{id}`, `DELETE /items/{id}` (`admin` / `inventory_manager`)
- **NestJS (`:4000`)**
  - `GET /stock-ledger` (optional `itemId`), `POST /stock-ledger` (`OUT` only)
  - `GET /restock-orders` (optional `status`), `GET /restock-orders/:id`, `POST /restock-orders`, `PATCH /restock-orders/:id/status`, `DELETE /restock-orders/:id` (`admin` / `inventory_manager`, blocked once `RECEIVED`)

## Verification Commands

Run sequentially from the repository root:

```powershell
# FastAPI tests
cd "Fast-API"
.\venv\Scripts\python.exe -m pytest -v

# NestJS build & unit tests
cd "..\Nest-API"
npm run build
npm test

# Web typecheck, lint & production build
cd "..\web"
npx tsc --noEmit
npx eslint src
npm run build

cd ".."
```