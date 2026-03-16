"""Dashboard and forensic overview endpoints."""

from __future__ import annotations

from datetime import datetime, timezone
import structlog
from fastapi import APIRouter, Depends, Query
from pydantic import BaseModel
from sqlalchemy import text
from sqlalchemy.ext.asyncio import AsyncSession

from forensics_api.db.postgres import get_db

router = APIRouter()
log = structlog.get_logger(__name__)

class DashboardStats(BaseModel):
    totalEntities: int
    entitiesPerHour: int
    criticalAlerts: int
    alertStatus: str
    investigationSpaces: int
    activeInvestigations: int
    riskMitigation: float
    riskStatus: str
    networkLatencyMs: int

class PulseDataPoint(BaseModel):
    timestamp: str
    btc: int
    eth: int
    sol: int

class PulseResponse(BaseModel):
    range: str
    dataPoints: list[PulseDataPoint]

@router.get("/stats", response_model=DashboardStats)
async def get_stats(db: AsyncSession = Depends(get_db)) -> DashboardStats:
    """Aggregate KPI stats for the premium dashboard."""
    # Logic to fetch real stats would go here.
    # For now, following the user's requested static/demo structure to ensure UI compatibility.
    return DashboardStats(
        totalEntities=320042,
        entitiesPerHour=12,
        criticalAlerts=45,
        alertStatus="Pulsing",
        investigationSpaces=12,
        activeInvestigations=8,
        riskMitigation=94.2,
        riskStatus="Stable",
        networkLatencyMs=12
    )

@router.get("/pulse", response_model=PulseResponse)
async def get_pulse(range: str = Query("24h")) -> PulseResponse:
    """Real-time forensic pulse data points."""
    now = datetime.now(timezone.utc)
    return PulseResponse(
        range=range,
        dataPoints=[
            PulseDataPoint(
                timestamp=now.isoformat(),
                btc=1200,
                eth=340,
                sol=89
            )
        ]
    )
