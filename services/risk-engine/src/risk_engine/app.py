"""Risk Engine — FastAPI application factory."""

from __future__ import annotations

from contextlib import asynccontextmanager
from collections.abc import AsyncGenerator

import structlog
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from shared_utils.db import Neo4jManager, RedisManager
from risk_engine.config import settings
from risk_engine.routers import health, risk

logger = structlog.get_logger(__name__)

neo4j_manager = Neo4jManager(
    uri=settings.NEO4J_URI,
    user=settings.NEO4J_USER,
    password=settings.NEO4J_PASSWORD,
)
redis_manager = RedisManager(url=settings.REDIS_URL)


@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncGenerator[None, None]:
    logger.info("Starting Risk Engine", env=settings.APP_ENV, port=settings.PORT)
    await neo4j_manager.initialize()
    await redis_manager.initialize()
    yield
    await redis_manager.close()
    await neo4j_manager.close()
    logger.info("Risk Engine shut down")


def create_app() -> FastAPI:
    app = FastAPI(
        title="CypherMotive Risk Engine",
        description="Rule-based and ML-powered risk scoring for blockchain addresses.",
        version="0.1.0",
        docs_url="/api/docs" if settings.APP_DEBUG else None,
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
    app.include_router(risk.router, prefix="/api/v1/risk", tags=["Risk"])

    return app


app = create_app()
