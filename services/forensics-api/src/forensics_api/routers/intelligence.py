"""Threat intelligence and alerts feed endpoints."""

from __future__ import annotations

import structlog
from fastapi import APIRouter
from pydantic import BaseModel

router = APIRouter()
log = structlog.get_logger(__name__)

class ThreatItem(BaseModel):
    id: str
    severity: str
    type: str
    description: str
    timestamp: str
    chain: str
    txHash: str | None = None

@router.get("/threats", response_model=list[ThreatItem])
async def get_threats() -> list[ThreatItem]:
    """Retrieve actionable threat intelligence items."""
    return [
        ThreatItem(
            id="thr_001",
            severity="critical",
            type="wallet_cluster",
            description="Mixer activity detected — 3 hops from flagged OFAC address",
            timestamp="2024-01-15T10:32:00Z",
            chain="ETH",
            txHash="0xabc123..."
        )
    ]
