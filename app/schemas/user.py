from pydantic import BaseModel, EmailStr, Field
from typing import Optional
from datetime import datetime

class UserCreate(BaseModel):
    username: str = Field(min_length=3, max_length=100)
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)
    full_name: Optional[str] = None
    name: Optional[str] = None
    role: Optional[str] = "user"

    model_config = {"extra": "ignore"}

class UserResponse(BaseModel):
    id: int
    username: str
    email: EmailStr
    full_name: Optional[str] = None
    role: str = "user"
    is_active: bool = True  # <-- FIX: int nahi, bool kar diya
    created_at: Optional[datetime] = None  # <-- FIX: str nahi, datetime kar diya

    model_config = {"from_attributes": True}

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    role: Optional[str] = "user"
    email: Optional[str] = None
    username: Optional[str] = None
    full_name: Optional[str] = None
    user_id: Optional[int] = None

    model_config = {"extra": "ignore"}