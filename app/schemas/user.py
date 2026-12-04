from pydantic import BaseModel, EmailStr, Field
from typing import Optional

class UserCreate(BaseModel):
    username: str = Field(min_length=3, max_length=100)
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)
    # Frontend se ye 3 me se jo bhi aaye, sab accept karo - warna 422 aayega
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
    is_active: int = 1
    created_at: Optional[str] = None

    model_config = {"from_attributes": True}

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    # Login me ye sab bhi return hoga - taaki Frontend ko pata chale Admin hai ya User
    role: Optional[str] = "user"
    email: Optional[str] = None
    username: Optional[str] = None
    full_name: Optional[str] = None
    user_id: Optional[int] = None

    model_config = {"extra": "ignore"}