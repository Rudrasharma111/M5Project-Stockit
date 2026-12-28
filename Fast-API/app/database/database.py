# PostgreSQL connection (inventory_db, port 5435) and the DB helpers shared by all routers.
# Used by the FastAPI app on port 8000.
from fastapi import HTTPException
from sqlalchemy import create_engine
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session, declarative_base, sessionmaker

from app.config import DATABASE_URL

engine = create_engine(DATABASE_URL)
SessionLocal = sessionmaker(bind=engine)
Base = declarative_base()


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def get_or_404(db: Session, model, row_id: int, message: str, lock: bool = False):
    row = db.get(model, row_id, with_for_update=lock)
    if row is None:
        raise HTTPException(404, message)
    return row


def save_or_409(db: Session, action, message: str) -> None:
    try:
        action()
    except IntegrityError:
        db.rollback()
        raise HTTPException(409, message)