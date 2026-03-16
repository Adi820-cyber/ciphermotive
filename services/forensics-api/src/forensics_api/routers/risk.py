"""Risk scoring endpoints."""

from __future__ import annotations

import json
from typing import Any

import httpx
import structlog
from fastapi import APIRouter, Depends, HTTPException
from neo4j import AsyncSession as Neo4jSession
from pydantic import BaseModel
from redis.asyncio import Redis

from forensics_api.config import settings
from forensics_api.db.neo4j import get_neo4j_session
from forensics_api.db.redis import get_redis

router = APIRouter()
log = structlog.get_logger(__name__)

CACHE_TTL = 3600  # 1 hour


# ------------------------------------------------------------------
# Schemas
# ------------------------------------------------------------------

class RiskFactor(BaseModel):
    name: str
    description: str
    impact: float       # contribution to score 0-100
    source: str


class RiskDimensions(BaseModel):
    reputation: float = 0.0
    fraud: float = 0.0
    aml: float = 0.0
    lending: float = 0.0


class RiskScoreResponse(BaseModel):
    address: str
    blockchain: str
    score: float                        # 0-100
    level: str                          # low / medium / high / critical
    dimensions: RiskDimensions
    factors: list[RiskFactor]
    model_version: str = "rule-v1"
    cached: bool = False


class BatchRiskRequest(BaseModel):
    addresses: list[dict[str, str]]     # [{address, blockchain}, ...]


class BatchRiskResponse(BaseModel):
    results: list[RiskScoreResponse]


# ------------------------------------------------------------------
# Blacklist / OFAC utilities
# ------------------------------------------------------------------

# Well-known sanctioned / malicious addresses (illustrative subset)
_KNOWN_BAD: set[str] = {
    "1A1zP1eP5QGefi2DMPTfTL5SLmv7Divf Nc".replace(" ", ""),  # genesis (example)
    "Tc7ZTa5LSQa1uxUnY4oKhvhPKDKm3VQKM6",  # placeholder
}


async def _check_chainabuse(address: str) -> int:
    """Return number of ChainAbuse reports for address (0 if unavail)."""
    if not settings.CHAINABUSE_API_KEY:
        return 0
    try:
        async with httpx.AsyncClient(timeout=5) as client:
            r = await client.get(
                f"https://www.chainabuse.com/api/reports/count/{address}",
                headers={"X-Api-Key": settings.CHAINABUSE_API_KEY},
            )
            if r.status_code == 200:
                return r.json().get("count", 0)
    except Exception:
        pass
    return 0


# ------------------------------------------------------------------
# Rule-based scoring engine
# ------------------------------------------------------------------

async def _calculate_score(
    address: str,
    blockchain: str,
    neo4j: Neo4jSession,
) -> RiskScoreResponse:
    score = 0.0
    factors: list[RiskFactor] = []
    dims = RiskDimensions()

    # 1 — Reputation: known blacklist
    if address in _KNOWN_BAD:
        contrib = 40.0
        score += contrib
        dims.reputation += contrib
        factors.append(RiskFactor(
            name="Known Malicious Address",
            description="Address appears in internal blacklist of confirmed malicious wallets.",
            impact=contrib,
            source="CypherMotive Internal Blacklist",
        ))

    # 2 — Reputation: ChainAbuse reports
    abuse_count = await _check_chainabuse(address)
    if abuse_count > 0:
        contrib = min(abuse_count * 5, 30)
        score += contrib
        dims.reputation += contrib
        factors.append(RiskFactor(
            name=f"ChainAbuse Reports ({abuse_count})",
            description=f"{abuse_count} community fraud/abuse report(s) found.",
            impact=contrib,
            source="ChainAbuse.com",
        ))

    # 3 — AML: check Neo4j for mixer/exchange connections
    result = await neo4j.run(
        """
        MATCH (a:Address {address: $addr, blockchain: $chain})
        OPTIONAL MATCH (a)-[:SENT|RECEIVED*1..3]-(mixer:Address {is_mixer: true})
        OPTIONAL MATCH (a)-[:SENT|RECEIVED*1..3]-(sanction:Address {is_sanctioned: true})
        RETURN count(DISTINCT mixer) AS mixer_hops,
               count(DISTINCT sanction) AS sanction_hops
        """,
        addr=address, chain=blockchain,
    )
    record = await result.single()
    if record:
        mixer_hops = record["mixer_hops"] or 0
        sanction_hops = record["sanction_hops"] or 0

        if mixer_hops > 0:
            contrib = min(mixer_hops * 10, 25)
            score += contrib
            dims.aml += contrib
            factors.append(RiskFactor(
                name="Mixer Interaction",
                description=f"Connected to {mixer_hops} known mixing service(s) within 3 hops.",
                impact=contrib,
                source="CypherMotive Graph Analysis",
            ))

        if sanction_hops > 0:
            contrib = min(sanction_hops * 15, 35)
            score += contrib
            dims.aml += contrib
            factors.append(RiskFactor(
                name="Sanctioned Entity Proximity",
                description=f"Connected to {sanction_hops} OFAC-sanctioned address(es) within 3 hops.",
                impact=contrib,
                source="OFAC SDN List",
            ))

    # 4 — Fraud: high transaction velocity
    tx_result = await neo4j.run(
        """
        MATCH (a:Address {address: $addr, blockchain: $chain})
        RETURN a.tx_count AS tx_count, a.tx_count_30d AS tx_count_30d
        """,
        addr=address, chain=blockchain,
    )
    tx_rec = await tx_result.single()
    if tx_rec:
        tx_30d = (tx_rec["tx_count_30d"] or 0)
        if tx_30d > 1000:
            contrib = 15.0
            score += contrib
            dims.fraud += contrib
            factors.append(RiskFactor(
                name="High Transaction Velocity",
                description=f"{tx_30d} transactions in the last 30 days — potential structuring.",
                impact=contrib,
                source="On-Chain Analysis",
            ))

    score = min(score, 100.0)

    def level(s: float) -> str:
        if s >= 80: return "critical"
        if s >= 60: return "high"
        if s >= 40: return "medium"
        return "low"

    return RiskScoreResponse(
        address=address,
        blockchain=blockchain,
        score=round(score, 2),
        level=level(score),
        dimensions=dims,
        factors=factors,
    )


