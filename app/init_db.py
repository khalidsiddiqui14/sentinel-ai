from sqlalchemy import inspect, text

from app.core.database import Base, engine
from app.models import User, Project, scan, Finding


def _add_missing_columns():
    """Purani tables mein naye columns apne aap jod deta hai (create_all ye nahi karta)."""
    inspector = inspect(engine)
    ts_type = "TIMESTAMP" if engine.dialect.name == "postgresql" else "DATETIME"

    wanted = {
        "users": {"avatar": "TEXT", "last_login": ts_type},
        "findings": {"code_snippet": "TEXT"},
        "scans": {"error_message": "TEXT"},
    }

    with engine.begin() as conn:
        for table, cols in wanted.items():
            if table not in inspector.get_table_names():
                continue
            existing = {c["name"] for c in inspector.get_columns(table)}
            for name, col_type in cols.items():
                if name not in existing:
                    conn.execute(text(f"ALTER TABLE {table} ADD COLUMN {name} {col_type}"))
                    print(f"Migration: added {table}.{name}")


def init_db():
    Base.metadata.create_all(bind=engine)
    _add_missing_columns()
    print("SentinelAI database tables created successfully!")

    # Admin account Render env (ADMIN_EMAIL / ADMIN_PASSWORD) se
    from app.core.admin_seed import seed_admin
    seed_admin()


if __name__ == "__main__":
    init_db()