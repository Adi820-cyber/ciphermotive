"""OSINT Service — FastAPI application factory."""

from __future__ import annotations
from contextlib import asynccontextmanager
from collections.abc import AsyncGenerator

import structlog
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from shared_utils.db import MongoManager, RedisManager
from osint_service.config import settings
from osint_service.routers import health, osint

logger = structlog.get_logger(__name__)

mongo_manager = MongoManager(uri=settings.MONGODB_URI)
redis_manager = RedisManager(url=settings.REDIS_URL)

@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncGenerator[None, None]:
    logger.info("Starting OSINT Service", env=settings.APP_ENV, port=settings.PORT)
    await mongo_manager.initialize()
    await redis_manager.initialize()
    yield
    await redis_manager.close()
    await mongo_manager.close()
    logger.info("OSINT Service shut down")


def create_app() -> FastAPI:
    app = FastAPI(
        title="CypherMotive OSINT Service",
        description="OSINT findings and attribution engine.",
        version="0.1.0",
        docs_url="/api/docs" if settings.APP_DEBUG else None,
        lifespan=lifespan,
    )

    app.state.mongo = mongo_manager
    app.state.redis = redis_manager

    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.CORS_ORIGINS,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    app.include_router(health.router, tags=["Health"])
    app.include_router(osint.router, prefix="/api/v1/osint", tags=["OSINT"])

    return app


app = create_app()