# ------------------------------------------------------------------
# Endpoints
# ------------------------------------------------------------------

@router.get("/{blockchain}/{address}", response_model=RiskScoreResponse)
async def get_risk_score(
    blockchain: str,
    address: str,
    force_refresh: bool = False,
    neo4j: Neo4jSession = Depends(get_neo4j_session),
    redis: Redis = Depends(get_redis),
) -> RiskScoreResponse:
    """Get the composite risk score for an address."""
    cache_key = f"risk:{blockchain}:{address}"

    if not force_refresh:
        cached = await redis.get(cache_key)
        if cached:
            resp = RiskScoreResponse(**json.loads(cached))
            resp.cached = True
            return resp

    result = await _calculate_score(address, blockchain, neo4j)
    await redis.setex(cache_key, CACHE_TTL, result.model_dump_json())
    return result


@router.get("/score/{blockchain}/{address}", response_model=RiskScoreResponse)
async def get_risk_score_alias(
    blockchain: str,
    address: str,
    force_refresh: bool = False,
    neo4j: Neo4jSession = Depends(get_neo4j_session),
    redis: Redis = Depends(get_redis),
) -> RiskScoreResponse:
    """Backward-compatible alias for `/risk/{blockchain}/{address}`.

    The frontend currently calls `/risk/score/{blockchain}/{address}`; keep
    the original endpoint working and expose this alias to satisfy both.
    """
    return await get_risk_score(
        blockchain=blockchain,
        address=address,
        force_refresh=force_refresh,
        neo4j=neo4j,
        redis=redis,
    )


@router.post("/batch", response_model=BatchRiskResponse)
async def batch_risk(
    body: BatchRiskRequest,
    neo4j: Neo4jSession = Depends(get_neo4j_session),
    redis: Redis = Depends(get_redis),
) -> BatchRiskResponse:
    """Score multiple addresses in one call (max 100)."""
    if len(body.addresses) > 100:
        raise HTTPException(400, "Maximum 100 addresses per batch")

    results: list[RiskScoreResponse] = []
    for item in body.addresses:
        addr = item.get("address", "")
        chain = item.get("blockchain", "ethereum")
        try:
            cache_key = f"risk:{chain}:{addr}"
            cached = await redis.get(cache_key)
            if cached:
                r = RiskScoreResponse(**json.loads(cached))
                r.cached = True
                results.append(r)
            else:
                r = await _calculate_score(addr, chain, neo4j)
                await redis.setex(cache_key, CACHE_TTL, r.model_dump_json())
                results.append(r)
        except Exception as exc:
            log.warning("risk.batch.error", address=addr, error=str(exc))

    return BatchRiskResponse(results=results)
