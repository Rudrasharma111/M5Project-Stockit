# Stockit — Warehouse Inventory Management System

Stockit is a **quantity-based warehouse / godown inventory system** built as a monorepo. It tracks stock coming in, going out and being restocked. There is no pricing, invoicing or billing logic.

- **`web/`** — Next.js (App Router), TypeScript, Tailwind CSS
- **`Fast-API/`** — FastAPI, SQLAlchemy, Alembic: auth, users and roles, items
- **`Nest-API/`** — NestJS, TypeORM: stock ledger and restock orders
- **PostgreSQL** — one shared database used by both backends

---

## Contents

1. [Application Overview](#application-overview)
2. [Architecture Diagram](#architecture-diagram)
3. [API Ownership](#api-ownership)
4. [Authentication Flow](#authentication-flow)
5. [Setup & Run Instructions](#setup--run-instructions)

Also covered: [Database](#database), [Exploration Tasks](#exploration-tasks), [Environment Variables](#environment-variables), [Testing](#testing), [Troubleshooting](#troubleshooting).

---

## Application Overview

Stockit separates **catalog and identity** (who can log in, what items exist) from **day-to-day stock operations** (selling stock without overselling, requesting and receiving restocks).

- New users sign up as `pending`. An admin approves them by assigning a role.
- Staff record sales (`OUT`) and request restocks. Managers and admins approve and receive restocks and adjust quantities.
- Stock can only go **up** through a received restock order or an admin/manager manual adjustment. It goes **down** through a sale or a manual adjustment. Every change is written to the stock ledger.

**Core invariant:** `items.quantity == SUM(stock_ledger IN) - SUM(stock_ledger OUT)`

---

## Architecture Diagram

### System overview

```text
                         +-----------------------+
                         |     User Browser      |
                         +-----------+-----------+
                                     |
                                     v
              +--------------------------------------------+
              |         FRONTEND   (web/  :3000)           |
              |   Next.js App Router + TypeScript +        |
              |   Tailwind CSS                             |
              +----------+-----------------------+---------+
                         |                       |
          REST + Bearer JWT                      REST + Bearer JWT
                         |                       |
                         v                       v
   +-------------------------------+   +--------------------------------+
   |  FastAPI  (Fast-API/  :8000)  |   |  NestJS  (Nest-API/  :4000)    |
   |                               |   |                                |
   |  - Signup / Login / Google    |   |  - Stock Ledger (OUT sales)    |
   |  - Users and Roles            |   |  - Restock Orders workflow     |
   |  - Items CRUD                 |   |  - Receive stock (IN)          |
   +---------------+---------------+   +----------------+---------------+
                   |                                    |
        SQLAlchemy + Alembic                 TypeORM + row locks
                   |                                    |
                   +------------------+-----------------+
                                      |
                                      v
                       +-------------------------------+
                       |  PostgreSQL  (:5435)          |
                       |  database: inventory_db       |
                       |                               |
                       |  users          items         |
                       |  stock_ledger   restock_orders|
                       +-------------------------------+

   Browser-side extras: Google Sign-In, Google Maps, Google Analytics
```

### Login and restock flow

```text
User          Next.js           FastAPI            NestJS           PostgreSQL
 |  login        |                 |                 |                  |
 |-------------->|  POST /auth/login or /auth/google |                  |
 |               |---------------->|  verify user    |                  |
 |               |                 |------------------------------------>|
 |               |<----------------|  JWT (sub, role, exp)              |
 |               |                 |                 |                  |
 | drag order    |                 |                 |                  |
 | to RECEIVED   |  PATCH /restock-orders/:id/status (Bearer JWT)       |
 |-------------->|---------------------------------->|  read live role  |
 |               |                 |                 |----------------->|
 |               |                 |                 |  BEGIN           |
 |               |                 |                 |  lock order+item |
 |               |                 |                 |  quantity += qty |
 |               |                 |                 |  insert IN row   |
 |               |                 |                 |  COMMIT          |
 |               |<----------------------------------|  order + new qty |
 |<--------------|                 |                 |                  |
```

---

## API Ownership

| Area | Owner | Notes |
| :--- | :--- | :--- |
| Signup, login, Google login | FastAPI | The only place tokens are issued |
| Users and roles | FastAPI | Admin only |
| Items (catalog, quantity) | FastAPI | Also writes `Initial stock` and `Manual adjustment` rows to `stock_ledger` in the same transaction as the item change |
| Sales (`OUT`) | NestJS | Row-locked transaction |
| Restock orders, receiving stock (`IN`) | NestJS | Row-locked transaction |
| Reading ledger and restock history | NestJS | |

**Table ownership:** Alembic (FastAPI) creates `users` and `items`. The NestJS migration creates `stock_ledger` and `restock_orders`. Both services read and write the tables they need, because they share one database.

### FastAPI endpoints (`http://localhost:8000`, Swagger UI at `/docs`)

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| POST | `/auth/signup` | Public, 10/min | Register; role starts as `pending` |
| POST | `/auth/login` | Public, 10/min | Returns `access_token` and `role` |
| POST | `/auth/google` | Public, 10/min | Google ID-token login (audience and `email_verified` checked) |
| GET | `/users` | admin | List users |
| PATCH | `/users/{id}/role` | admin | Set role to `inventory_manager` or `staff` (admin role cannot be changed) |
| GET | `/items` | any approved role | Paginated list: `page`, `limit` (max 100), `search`, `category`, `brand`, `sort` (`id_asc`, `id_desc`, `name_asc`, `name_desc`, `qty_asc`, `qty_desc`) |
| GET | `/items/{id}` | any approved role | One item |
| POST | `/items` | any approved role | Create item; logs `IN` / `Initial stock` |
| PUT | `/items/{id}` | any approved role | Edit name, category, brand. Changing quantity needs admin or manager and logs `Manual adjustment`; staff get 403 |
| DELETE | `/items/{id}` | admin, inventory_manager | 204 if the item only has its `Initial stock` row; 409 if it has sales, adjustments or restock orders |
| GET | `/health` | Public | Health check |

### NestJS endpoints (`http://localhost:4000`)

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| POST | `/stock-ledger` | any approved role | Record an `OUT` movement (sale). `IN` is rejected with 400; oversell is rejected with 400 |
| GET | `/stock-ledger` | any approved role | `?itemId=&limit=` (default 100, max 500) |
| POST | `/restock-orders` | any approved role | Create a `REQUESTED` order |
| GET | `/restock-orders` | any approved role | `?status=&limit=` (default 100, max 500) |
| GET | `/restock-orders/:id` | any approved role | One order |
| PATCH | `/restock-orders/:id/status` | admin, inventory_manager | Move status; `RECEIVED` adds stock and logs an `IN` row |
| DELETE | `/restock-orders/:id` | admin, inventory_manager | Not allowed once `RECEIVED` |
| GET | `/health` | Public | Health check |

**Restock status flow:** `REQUESTED` ⇄ `APPROVED` ⇄ `ORDERED` → `RECEIVED`. `RECEIVED` is final. Skipping a step returns 400.

---

## Authentication Flow

1. The user logs in once on **FastAPI** (`/auth/login` or `/auth/google`).
2. FastAPI signs an **HS256 JWT** with claims `sub` (user id), `role` and `exp` (60 minutes).
3. The frontend sends it as `Authorization: Bearer <token>` to **both** FastAPI and NestJS.
4. NestJS verifies the token with the same `SECRET_KEY`.
5. On every request **both services re-read the user's role from PostgreSQL**; the token's `role` claim is not trusted:
   - deleted user: `401`
   - `pending` user: `403`
   - promoted or demoted users get their new permissions immediately
6. The frontend clears the stored `token` and `role` and redirects to `/login` when either API returns `401`.

### Role permissions

| Action | admin | inventory_manager | staff | pending |
| :--- | :---: | :---: | :---: | :---: |
| View items, ledger, restock board | Yes | Yes | Yes | No |
| Create item, edit name/category/brand | Yes | Yes | Yes | No |
| Change item quantity directly | Yes | Yes | No | No |
| Delete item (only if untouched) | Yes | Yes | No | No |
| Record sale (`OUT`) | Yes | Yes | Yes | No |
| Create restock request | Yes | Yes | Yes | No |
| Approve / order / receive / delete restock | Yes | Yes | No | No |
| Manage users and roles | Yes | No | No | No |

---

## Database

| Table | Created by | Key points |
| :--- | :--- | :--- |
| `users` | Alembic | unique email, `role`, nullable `password_hash` (Google users) |
| `items` | Alembic | `name`, `category`, `brand`, `quantity` (CHECK `>= 0`), `created_by` FK to `users` |
| `stock_ledger` | NestJS migration | `item_id` FK `ON DELETE RESTRICT`, `type` CHECK `IN`/`OUT`, `quantity` CHECK `> 0`, `note`, `performed_by`, `created_at` |
| `restock_orders` | NestJS migration | `item_id` FK `ON DELETE RESTRICT`, `status` CHECK, `requested_qty` CHECK `1..10000`, timestamps |

Concurrency: sales and `RECEIVED` transitions run in a transaction with `pessimistic_write` row locks. FastAPI edit and delete also lock the item row.

The NestJS migration **fails fast** with a clear message if the `items` table does not exist yet.

---

## Exploration Tasks

1. **Role-based UI** — sidebar, item actions, restock board and the users page change per role; `pending` users see a waiting screen.
2. **Public API (Google Maps)** — `/warehouse` shows the warehouse on a Google Map, with fallbacks for a missing key or coordinates, a script load error and key/billing failures.
3. **Analytics (Google Analytics)** — page views and restock events through `gtag`; disabled automatically when `NEXT_PUBLIC_GA_ID` is empty.
4. **Tailwind animations** — fade-up keyframes, animated sidebar width, pulse loading states.
5. **Drag and drop** — the restock board supports HTML5 drag and drop between columns (valid moves only, admin/manager only), with buttons as a fallback.

---

## Environment Variables

Copy each `.env.example` to `.env` (or `.env.local` for `web/`) and edit it.

**`Fast-API/.env`**

```env
SECRET_KEY=<long random string>
DATABASE_URL=postgresql://postgres:postgres@localhost:5435/inventory_db
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=<choose a strong password>
CORS_ORIGINS=http://localhost:3000
GOOGLE_CLIENT_ID=
POSTGRES_USER=postgres
POSTGRES_PASSWORD=postgres
POSTGRES_DB=inventory_db
```

`ADMIN_EMAIL` / `ADMIN_PASSWORD` create (or reset) the admin account every time FastAPI starts. The `POSTGRES_*` values are used by `docker-compose.yml`.

**`Nest-API/.env`**

```env
PORT=4000
CORS_ORIGINS=http://localhost:3000
DATABASE_URL=postgresql://postgres:postgres@localhost:5435/inventory_db
SECRET_KEY=<same value as Fast-API/.env>
```

**`web/.env.local`**

```env
NEXT_PUBLIC_FASTAPI_URL=http://localhost:8000
NEXT_PUBLIC_NEST_API_URL=http://localhost:4000
NEXT_PUBLIC_GOOGLE_CLIENT_ID=
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=
NEXT_PUBLIC_WAREHOUSE_NAME=Stockit Main Inventory
NEXT_PUBLIC_WAREHOUSE_LAT=
NEXT_PUBLIC_WAREHOUSE_LNG=
NEXT_PUBLIC_GA_ID=
```

`SECRET_KEY` and `DATABASE_URL` **must be identical** in both backends. Variables starting with `NEXT_PUBLIC_` are visible in the browser, so never put private secrets there; restrict the Maps key by HTTP referrer.

---

## Setup & Run Instructions

**Prerequisites:** Node.js **>= 24.9**, Python 3.11+, PostgreSQL 15+ (or Docker).

### 0. Database

Use your own PostgreSQL, or start the one from `Fast-API/docker-compose.yml`:

```powershell
cd Fast-API
docker compose up -d db
```

### 1. FastAPI — run Alembic FIRST

```powershell
cd Fast-API
python -m venv venv
.\venv\Scripts\activate          # macOS/Linux: source venv/bin/activate
pip install -r requirements.txt
alembic upgrade head
uvicorn app.main:app --reload --port 8000
```

### 2. NestJS — run TypeORM migration SECOND

NestJS migrations add foreign keys to `items`, so Alembic must have run first. The migration runs from the compiled `dist/` folder, so build before migrating.

```powershell
cd Nest-API
npm install
npm run build
npm run migration:run
npm run start:dev
```

### 3. Frontend

```powershell
cd web
npm install
npm run dev
```

Open http://localhost:3000 and log in with the `ADMIN_EMAIL` / `ADMIN_PASSWORD` you set.

---

## Testing

```powershell
cd Fast-API;  .\venv\Scripts\python.exe -m pytest -q
cd Nest-API;  npm test; npm run build
cd web;       npx tsc --noEmit; npm run lint; npm run build
```

`npm run build` in `web/` downloads Google Fonts, so it needs internet access.

---

## Troubleshooting

- **`Missing "items" table` on `npm run migration:run`** — run `alembic upgrade head` in `Fast-API/` first.
- **Migration says no migrations found** — run `npm run build` in `Nest-API/` first.
- **`npm test` fails with `Must use import to load ES Module`** — upgrade to Node.js 24.9 or newer.
- **`429 Too Many Requests` on login** — auth routes allow 10 requests per minute per IP; wait a minute.
- **Map shows a key or billing error** — enable the Maps JavaScript API and billing in Google Cloud, and allow `http://localhost:3000/*` for the key.
- **Forgot admin password** — change `ADMIN_PASSWORD` in `Fast-API/.env` and restart FastAPI.
### Recent Updates (`refactor/remove-restock`)
- Removed the `restock-orders` module from `Nest-API` and added the `DropRestockOrders` migration (`1797658466613-DropRestockOrders.ts`).
- Removed the `restock-board` page and `restock-orders` feature files/types from `web`.
- Updated `UsersTable` with role badges, per-row role selection dropdowns, `admin` account protection, and save loading states.
