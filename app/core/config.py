from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    APP_NAME: str = "SentinelAI"
    APP_ENV: str = "production"
    DEBUG: bool = False

    # Render pe Postgres URL env se aayega, local pe SQLite
    DATABASE_URL: str = "sqlite:///./sentinel_ai.db"

    # Default nahi: Render Environment mein SECRET_KEY dena zaroori hai
    # Local ke liye .env file mein SECRET_KEY=kuch-bhi-lamba likho
    SECRET_KEY: str
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 10080  # 7 din

    # Admin account (Render Environment se aayega)
    ADMIN_EMAIL: str = ""
    ADMIN_PASSWORD: str = ""
    ADMIN_NAME: str = "Administrator"

    # Profile picture limit
    MAX_AVATAR_BYTES: int = 2 * 1024 * 1024  # 2 MB

    OLLAMA_BASE_URL: str = "http://localhost:11434"
    OLLAMA_MODEL: str = ""

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")


settings = Settings()