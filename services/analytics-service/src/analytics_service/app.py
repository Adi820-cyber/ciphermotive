"""Analytics Service — FastAPI application factory."""
from __future__ import annotations
from contextlib import asynccontextmanager
from collections.abc import AsyncGenerator
import structlog
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from shared_utils.db import PostgresManager
from analytics_service.config import settings
from analytics_service.routers import health, analytics

logger = structlog.get_logger(__name__)

postgres_manager = PostgresManager(url=settings.POSTGRES_URI)

@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncGenerator[None, None]:
    logger.info("Starting Analytics Service", env=settings.APP_ENV, port=settings.PORT)
    # Postgres engine is initialized lazily or we can call a warmup if needed
    yield
    await postgres_manager.close()
    logger.info("Analytics Service shut down")


def create_app() -> FastAPI:
    app = FastAPI(
        title="CypherMotive Analytics Service",
        description="Transaction aggregation and volume analysis engine.",
        version="0.1.0",
        docs_url="/api/docs" if settings.APP_DEBUG else None,
        lifespan=lifespan,
    )

    app.state.postgres = postgres_manager

    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.CORS_ORIGINS,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    app.include_router(health.router, tags=["Health"])
    app.include_router(analytics.router, prefix="/api/v1/analytics", tags=["Analytics"])

    return app

app = create_app()
