"""Application settings."""

from __future__ import annotations
from pydantic import field_validator
from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    APP_ENV: str = "development"
    APP_DEBUG: bool = True
    PORT: int = 8005

    MONGODB_URI: str = "mongodb://localhost:27017/osint_db"
    REDIS_URL: str = "redis://localhost:6379/0"

    CHAINABUSE_API_KEY: str = ""
    INTELX_API_KEY: str = ""
    INTELX_URL: str = "https://free.intelx.io"

    CORS_ORIGINS: list[str] = ["http://localhost:3000", "http://localhost:5173"]
    PROMETHEUS_ENABLED: bool = True

    @field_validator("CORS_ORIGINS", mode="before")
    @classmethod
    def parse_cors(cls, v: str | list[str]) -> list[str]:
        if isinstance(v, str):
            return [o.strip() for o in v.split(",")]
        return v

    model_config = {"env_file": ".env", "env_file_encoding": "utf-8", "case_sensitive": True}


settings = Settings()
