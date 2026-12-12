import re
from datetime import datetime
from typing import Literal, Optional

from pydantic import BaseModel, EmailStr, Field, field_validator

# Profile picture: sirf png/jpeg/webp data URL, base64
AVATAR_PATTERN = re.compile(r"^data:image/(png|jpeg|jpg|webp);base64,[A-Za-z0-9+/=]+$")
MAX_AVATAR_CHARS = 2_800_000  # ~2 MB image base64 hone par


class UserCreate(BaseModel):
    username: str = Field(min_length=3, max_length=100)
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)
    full_name: Optional[str] = None
    name: Optional[str] = None
    # role yahan jaan-bujh ke nahi hai: register karne wala hamesha "user" banega

    model_config = {"extra": "ignore"}


class UserResponse(BaseModel):
    id: int
    username: str
    email: EmailStr
    full_name: Optional[str] = None
    role: str = "user"
    is_active: bool = True
    created_at: Optional[datetime] = None
    last_login: Optional[datetime] = None
    avatar: Optional[str] = None

    model_config = {"from_attributes": True}


class UserListItem(BaseModel):
    """Admin ki users list ke liye: avatar nahi (list heavy na ho)."""
    id: int
    username: str
    email: EmailStr
    full_name: Optional[str] = None
    role: str = "user"
    is_active: bool = True
    created_at: Optional[datetime] = None
    last_login: Optional[datetime] = None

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


class ProfileUpdate(BaseModel):
    full_name: Optional[str] = Field(default=None, max_length=255)
    avatar: Optional[str] = None  # data URL; None = no change, "" = remove

    @field_validator("avatar")
    @classmethod
    def check_avatar(cls, v):
        if v is None or v == "":
            return v
        if len(v) > MAX_AVATAR_CHARS:
            raise ValueError("Image too large (max 2 MB)")
        if not AVATAR_PATTERN.match(v):
            raise ValueError("Only PNG, JPEG or WEBP images allowed")
        return v


class PasswordChange(BaseModel):
    current_password: str
    new_password: str = Field(min_length=8, max_length=128)


class AdminUserUpdate(BaseModel):
    role: Optional[Literal["admin", "user"]] = None
    is_active: Optional[bool] = None
    full_name: Optional[str] = Field(default=None, max_length=255)