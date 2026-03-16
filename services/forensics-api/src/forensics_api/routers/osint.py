"""OSINT findings and attribution endpoints."""

from __future__ import annotations

import uuid
from datetime import datetime, timezone
from typing import Optional

import httpx
import structlog
from fastapi import APIRouter, Depends, Query
from pydantic import BaseModel
from redis.asyncio import Redis

from forensics_api.config import settings
from forensics_api.db.redis import get_redis

router = APIRouter()
log = structlog.get_logger(__name__)


class OsintFinding(BaseModel):
    id: str
    address: str
    blockchain: str
    source: str              # "chainabuse" | "twitter" | "reddit" | "manual"
    url: Optional[str] = None
    content: str
    confidence: float = 0.5  # 0–1
    discovered_at: str


class AttributionEntry(BaseModel):
    entity_name: str
    entity_type: str         # "exchange" | "darknet" | "mixer" | "ransomware" | "other"
    confidence: float
    source: str


class OsintResponse(BaseModel):
    address: str
    blockchain: str
    findings: list[OsintFinding]
    attribution: Optional[AttributionEntry] = None


async def _fetch_chainabuse_reports(address: str) -> list[OsintFinding]:
    findings: list[OsintFinding] = []
    if not settings.CHAINABUSE_API_KEY:
        return findings
    try:
        async with httpx.AsyncClient(timeout=8) as client:
            r = await client.get(
                f"https://www.chainabuse.com/api/reports/{address}",
                headers={"X-Api-Key": settings.CHAINABUSE_API_KEY},
            )
            if r.status_code == 200:
                data = r.json()
                for report in (data.get("reports") or [])[:10]:
                    findings.append(OsintFinding(
                        id=str(uuid.uuid4()),
                        address=address,
                        blockchain="bitcoin",
                        source="chainabuse",
                        url=f"https://www.chainabuse.com/report/{report.get('id', '')}",
                        content=report.get("description", "Abuse report"),
                        confidence=0.8,
                        discovered_at=datetime.now(timezone.utc).isoformat(),
                    ))
    except Exception as exc:
        log.warning("osint.chainabuse.error", error=str(exc))
    return findings


@router.get("/{blockchain}/{address}", response_model=OsintResponse)
async def get_osint(
    blockchain: str,
    address: str,
    redis: Redis = Depends(get_redis),
) -> OsintResponse:
    """Retrieve OSINT findings for an address."""
    cache_key = f"osint:{blockchain}:{address}"
    import json
    cached = await redis.get(cache_key)
    if cached:
        return OsintResponse(**json.loads(cached))

    findings: list[OsintFinding] = []
    findings.extend(await _fetch_chainabuse_reports(address))

    resp = OsintResponse(address=address, blockchain=blockchain, findings=findings)
    await redis.setex(cache_key, 3600, resp.model_dump_json())
    return resp


@router.post("/{blockchain}/{address}/manual", response_model=OsintFinding, status_code=201)
async def add_manual_finding(
    blockchain: str,
    address: str,
    content: str,
    source: str = "manual",
    url: Optional[str] = None,
    confidence: float = Query(0.9, ge=0.0, le=1.0),
) -> OsintFinding:
    """Add a manually-sourced OSINT finding."""
    finding = OsintFinding(
        id=str(uuid.uuid4()),
        address=address,
        blockchain=blockchain,
        source=source,
        url=url,
        content=content,
        confidence=confidence,
        discovered_at=datetime.now(timezone.utc).isoformat(),
    )
    log.info("osint.manual.added", address=address)
    return finding
