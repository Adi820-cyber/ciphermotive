import json
import uuid
from datetime import datetime, timezone
from typing import Optional, Any

import httpx
import structlog
from fastapi import APIRouter, Depends, Query, HTTPException
from redis.asyncio import Redis
from pydantic import BaseModel
from motor.motor_asyncio import AsyncIOMotorDatabase

from osint_service.config import settings
from osint_service.deps import get_mongo_db, get_redis

router = APIRouter()
log = structlog.get_logger(__name__)

CACHE_TTL = 3600


# ------------------------------------------------------------------
# Schemas
# ------------------------------------------------------------------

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


# ------------------------------------------------------------------
# Helpers
# ------------------------------------------------------------------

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
                        blockchain="ethereum",  # Default if unknown
                        source="chainabuse",
                        url=f"https://www.chainabuse.com/report/{report.get('id', '')}",
                        content=report.get("description", "Abuse report"),
                        confidence=0.8,
                        discovered_at=datetime.now(timezone.utc).isoformat(),
                    ))
    except Exception as exc:
        log.warning("osint.chainabuse.error", error=str(exc))
    return findings


# ------------------------------------------------------------------
# Endpoints
# ------------------------------------------------------------------

@router.get("/{blockchain}/{address}", response_model=OsintResponse)
async def get_osint(
    blockchain: str,
    address: str,
    db: AsyncIOMotorDatabase = Depends(get_mongo_db),
    redis: Redis = Depends(get_redis),
) -> OsintResponse:
    """Retrieve OSINT findings for an address."""
    cache_key = f"osint:{blockchain}:{address}"

    # 1. Check Redis Cache
    cached = await redis.get(cache_key)
    if cached:
        return OsintResponse(**json.loads(cached))

    # 2. Check MongoDB for existing findings
    cursor = db.findings.find({"address": address, "blockchain": blockchain.lower()})
    stored_findings = []
    async for doc in cursor:
        doc["id"] = str(doc.pop("_id")) if "_id" in doc else doc.get("id", str(uuid.uuid4()))
        stored_findings.append(OsintFinding(**doc))

    # 3. If no findings in Mongo, fetch from external APIs
    if not stored_findings:
        fetched = await _fetch_chainabuse_reports(address)
        if fetched:
            # Save fetched findings to Mongo for future
            for f in fetched:
                f_data = f.model_dump()
                f_data["_id"] = f_data.pop("id")
                await db.findings.replace_one({"_id": f_data["_id"]}, f_data, upsert=True)
            stored_findings = fetched

    # 4. Check for attribution in Mongo
    attr_doc = await db.attributions.find_one({"address": address, "blockchain": blockchain.lower()})
    attribution = None
    if attr_doc:
        attribution = AttributionEntry(**attr_doc)

    resp = OsintResponse(
        address=address,
        blockchain=blockchain,
        findings=stored_findings,
        attribution=attribution
    )

    # Cache response
    await redis.setex(cache_key, CACHE_TTL, resp.model_dump_json())
    return resp


@router.post("/{blockchain}/{address}/manual", response_model=OsintFinding, status_code=201)
async def add_manual_finding(
    blockchain: str,
    address: str,
    content: str,
    source: str = "manual",
    url: Optional[str] = None,
    confidence: float = Query(0.9, ge=0.0, le=1.0),
    db: AsyncIOMotorDatabase = Depends(get_mongo_db),
    redis: Redis = Depends(get_redis),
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

    # Save to MongoDB
    f_data = finding.model_dump()
    f_data["_id"] = f_data.pop("id")
    await db.findings.insert_one(f_data)

    # Clear cache
    await redis.delete(f"osint:{blockchain}:{address}")

    log.info("osint.manual.added", address=address)
    return finding
