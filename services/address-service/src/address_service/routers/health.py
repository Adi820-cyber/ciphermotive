"""Health check endpoints."""

from __future__ import annotations

import time

from fastapi import APIRouter
from pydantic import BaseModel

router = APIRouter()
_start_time = time.time()


class HealthResponse(BaseModel):
    status: str
    service: str = "address-service"
    uptime_seconds: float
    version: str = "0.1.0"


@router.get("/health", response_model=HealthResponse)
async def health() -> HealthResponse:
    return HealthResponse(status="ok", uptime_seconds=time.time() - _start_time)


@router.get("/health/ready")
async def readiness() -> dict:
    return {"status": "ok", "service": "address-service"}


@router.get("/health/live")
async def liveness() -> dict:
    return {"status": "alive"}
