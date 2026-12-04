from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import hash_password, verify_password, create_access_token
from app.models.user import User
from app.schemas.user import UserCreate, UserResponse, UserLogin, TokenResponse

router = APIRouter(prefix="/auth", tags=["Authentication"])

@router.post("/register", response_model=UserResponse, status_code=status.HTTP_201_CREATED)
def register_user(user_data: UserCreate, db: Session = Depends(get_db)):
    existing_user = db.query(User).filter(
        (User.username == user_data.username) | (User.email == user_data.email)
    ).first()

    if existing_user:
        raise HTTPException(status_code=409, detail="Username or email already exists")

    # Pehla user Admin banega, baaki sab User - taaki pehle se hi ek Admin ho
    users_count = db.query(User).count()
    role = "admin" if users_count == 0 else "user"

    # full_name / name dono handle karo - Frontend se jo bhi aaye
    full_name = getattr(user_data, "full_name", None) or getattr(user_data, "name", None) or ""

    new_user = User(
        username=user_data.username,
        email=user_data.email,
        hashed_password=hash_password(user_data.password),
        full_name=full_name,
        role=role,
        is_active=1,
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

    # Token me role bhi daal diya - taaki har request me pata chale Admin hai ya User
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
def get_current_user_info(db: Session = Depends(get_db)):
    # Frontend isse check karega ki kaun login hai - Admin ya User
    # NOTE: Yaha tumhara get_current_user dependency use karo agar hai
    # Agar nahi hai to isko aise hi rehne do, main App.jsx me localStorage se role lunga
    return {"message": "Use /auth/login response role"}