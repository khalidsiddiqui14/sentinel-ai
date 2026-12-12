from sqlalchemy import create_engine
from sqlalchemy.orm import DeclarativeBase, sessionmaker

from app.core.config import settings


def _normalize_url(url: str) -> str:
    # Render kabhi postgres:// deta hai, SQLAlchemy ko postgresql:// chahiye
    if url.startswith("postgres://"):
        return url.replace("postgres://", "postgresql://", 1)
    return url


DATABASE_URL = _normalize_url(settings.DATABASE_URL)

if DATABASE_URL.startswith("sqlite"):
    # Local development
    engine = create_engine(
        DATABASE_URL,
        connect_args={"check_same_thread": False},
    )
else:
    # Postgres (Render)
    engine = create_engine(
        DATABASE_URL,
        pool_pre_ping=True,      # sleep ke baad dead connection khud theek karega
        pool_recycle=300,        # purane connections refresh
        connect_args={"connect_timeout": 10},  # atakne ki jagah error dikhega
    )

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


class Base(DeclarativeBase):
    pass


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()