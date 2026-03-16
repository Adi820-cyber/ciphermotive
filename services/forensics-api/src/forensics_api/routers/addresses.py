"""Address lookup, batch and search endpoints."""

from __future__ import annotations

import json
import re
import time
from typing import Any

import httpx
import structlog
from fastapi import APIRouter, Depends, HTTPException, Query
from neo4j import AsyncSession as Neo4jSession
from pydantic import BaseModel
from redis.asyncio import Redis

from forensics_api.config import settings
from forensics_api.db.neo4j import get_neo4j_session
from forensics_api.db.redis import get_redis

router = APIRouter()
log = structlog.get_logger(__name__)

# ------------------------------------------------------------------
# Schemas
# ------------------------------------------------------------------

class AddressTransaction(BaseModel):
    tx_hash: str
    direction: str          # "in" | "out"
    value: float
    value_usd: float | None = None
    timestamp: str
    counterparty: str | None = None


class AddressProfile(BaseModel):
    address: str
    blockchain: str
    balance: float = 0.0
    balance_usd: float | None = None
    tx_count: int = 0
    first_seen: str | None = None
    last_seen: str | None = None
    risk_score: float | None = None
    risk_level: str | None = None
    entity_name: str | None = None
    entity_type: str | None = None
    is_on_watchlist: bool = False
    recent_transactions: list[AddressTransaction] = []


class BatchItem(BaseModel):
    address: str
    blockchain: str


class BatchRequest(BaseModel):
    addresses: list[BatchItem]


class BatchResultItem(BaseModel):
    address: str
    blockchain: str
    risk_score: float | None = None
    risk_level: str | None = None
    entity_name: str | None = None
    balance: float = 0.0


class BatchResponse(BaseModel):
    results: list[BatchResultItem]
    total: int


class SearchResult(BaseModel):
    address: str
    blockchain: str
    entity_name: str | None = None
    risk_score: float | None = None


class SearchResponse(BaseModel):
    results: list[SearchResult]
    total: int


# ------------------------------------------------------------------
# Helpers
# ------------------------------------------------------------------

BTC_RE = re.compile(r"^(1|3|bc1)[a-zA-HJ-NP-Z0-9]{25,62}$")
ETH_RE = re.compile(r"^0x[0-9a-fA-F]{40}$")

def validate_address(address: str, blockchain: str) -> None:
    blockchain = blockchain.lower()
    if blockchain == "bitcoin" and not BTC_RE.match(address):
        raise HTTPException(400, "Invalid Bitcoin address format")
    if blockchain == "ethereum" and not ETH_RE.match(address):
        raise HTTPException(400, "Invalid Ethereum address format")


def risk_level(score: float | None) -> str | None:
    if score is None:
        return None
    if score >= 80:
        return "critical"
    if score >= 60:
        return "high"
    if score >= 40:
        return "medium"
    return "low"


CACHE_TTL = 1800  # 30 min


# ------------------------------------------------------------------
# Neo4j helpers
# ------------------------------------------------------------------

async def _get_address_from_neo4j(
    session: Neo4jSession, address: str, blockchain: str
) -> dict[str, Any] | None:
    result = await session.run(
        """
        MATCH (a:Address {address: $addr, blockchain: $chain})
        OPTIONAL MATCH (a)-[:BELONGS_TO]->(e:Entity)
        OPTIONAL MATCH (a)-[:HAS_RISK]->(r:RiskScore)
        RETURN a, e, r
        LIMIT 1
        """,
        addr=address, chain=blockchain,
    )
    record = await result.single()
    return record


async def _get_recent_txs(
    session: Neo4jSession, address: str, blockchain: str, limit: int = 10
) -> list[dict[str, Any]]:
    result = await session.run(
        """
        MATCH (a:Address {address: $addr, blockchain: $chain})
        OPTIONAL MATCH (a)-[r:SENT|RECEIVED]->(tx:Transaction)
        RETURN tx, type(r) as direction
        ORDER BY tx.block_time DESC
        LIMIT $limit
        """,
        addr=address, chain=blockchain, limit=limit,
    )
    rows = await result.data()
    return rows


# ------------------------------------------------------------------
# Blockchain API fallback
# ------------------------------------------------------------------

async def _fetch_eth_balance(address: str) -> float:
    if not settings.ETHERSCAN_API_KEY:
        return 0.0
    try:
        async with httpx.AsyncClient(timeout=5) as client:
            r = await client.get(
                "https://api.etherscan.io/api",
                params={
                    "module": "account", "action": "balance",
                    "address": address, "tag": "latest",
                    "apikey": settings.ETHERSCAN_API_KEY,
                },
            )
            data = r.json()
            if data.get("status") == "1":
                return int(data["result"]) / 1e18
    except Exception:
        pass
    return 0.0


