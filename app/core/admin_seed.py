from sqlalchemy import func

from app.core.config import settings
from app.core.database import SessionLocal
from app.core.security import hash_password
from app.models.user import User


def seed_admin():
    """Server start pe Render env ke ADMIN_EMAIL/ADMIN_PASSWORD se admin banata hai."""
    email = settings.ADMIN_EMAIL.lower().strip()
    password = settings.ADMIN_PASSWORD

    if not email or not password:
        print("Admin seed skipped: ADMIN_EMAIL / ADMIN_PASSWORD not set")
        return

    db = SessionLocal()
    try:
        user = db.query(User).filter(func.lower(User.email) == email).first()
        if user:
            if user.role != "admin" or not user.is_active:
                user.role = "admin"
                user.is_active = 1
                db.commit()
                print(f"Admin seed: promoted {email} to admin")
            return

        db.add(User(
            username="admin",
            email=email,
            hashed_password=hash_password(password),
            full_name=settings.ADMIN_NAME,
            role="admin",
            is_active=1,
        ))
        db.commit()
        print(f"Admin seed: created admin {email}")
    finally:
        db.close()