import os
os.environ["SECRET_KEY"] = "test-secret-key"
os.environ["DATABASE_URL"] = "sqlite:///./test.db"
import pytest
from fastapi.testclient import TestClient
from app.database import Base, SessionLocal, engine
from app.main import app
from app.models import User
from app.core.security import hash_password

@pytest.fixture()
def client():
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)
    from sqlalchemy import text
    with engine.begin() as conn:
        conn.execute(text("""
            CREATE TABLE IF NOT EXISTS stock_ledger (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                item_id INTEGER NOT NULL,
                item_name TEXT NOT NULL,
                type TEXT NOT NULL,
                quantity INTEGER NOT NULL,
                note TEXT,
                performed_by INTEGER,
                created_at TEXT DEFAULT CURRENT_TIMESTAMP
            )
        """))
        conn.execute(text("""
            CREATE TABLE IF NOT EXISTS restock_orders (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                item_id INTEGER NOT NULL,
                quantity INTEGER NOT NULL,
                status TEXT NOT NULL DEFAULT 'REQUESTED',
                requested_by INTEGER
            )
        """))
    return TestClient(app)

def login(client, email, password):
    response = client.post("/auth/login", json={"email": email, "password": password})
    return {"Authorization": f"Bearer {response.json()['access_token']}"}

@pytest.fixture()
def staff_headers(client):
    client.post("/auth/signup", json={"name": "Staff", "email": "staff@example.com", "password": "password123"})
    with SessionLocal() as db:
        db.query(User).filter(User.email == "staff@example.com").update({"role": "staff"})
        db.commit()
    return login(client, "staff@example.com", "password123")

@pytest.fixture()
def admin_headers(client):
    with SessionLocal() as db:
        db.add(User(name="Admin", email="admin@example.com", password_hash=hash_password("adminpass123"), role="admin"))
        db.commit()
    return login(client, "admin@example.com", "adminpass123")
@pytest.fixture(autouse=True)
def reset_rate_limiter():
    from app.core.rate_limit import limiter
    limiter._storage.reset()