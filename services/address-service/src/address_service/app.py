"""Address Service — FastAPI application factory."""

from __future__ import annotations

from contextlib import asynccontextmanager
from collections.abc import AsyncGenerator

import structlog
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from shared_utils.db import Neo4jManager, RedisManager
from address_service.config import settings
from address_service.routers import health, addresses

logger = structlog.get_logger(__name__)

neo4j_manager = Neo4jManager(
    uri=settings.NEO4J_URI,
    user=settings.NEO4J_USER,
    password=settings.NEO4J_PASSWORD,
    database=settings.NEO4J_DATABASE,
)
redis_manager = RedisManager(url=settings.REDIS_URL)

@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncGenerator[None, None]:
    logger.info("Starting Address Service", env=settings.APP_ENV, port=settings.PORT)
    await neo4j_manager.initialize()
    await redis_manager.initialize()
    yield
    await redis_manager.close()
    await neo4j_manager.close()
    logger.info("Address Service shut down")


def create_app() -> FastAPI:
    app = FastAPI(
        title="CypherMotive Address Service",
        description="Blockchain address metadata, balance lookup, and watchlist management.",
        version="0.1.0",
        docs_url="/api/docs" if settings.APP_DEBUG else None,
        redoc_url="/api/redoc" if settings.APP_DEBUG else None,
        lifespan=lifespan,
    )

    app.state.neo4j = neo4j_manager
    app.state.redis = redis_manager

    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.CORS_ORIGINS,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    app.include_router(health.router, tags=["Health"])
    app.include_router(addresses.router, prefix="/api/v1/addresses", tags=["Addresses"])

    return app


app = create_app()
