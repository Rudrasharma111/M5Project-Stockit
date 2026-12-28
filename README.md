Markdown
# Stockit — Inventory Management System

Full-stack inventory management monorepo with three services (`web`, `Fast-API`, `Nest-API`) sharing a single PostgreSQL database (`inventory_db`) and an HS256 JWT secret.

## Architecture & Data Flow

| Service | Stack | Port | Responsibility |
| :--- | :--- | :--- | :--- |
| `web` | Next.js 16 (App Router), TypeScript, Tailwind CSS | `3000` | Dashboard UI (`ItemsManager`), `AuthContext`, `localStorage` session, modular API clients (`client.ts`, `authApi.ts`, `itemsApi.ts`, `usersApi.ts`, `stockLedgerApi.ts`) |
| `Fast-API` | Python, FastAPI, SQLAlchemy, Alembic | `8000` | Authentication (`/auth`), Users (`/users`), Items CRUD (`/items`), initial stock ledger entry |
| `Nest-API` | Node.js, NestJS, TypeORM | `4000` | Stock Ledger (`/stock-ledger`) movements with pessimistic write locking |
| Database | PostgreSQL 16 Alpine (`inventory_db`) | `5435` | Shared tables: `users`, `items`, `stock_ledger`, `alembic_version` |

### Key Design Boundaries
- **No cross-service HTTP calls:** `Fast-API` and `Nest-API` do not call each other over HTTP; both connect to the same `DATABASE_URL` and verify tokens with the same HS256 `SECRET_KEY`.
- **Live role re-verification:** Both backends re-read `users.role` from PostgreSQL on every protected request so role changes take effect without waiting for token expiry.
- **Migration ownership:** Alembic manages `users`, `items`, and `alembic_version`; TypeORM manages `stock_ledger`.

## Monorepo Structure

```text
M5Project-Stockit/
├── Fast-API/
│   └── app/
│       ├── core/          # security, config, DB session
│       ├── routers/       # auth, users, items
│       └── schemas/       # Pydantic request/response models
├── Nest-API/
│   └── src/
│       ├── auth/          # JWT strategy & auth module
│       ├── items/         # TypeORM Item entity
│       └── stock-ledger/  # controller, service, DTO, entity, module
└── web/
    └── src/
        ├── app/           # App Router routes (login, signup, items, users, error)
        ├── components/    # Sidebar, landing sections, UI primitives
        ├── features/      # AuthContext, ItemsManager, tables/forms, *Api.ts
        ├── lib/           # client.ts (shared request wrapper & 401 handling)
        └── types/         # types.ts
Auth & RBAC
JWT Claims: { sub: "<user_id>", role: "<role>", exp: <+60m> } signed by Fast-API and verified by both backends.

Role Matrix:

pending — Blocked with 403 Forbidden on protected routes.

staff — Can view items, edit metadata (name, category) when quantity is unchanged, record OUT movements, and view only their own performedBy rows in /stock-ledger.

inventory_manager — Can manage items (including quantity edits and DELETE when history rules pass) and record both IN and OUT movements.

admin — Full access, including /users role management.

Google Sign-In: POST /auth/google creates new accounts with role = pending until approved by an admin.

API Overview
Fast-API (http://localhost:8000)
POST /auth/signup — Register user (role = pending)

POST /auth/login — Authenticate and return { access_token, token_type, role }

POST /auth/google — Google ID token login

GET /users / role management — Admin only

GET /items?page=1&limit=10&search=&category= — Paginated item list (page >= 1 validated with 422 on invalid bounds)

POST /items — Create item and write IN ledger row (note: "Initial stock")

GET /items/{item_id} — Get single item

PUT /items/{item_id} — Update item with row lock (with_for_update()); quantity deltas reject staff with 403 and log "Manual adjustment"

DELETE /items/{item_id} — Admin or inventory_manager only; returns 204. Rejects with 409 if item has stock history (OUT rows or non-initial notes)

Nest-API (http://localhost:4000)
GET /stock-ledger — List movements (staff sees only their own performedBy rows)

POST /stock-ledger — Record IN or OUT movement inside a transaction with SELECT ... FOR UPDATE on items; returns { entry, updatedQuantity }

staff can record OUT (sell/deduct)

admin and inventory_manager can record IN and OUT

Environment Variables
Configure .env / .env.local in each service (do not commit real secrets):

Fast-API (.env): DATABASE_URL, SECRET_KEY, CORS_ORIGINS=http://localhost:3000

Nest-API (.env): DATABASE_URL, SECRET_KEY, CORS_ORIGINS=http://localhost:3000

web (.env.local): NEXT_PUBLIC_FASTAPI_URL=http://localhost:8000, NEXT_PUBLIC_NEST_API_URL=http://localhost:4000

Setup & Migration Order
Run Alembic first (creates users and items), then TypeORM (creates stock_ledger):

1. Fast-API migrations & server
PowerShell
cd "R:\Revellabs\Milestone 5\M5Project-Stockit\Fast-API"
alembic upgrade head
uvicorn app.main:app --reload --port 8000
2. Nest-API migrations & server
PowerShell
cd "R:\Revellabs\Milestone 5\M5Project-Stockit\Nest-API"
npm install
npm run migration:run
npm run start:dev
3. Frontend (web)
PowerShell
cd "R:\Revellabs\Milestone 5\M5Project-Stockit\web"
npm install
npm run dev