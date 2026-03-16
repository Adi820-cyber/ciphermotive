"""CypherMotive Forensics API — application factory."""

from __future__ import annotations

from collections.abc import AsyncGenerator
from contextlib import asynccontextmanager
import socketio
import structlog
from fastapi import Depends, FastAPI
from fastapi.middleware.cors import CORSMiddleware
from prometheus_fastapi_instrumentator import Instrumentator

from forensics_api.config import settings
from forensics_api.deps import require_auth
from forensics_api.routers import (
    addresses,
    alerts,
    analytics,
    auth,
    cases,
    compliance,
    dashboard,
    entities,
    health,
    intelligence,
    osint,
    risk,
    tracing,
    watchlist,
)

logger = structlog.get_logger(__name__)

# ── Socket.IO ─────────────────────────────────────────────────────────────────
sio = socketio.AsyncServer(
    async_mode='asgi',
    cors_allowed_origins=settings.CORS_ORIGINS,
    logger=False,
    engineio_logger=False
)

@sio.event
async def connect(sid, environ, auth):
    logger.info("ws.connected", sid=sid)
    await sio.emit('connected', {'status': 'ok', 'node': 'forensic-active'}, to=sid)

@sio.event
async def disconnect(sid):
    logger.info("ws.disconnected", sid=sid)

@sio.event
async def subscribe_feed(sid, data):
    feed_name = data.get('feed', 'global')
    await sio.enter_room(sid, f"feed:{feed_name}")
    await sio.emit('subscribed', {'feed': feed_name}, to=sid)


@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncGenerator[None, None]:
    """Application lifespan — startup and shutdown hooks."""
    logger.info("Starting CypherMotive Forensics API [OFFLINE MODE]", env=settings.APP_ENV)
    
    from forensics_api.db.neo4j import init_neo4j, close_neo4j
    from forensics_api.db.postgres import engine
    from forensics_api.db.redis import redis_pool

    # Initialize all pools (silent fail if infra is down)
    try:
        await redis_pool.initialize()
        await init_neo4j()
        logger.info("Database pools initialized (background)")
    except Exception as e:
        logger.warning("Could not initialize database pools", error=str(e))

    yield

    # Clean up
    try:
        await redis_pool.close()
        await close_neo4j()
        await engine.dispose()
    except Exception:
        pass
    logger.info("CypherMotive Forensics API shut down")


def create_app() -> FastAPI:
    """Create and configure the FastAPI application."""
    app = FastAPI(
        title="CypherMotive Forensics API",
        description=(
            "Blockchain forensics platform — address lookup, risk scoring, "
            "transaction tracing, OSINT attribution, case management."
        ),
        version="0.1.0",
        docs_url="/api/docs" if settings.APP_DEBUG else None,
        redoc_url="/api/redoc" if settings.APP_DEBUG else None,
        lifespan=lifespan,
        redirect_slashes=False,
    )

    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.CORS_ORIGINS,
        allow_credentials=True,
        allow_methods=["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
        allow_headers=["*"],
        expose_headers=["X-Total-Count", "X-Request-ID"],
    )

    if settings.PROMETHEUS_ENABLED:
        Instrumentator(
            should_group_status_codes=True,
            excluded_handlers=["/health", "/health/ready", "/health/live", "/metrics"],
        ).instrument(app).expose(app, endpoint="/metrics")

    # Health (no prefix, no auth)
    app.include_router(health.router, tags=["Health"])

    # Auth (no auth required on auth routes themselves)
    app.include_router(auth.router, prefix=f"{settings.API_V1_STR}/auth", tags=["Auth"])

    # Feature routers — protected by require_auth (no-op when AUTH_DISABLED=True)
    _auth = [Depends(require_auth)]
    app.include_router(addresses.router,   prefix=f"{settings.API_V1_STR}/addresses",  tags=["Addresses"],  dependencies=_auth)
    app.include_router(tracing.router,     prefix=f"{settings.API_V1_STR}/trace",      tags=["Tracing"],     dependencies=_auth)
    app.include_router(risk.router,        prefix=f"{settings.API_V1_STR}/risk",       tags=["Risk"],        dependencies=_auth)
    app.include_router(cases.router,       prefix=f"{settings.API_V1_STR}/cases",      tags=["Cases"],       dependencies=_auth)
    app.include_router(dashboard.router,   prefix=f"{settings.API_V1_STR}/dashboard",  tags=["Dashboard"],   dependencies=_auth)
    app.include_router(alerts.router,      prefix=f"{settings.API_V1_STR}/alerts",     tags=["Alerts"],      dependencies=_auth)
    app.include_router(intelligence.router,prefix=f"{settings.API_V1_STR}/intelligence",tags=["Intelligence"],dependencies=_auth)
    app.include_router(watchlist.router,   prefix=f"{settings.API_V1_STR}/watchlist",  tags=["Watchlist"],   dependencies=_auth)
    app.include_router(osint.router,       prefix=f"{settings.API_V1_STR}/osint",      tags=["OSINT"],       dependencies=_auth)
    app.include_router(entities.router,    prefix=f"{settings.API_V1_STR}/entities",   tags=["Entities"],    dependencies=_auth)
    app.include_router(compliance.router,  prefix=f"{settings.API_V1_STR}/compliance", tags=["Compliance"],  dependencies=_auth)
    app.include_router(analytics.router,   prefix=f"{settings.API_V1_STR}/analytics",  tags=["Analytics"],   dependencies=_auth)

    return app


fastapi_app = create_app()

# ASGI application wrapping FastAPI + Socket.IO
app = socketio.ASGIApp(
    socketio_server=sio,
    other_asgi_app=fastapi_app,
    socketio_path='/socket.io'
)
