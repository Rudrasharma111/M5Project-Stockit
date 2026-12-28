cd "R:\Revellabs\Milestone 5\M5Project-Stockit"
@'
# Stockit — Inventory Management System

Full-stack inventory management monorepo with three services sharing a single PostgreSQL database and HS256 JWT secret.

## Architecture

| Service | Stack | Port | Responsibility |
| --- | --- | --- | --- |
| `web` | Next.js 16 (App Router), TypeScript, Tailwind CSS | `3000` | UI, auth session (`localStorage`), API clients |
| `Fast-API` | Python, FastAPI, SQLAlchemy, Alembic | `8000` | Auth (`/auth`), Users (`/users`), Items CRUD (`/items`) |
| `Nest-API` | Node.js, NestJS, TypeORM | `4000` | Stock Ledger (`/stock-ledger`) with pessimistic write locking |
| Database | PostgreSQL (`inventory_db`) | `5435` | Shared tables: `users`, `items`, `stock_ledger` |

- `Fast-API` and `Nest-API` do **not** call each other over HTTP. They share the same `DATABASE_URL` and `SECRET_KEY` (HS256).
- Both backends re-read `users.role` from PostgreSQL on every protected request.

## Auth & Roles

- **JWT Claims:** `{ sub: "<user_id>", role: "<role>", exp: <+60m> }` signed by `Fast-API` and verified by both backends.
- **Roles:** `pending` (blocked with `403` on protected routes), `staff`, `inventory_manager`, `admin`.
- **Google Sign-In:** `POST /auth/google` creates new users with `role = pending`.

## API Overview

### Fast-API (`http://localhost:8000`)
- `POST /auth/signup` — Register user (`role = pending`)
- `POST /auth/login` — Login and return `{ access_token, token_type, role }`
- `POST /auth/google` — Google ID token login
- `GET /users` / role management — Admin only
- `GET /items?page=1&limit=10&search=&category=` — Paginated item list
- `POST /items` — Create item and write `IN` ledger row (`note: "Initial stock"`)
- `GET /items/{item_id}` — Get single item
- `PUT /items/{item_id}` — Update item with row lock (`with_for_update()`); quantity changes require `admin` or `inventory_manager` and log `Manual adjustment`
- `DELETE /items/{item_id}` — Admin or manager only; returns `204`. Rejects with `409` if item has stock history (`OUT` rows or non-initial notes)

### Nest-API (`http://localhost:4000`)
- `GET /stock-ledger` — List movements (`staff` sees only their own `performedBy` rows)
- `POST /stock-ledger` — Record `IN` or `OUT` movement in a transaction with `SELECT ... FOR UPDATE` on `items`; returns `{ entry, updatedQuantity }`
  - `staff` can record `OUT` (sell/deduct)
  - `admin` and `inventory_manager` can record `IN` and `OUT`

## Environment Variables

Configure `.env` / `.env.local` in each service (do **not** commit real secrets):

- **Fast-API:** `DATABASE_URL`, `SECRET_KEY`, `CORS_ORIGINS=http://localhost:3000`
- **Nest-API:** `DATABASE_URL`, `SECRET_KEY`, `CORS_ORIGINS=http://localhost:3000`
- **web:** `NEXT_PUBLIC_FASTAPI_URL=http://localhost:8000`, `NEXT_PUBLIC_NEST_API_URL=http://localhost:4000`

## Setup & Migration Order

Run **Alembic first** (creates `users` and `items`), then **TypeORM** (creates `stock_ledger`):

```powershell
# 1. Fast-API migrations & server
cd Fast-API
alembic upgrade head
uvicorn app.main:app --reload --port 8000

# 2. Nest-API migrations & server
cd ..\Nest-API
npm install
npm run migration:run
npm run start:dev

# 3. Frontend
cd ..\web
npm install
npm run dev