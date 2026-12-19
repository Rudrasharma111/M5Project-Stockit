from fastapi import APIRouter, Depends, HTTPException, Request
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError
from app.core.rate_limit import limiter
from app.database.database import get_db
from app.models.models import User
from app.schemas.schemas import GoogleLoginRequest, LoginRequest, SignupRequest, TokenResponse, UserOut
from app.core.security import create_access_token, hash_password, verify_google_token, verify_password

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


@router.post("/signup", response_model=UserOut, status_code=201)
@limiter.limit("10/minute")
def signup(request: Request, data: SignupRequest, db: Session = Depends(get_db)):
    if find_user(db, data.email):
        raise HTTPException(409, "Email already registered")
    return create_user(db, data.name, data.email, hash_password(data.password))


@router.post("/login", response_model=TokenResponse)
@limiter.limit("10/minute")
def login(request: Request, data: LoginRequest, db: Session = Depends(get_db)):
    user = find_user(db, data.email)
    if not user or not user.password_hash or not verify_password(data.password, user.password_hash):
        raise HTTPException(401, "Wrong email or password")
    return TokenResponse(access_token=create_access_token(user), role=user.role)


@router.post("/google", response_model=TokenResponse)
@limiter.limit("10/minute")
def google_login(request: Request, data: GoogleLoginRequest, db: Session = Depends(get_db)):
    info = verify_google_token(data.id_token)
    user = find_user(db, info["email"])
    if user is None:
        name = info.get("name") or info["email"].split("@")[0]
        user = create_user(db, name, info["email"])
    return TokenResponse(access_token=create_access_token(user), role=user.role)