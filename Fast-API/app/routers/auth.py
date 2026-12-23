from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.core.security import create_access_token, hash_password, verify_google_token, verify_password
from app.database.database import get_db
from app.models.models import User
from app.schemas.schemas import GoogleLoginRequest, LoginRequest, SignupRequest, TokenResponse, UserOut

router = APIRouter(prefix="/auth", tags=["Auth"])


def find_user(db: Session, email: str) -> User | None:
    return db.query(User).filter(User.email == email.lower()).first()


def create_user(db: Session, name: str, email: str, password_hash: str | None = None) -> User:
    user = User(name=name, email=email.lower(), password_hash=password_hash, role="pending")
    db.add(user)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(409, "Email already registered")
    db.refresh(user)
    return user


def _issue_token(user: User) -> TokenResponse:
    return TokenResponse(access_token=create_access_token(user), role=user.role)


@router.post("/signup", response_model=UserOut, status_code=201)
def signup(data: SignupRequest, db: Session = Depends(get_db)):
    return create_user(db, data.name, data.email, hash_password(data.password))


@router.post("/login", response_model=TokenResponse)
def login(data: LoginRequest, db: Session = Depends(get_db)):
    user = find_user(db, data.email)
    if not user or not user.password_hash or not verify_password(data.password, user.password_hash):
        raise HTTPException(401, "Wrong email or password")
    return _issue_token(user)


@router.post("/google", response_model=TokenResponse)
def google_login(data: GoogleLoginRequest, db: Session = Depends(get_db)):
    info = verify_google_token(data.id_token)
    email = info["email"]
    user = find_user(db, email) or create_user(db, info.get("name") or email.split("@")[0], email)
    return _issue_token(user)