from pydantic_settings import BaseSettings
from functools import lru_cache


class Settings(BaseSettings):
    """Application settings loaded from environment variables."""

    # Supabase
    supabase_url: str = ""
    supabase_service_key: str = ""

    # LLM
    gemini_api_key: str = ""
    openai_api_key: str = ""

    # CORS
    cors_origins: str = "http://localhost:3000"

    # Browser
    headless: bool = False  # Start headed for debugging

    class Config:
        env_file = ".env"
        env_file_encoding = "utf-8"


@lru_cache
def get_settings() -> Settings:
    """Cached settings instance."""
    return Settings()
