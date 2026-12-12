from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.dependencies import get_current_user
from app.core.security import hash_password, verify_password, create_access_token
from app.models.user import User
from app.schemas.user import UserCreate, UserResponse, UserLogin, TokenResponse

router = APIRouter(prefix="/auth", tags=["Authentication"])


@router.post("/register", response_model=UserResponse, status_code=status.HTTP_201_CREATED)
def register_user(user_data: UserCreate, db: Session = Depends(get_db)):
    email = user_data.email.lower().strip()
    username = user_data.username.strip()

    existing_user = db.query(User).filter(
        (func.lower(User.username) == username.lower()) | (func.lower(User.email) == email)
    ).first()

    if existing_user:
        raise HTTPException(status_code=409, detail="Username or email already exists")

    full_name = user_data.full_name or user_data.name or ""

    new_user = User(
        username=username,
        email=email,
        hashed_password=hash_password(user_data.password),
        full_name=full_name,
        role="user",      # register se hamesha user. Admin sirf seed se banta hai
        is_active=1,
    )

    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    return new_user


@router.post("/login", response_model=TokenResponse)
def login_user(user_data: UserLogin, db: Session = Depends(get_db)):
    email = user_data.email.lower().strip()
    user = db.query(User).filter(func.lower(User.email) == email).first()

    if not user or not verify_password(user_data.password, user.hashed_password):
        raise HTTPException(
            status_code=401,
            detail="Invalid email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )

    if not user.is_active:
        raise HTTPException(status_code=403, detail="Your account is blocked by Admin. Contact admin.")

    user.last_login = datetime.now()
    db.commit()

    access_token = create_access_token({"sub": str(user.id), "role": user.role, "email": user.email})

    return {
        "access_token": access_token,
        "token_type": "bearer",
        "role": user.role,
        "email": user.email,
        "username": user.username,
        "full_name": user.full_name or "",
        "user_id": user.id,
    }


@router.get("/me", response_model=UserResponse)
def get_current_user_info(current_user: User = Depends(get_current_user)):
    return current_user