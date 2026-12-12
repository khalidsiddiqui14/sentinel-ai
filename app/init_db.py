from sqlalchemy import inspect, text

from app.core.database import Base, engine
from app.models import User, Project, scan, Finding


def _add_missing_user_columns():
    """users table mein naye columns (avatar, last_login) apne aap jod deta hai."""
    inspector = inspect(engine)
    if "users" not in inspector.get_table_names():
        return

    existing = {col["name"] for col in inspector.get_columns("users")}
    dialect = engine.dialect.name
    ts_type = "TIMESTAMP" if dialect == "postgresql" else "DATETIME"

    wanted = {
        "avatar": "TEXT",
        "last_login": ts_type,
    }

    with engine.begin() as conn:
        for name, col_type in wanted.items():
            if name not in existing:
                conn.execute(text(f"ALTER TABLE users ADD COLUMN {name} {col_type}"))
                print(f"Migration: added users.{name}")


def init_db():
    Base.metadata.create_all(bind=engine)
    _add_missing_user_columns()
    print("SentinelAI database tables created successfully!")

    # Admin account Render env (ADMIN_EMAIL / ADMIN_PASSWORD) se
    from app.core.admin_seed import seed_admin
    seed_admin()


if __name__ == "__main__":
    init_db()