"""Application dependencies and settings."""

from pydantic_settings import BaseSettings
from functools import lru_cache
from typing import Optional


class Settings(BaseSettings):
    """
    Application settings loaded from environment variables.
    
    Required settings will fail fast on startup if not configured.
    Optional settings have sensible defaults for development.
    """

    # Supabase - TODO: PROJECT SPB - These become required when Supabase is integrated
    supabase_url: Optional[str] = None
    supabase_service_key: Optional[str] = None

    # LLM - Optional, falls back to demo mode if not set
    gemini_api_key: Optional[str] = None
    openai_api_key: Optional[str] = None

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