async def _fetch_btc_balance(address: str) -> float:
    try:
        async with httpx.AsyncClient(timeout=5) as client:
            r = await client.get(f"https://blockchain.info/balance?active={address}")
            data = r.json()
            bal = data.get(address, {}).get("final_balance", 0)
            return bal / 1e8
    except Exception:
        return 0.0


# ------------------------------------------------------------------
# Endpoints
# ------------------------------------------------------------------

@router.get("/{blockchain}/{address}", response_model=AddressProfile)
async def get_address(
    blockchain: str,
    address: str,
    neo4j: Neo4jSession = Depends(get_neo4j_session),
    redis: Redis = Depends(get_redis),
) -> AddressProfile:
    """Full address profile: balance, tx history, risk score, entity."""
    validate_address(address, blockchain.lower())
    cache_key = f"addr:{blockchain}:{address}"

    # Cache hit
    cached = await redis.get(cache_key)
    if cached:
        return AddressProfile(**json.loads(cached))

    t0 = time.monotonic()
    record = await _get_address_from_neo4j(neo4j, address, blockchain)

    profile = AddressProfile(address=address, blockchain=blockchain.lower())

    if record:
        node = record["a"]
        entity = record["e"]
        risk = record["r"]

        profile.tx_count = node.get("tx_count", 0)
        profile.first_seen = node.get("first_seen")
        profile.last_seen = node.get("last_seen")
        profile.balance = node.get("balance", 0.0)

        if entity:
            profile.entity_name = entity.get("name")
            profile.entity_type = entity.get("type")

        if risk:
            profile.risk_score = risk.get("score")
            profile.risk_level = risk_level(profile.risk_score)
    else:
        # Fallback to blockchain APIs
        if blockchain.lower() == "ethereum":
            profile.balance = await _fetch_eth_balance(address)
        elif blockchain.lower() == "bitcoin":
            profile.balance = await _fetch_btc_balance(address)

    # Recent txns
    rows = await _get_recent_txs(neo4j, address, blockchain)
    profile.recent_transactions = [
        AddressTransaction(
            tx_hash=r.get("tx", {}).get("hash", ""),
            direction="in" if r.get("direction") == "RECEIVED" else "out",
            value=r.get("tx", {}).get("value", 0),
            value_usd=r.get("tx", {}).get("value_usd"),
            timestamp=str(r.get("tx", {}).get("block_time", "")),
        )
        for r in rows
        if r.get("tx")
    ]

    await redis.setex(cache_key, CACHE_TTL, profile.model_dump_json())
    log.info("address.lookup", address=address, ms=round((time.monotonic() - t0) * 1000, 2))
    return profile


@router.post("/batch", response_model=BatchResponse)
async def batch_lookup(
    body: BatchRequest,
    neo4j: Neo4jSession = Depends(get_neo4j_session),
    redis: Redis = Depends(get_redis),
) -> BatchResponse:
    """Lookup up to 500 addresses in one request."""
    if len(body.addresses) > 500:
        raise HTTPException(400, "Maximum 500 addresses per batch request")

    results: list[BatchResultItem] = []
    for item in body.addresses:
        try:
            record = await _get_address_from_neo4j(neo4j, item.address, item.blockchain)
            result = BatchResultItem(address=item.address, blockchain=item.blockchain)
            if record:
                node = record["a"]
                entity = record["e"]
                risk = record["r"]
                result.balance = node.get("balance", 0.0)
                if entity:
                    result.entity_name = entity.get("name")
                if risk:
                    result.risk_score = risk.get("score")
                    result.risk_level = risk_level(result.risk_score)
            results.append(result)
        except Exception:
            results.append(BatchResultItem(address=item.address, blockchain=item.blockchain))

    return BatchResponse(results=results, total=len(results))


@router.get("/search", response_model=SearchResponse)
async def search_addresses(
    q: str = Query(..., min_length=3, description="Search by address prefix or entity name"),
    limit: int = Query(20, ge=1, le=100),
    blockchain: str | None = None,
    neo4j: Neo4jSession = Depends(get_neo4j_session),
) -> SearchResponse:
    """Full-text search for addresses by hash prefix or entity name."""
    chain_filter = "AND a.blockchain = $chain" if blockchain else ""
    result = await neo4j.run(
        f"""
        MATCH (a:Address)
        OPTIONAL MATCH (a)-[:BELONGS_TO]->(e:Entity)
        OPTIONAL MATCH (a)-[:HAS_RISK]->(r:RiskScore)
        WHERE (a.address STARTS WITH $q OR toLower(e.name) CONTAINS toLower($q))
        {chain_filter}
        RETURN a.address AS address, a.blockchain AS blockchain,
               e.name AS entity_name, r.score AS risk_score
        LIMIT $limit
        """,
        q=q, chain=blockchain, limit=limit,
    )
    rows = await result.data()
    items = [
        SearchResult(
            address=r["address"],
            blockchain=r["blockchain"],
            entity_name=r.get("entity_name"),
            risk_score=r.get("risk_score"),
        )
        for r in rows
    ]
    return SearchResponse(results=items, total=len(items))
