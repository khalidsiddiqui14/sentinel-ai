from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
import os

from app.core.database import get_db
from app.core.dependencies import get_current_user
from app.core.security import hash_password, verify_password, create_access_token
from app.models.user import User
from app.schemas.user import UserCreate, UserResponse, UserLogin, TokenResponse

router = APIRouter(prefix="/auth", tags=["Authentication"])

# FIX: Admin sirf ye ek email wala banega, baaki sab hamesha User
ADMIN_EMAIL = os.getenv("ADMIN_EMAIL", "admin@sentinel.ai")

@router.post("/register", response_model=UserResponse, status_code=status.HTTP_201_CREATED)
def register_user(user_data: UserCreate, db: Session = Depends(get_db)):
    existing_user = db.query(User).filter(
        (User.username == user_data.username) | (User.email == user_data.email)
    ).first()

    if existing_user:
        raise HTTPException(status_code=409, detail="Username or email already exists")

    # FIX: FINAL LOGIC - Koi bhi Frontend se role bheje, hum ignore karenge
    # Sirf ADMIN_EMAIL wala hi Admin banega, baaki 100% User
    # Aur agar Admin pehle se hai to admin@sentinel.ai wala bhi User banega
    admin_exists = db.query(User).filter(User.role == "admin").first()
    if user_data.email.lower().strip() == ADMIN_EMAIL.lower() and not admin_exists:
        role = "admin"
    else:
        role = "user"

    full_name = getattr(user_data, "full_name", None) or getattr(user_data, "name", None) or ""

    new_user = User(
        username=user_data.username,
        email=user_data.email,
        hashed_password=hash_password(user_data.password),
        full_name=full_name,
        role=role,  # Frontend ka role yaha kabhi use nahi hoga
        is_active=True,
    )

    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    return new_user

@router.post("/login", response_model=TokenResponse)
def login_user(user_data: UserLogin, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == user_data.email).first()

    if not user or not verify_password(user_data.password, user.hashed_password):
        raise HTTPException(status_code=401, detail="Invalid email or password", headers={"WWW-Authenticate": "Bearer"})

    if getattr(user, "is_active", 1) == 0:
        raise HTTPException(status_code=403, detail="Your account is blocked by Admin. Contact admin.")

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