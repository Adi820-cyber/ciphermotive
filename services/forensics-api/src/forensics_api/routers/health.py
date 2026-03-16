"""Health check endpoints."""

from __future__ import annotations

import time

from fastapi import APIRouter, Depends
from pydantic import BaseModel
from redis.asyncio import Redis

from forensics_api.db.redis import get_redis

router = APIRouter()
_start_time = time.time()


class HealthResponse(BaseModel):
    status: str
    uptime_seconds: float
    version: str = "0.1.0"


class ReadinessResponse(BaseModel):
    status: str
    checks: dict[str, str]


@router.get("/health", response_model=HealthResponse, tags=["Health"])
async def health() -> HealthResponse:
    return HealthResponse(status="ok", uptime_seconds=time.time() - _start_time)


@router.get("/health/ready", response_model=ReadinessResponse, tags=["Health"])
async def readiness(redis: Redis = Depends(get_redis)) -> ReadinessResponse:
    checks: dict[str, str] = {}
    try:
        await redis.ping()
        checks["redis"] = "ok"
    except Exception:
        checks["redis"] = "error"

    overall = "ok" if all(v == "ok" for v in checks.values()) else "degraded"
    return ReadinessResponse(status=overall, checks=checks)


@router.get("/health/live", tags=["Health"])
async def liveness() -> dict[str, str]:
    return {"status": "alive"}
