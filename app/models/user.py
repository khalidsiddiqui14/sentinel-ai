from datetime import datetime

from sqlalchemy import DateTime, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column

from app.core.database import Base


class User(Base):
    __tablename__ = "users"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    username: Mapped[str] = mapped_column(String(100), unique=True, index=True)
    email: Mapped[str] = mapped_column(String(255), unique=True, index=True)
    hashed_password: Mapped[str] = mapped_column(String(255))
    full_name: Mapped[str | None] = mapped_column(String(255), nullable=True, default=None)
    role: Mapped[str] = mapped_column(String(20), default="user")  # "admin" ya "user"
    is_active: Mapped[int] = mapped_column(Integer, default=1)  # 1 = active, 0 = blocked
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.now)

    # NAYE: profile picture (base64 data URL, max 2 MB) aur last login
    avatar: Mapped[str | None] = mapped_column(Text, nullable=True, default=None)
    last_login: Mapped[datetime | None] = mapped_column(DateTime, nullable=True, default=None)