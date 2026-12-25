from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.config import ADMIN_EMAIL, ADMIN_PASSWORD, CORS_ORIGINS
from app.core.security import hash_password
from app.database.database import SessionLocal
from app.models.models import User
from app.routers import auth, items, users


# Creates the admin, or resets its password and role, on every start
def create_admin():
    if not (ADMIN_EMAIL and ADMIN_PASSWORD):
        return
    with SessionLocal() as db:
        email = ADMIN_EMAIL.lower()
        user = db.query(User).filter(User.email == email).first()
        if not user:
            user = User(name="Rudra", email=email)
            db.add(user)
        user.password_hash = hash_password(ADMIN_PASSWORD)
        user.role = "admin"
        db.commit()


@asynccontextmanager
async def lifespan(app: FastAPI):
    create_admin()
    yield


app = FastAPI(title="Inventory Service", lifespan=lifespan)

origins = [o.rstrip("/") for o in CORS_ORIGINS if o]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allow_headers=["Authorization", "Content-Type", "Accept"],
)

app.include_router(auth.router)
app.include_router(items.router)
app.include_router(users.router)


@app.get("/health", tags=["Health"])
def health():
    return {"status": "ok"}