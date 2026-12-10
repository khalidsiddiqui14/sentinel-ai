from pydantic_settings import BaseSettings, SettingsConfigDict

class Settings(BaseSettings):
    APP_NAME: str = "SentinelAI"
    APP_ENV: str = "production"
    DEBUG: bool = False

    # FIX: Render pe Postgres URL aayega, Local pe SQLite chalega
    # Render Environment me DATABASE_URL set karna hai
    DATABASE_URL: str = "sqlite:///./sentinel_ai.db"

    SECRET_KEY: str = "sentinel-ai-super-secret-key-change-this-in-render-12345"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 1440  # FIX: 30 min se badha ke 24 ghante kar diya

    OLLAMA_BASE_URL: str = "http://localhost:11434"
    OLLAMA_MODEL: str = ""

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

settings = Settings()