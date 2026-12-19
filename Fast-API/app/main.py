import os
from contextlib import asynccontextmanager
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import HTMLResponse, JSONResponse
from slowapi.errors import RateLimitExceeded
from app.config import ADMIN_EMAIL, ADMIN_PASSWORD, GOOGLE_CLIENT_ID
from app.core.rate_limit import limiter
from app.database.database import SessionLocal
from app.pages.login_page import LOGIN_PAGE
from app.models.models import User
from app.routers import auth, items, users
from app.core.security import hash_password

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
app.state.limiter = limiter
@app.exception_handler(RateLimitExceeded)
async def rate_limit_handler(request: Request, exc: RateLimitExceeded):
    return JSONResponse(
        status_code=429,
        content={"detail": "Too many attempts. Please wait a minute and try again."},
    )

_cors_raw = os.getenv("CORS_ORIGINS", "http://localhost:3000,http://127.0.0.1:3000")
_cors_origins = [o.strip().rstrip("/") for o in _cors_raw.split(",") if o.strip()]

app.add_middleware(
    CORSMiddleware,
    allow_origins=_cors_origins,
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

@app.get("/login", response_class=HTMLResponse, include_in_schema=False)
def login_page():
    if not GOOGLE_CLIENT_ID:
        return HTMLResponse("Google login is not configured. Set GOOGLE_CLIENT_ID in .env", status_code=503)
    return LOGIN_PAGE.replace("YOUR_GOOGLE_CLIENT_ID", GOOGLE_CLIENT_ID)