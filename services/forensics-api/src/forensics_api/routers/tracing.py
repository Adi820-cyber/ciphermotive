"""Transaction tracing endpoints — multi-hop graph traversal."""

from __future__ import annotations

import json
from typing import Any

import structlog
from fastapi import APIRouter, Depends, Query
from neo4j import AsyncSession as Neo4jSession
from pydantic import BaseModel
from redis.asyncio import Redis

from forensics_api.db.neo4j import get_neo4j_session
from forensics_api.db.redis import get_redis

router = APIRouter()
log = structlog.get_logger(__name__)


# ------------------------------------------------------------------
# Schemas
# ------------------------------------------------------------------

class GraphNode(BaseModel):
    id: str
    label: str
    blockchain: str
    risk_score: float | None = None
    risk_level: str | None = None
    entity_name: str | None = None
    is_mixer: bool = False
    is_exchange: bool = False
    balance: float = 0.0


class GraphEdge(BaseModel):
    id: str
    source: str
    target: str
    tx_hash: str
    value: float
    value_usd: float | None = None
    timestamp: str | None = None


class GraphMeta(BaseModel):
    node_count: int
    edge_count: int
    max_risk_score: float | None = None
    truncated: bool = False


class TraceResponse(BaseModel):
    nodes: list[GraphNode]
    edges: list[GraphEdge]
    metadata: GraphMeta
    cached: bool = False


# ------------------------------------------------------------------
# Helpers
# ------------------------------------------------------------------

CACHE_TTL = 300  # 5 minutes


def _risk_level(score: float | None) -> str | None:
    if score is None:
        return None
    if score >= 80: return "critical"
    if score >= 60: return "high"
    if score >= 40: return "medium"
    return "low"


def _build_response(nodes_raw: list[Any], rels_raw: list[Any]) -> TraceResponse:
    nodes: dict[str, GraphNode] = {}
    edges: list[GraphEdge] = []

    for n in nodes_raw:
        props = dict(n) if hasattr(n, "items") else {}
        addr = props.get("address", str(n))
        risk = props.get("risk_score")
        nodes[addr] = GraphNode(
            id=addr,
            label=addr[:12] + "..." if len(addr) > 16 else addr,
            blockchain=props.get("blockchain", "unknown"),
            risk_score=risk,
            risk_level=_risk_level(risk),
            entity_name=props.get("entity_name"),
            is_mixer=props.get("is_mixer", False),
            is_exchange=props.get("is_exchange", False),
            balance=props.get("balance", 0.0),
        )

    for r in rels_raw:
        props = dict(r) if hasattr(r, "items") else {}
        edges.append(GraphEdge(
            id=props.get("tx_hash", str(id(r))),
            source=props.get("source", ""),
            target=props.get("target", ""),
            tx_hash=props.get("tx_hash", ""),
            value=props.get("value", 0.0),
            value_usd=props.get("value_usd"),
            timestamp=str(props.get("block_time", "")),
        ))

    max_risk = max((n.risk_score for n in nodes.values() if n.risk_score), default=None)
    return TraceResponse(
        nodes=list(nodes.values()),
        edges=edges,
        metadata=GraphMeta(
            node_count=len(nodes),
            edge_count=len(edges),
            max_risk_score=max_risk,
        ),
    )


# ------------------------------------------------------------------
# Endpoints
# ------------------------------------------------------------------

@router.get("/forward/{blockchain}/{address}", response_model=TraceResponse)
async def forward_trace(
    blockchain: str,
    address: str,
    depth: int = Query(5, ge=1, le=10, description="Max traversal depth (1-10 hops)"),
    min_value: float = Query(0.0, description="Minimum transaction value filter"),
    neo4j: Neo4jSession = Depends(get_neo4j_session),
    redis: Redis = Depends(get_redis),
) -> TraceResponse:
    """Trace outgoing funds from an address up to `depth` hops."""
    cache_key = f"trace:fwd:{blockchain}:{address}:{depth}:{min_value}"
    cached = await redis.get(cache_key)
    if cached:
        r = TraceResponse(**json.loads(cached))
        r.cached = True
        return r

    result = await neo4j.run(
        """
        MATCH path = (start:Address {address: $addr, blockchain: $chain})
                     -[:SENT*1..$depth]->(:Address)
        WITH nodes(path) AS ns, relationships(path) AS rs
        UNWIND ns AS n
        WITH collect(DISTINCT n) AS all_nodes, rs
        UNWIND rs AS r
        WITH all_nodes, collect(DISTINCT r) AS all_rels
        RETURN all_nodes, all_rels
        """,
        addr=address, chain=blockchain, depth=depth,
    )
    record = await result.single()
    nodes_raw = record["all_nodes"] if record else []
    rels_raw = record["all_rels"] if record else []

    resp = _build_response(nodes_raw, rels_raw)
    await redis.setex(cache_key, CACHE_TTL, resp.model_dump_json())
    return resp


@router.get("/backward/{blockchain}/{address}", response_model=TraceResponse)
async def backward_trace(
    blockchain: str,
    address: str,
    depth: int = Query(5, ge=1, le=10),
    neo4j: Neo4jSession = Depends(get_neo4j_session),
    redis: Redis = Depends(get_redis),
) -> TraceResponse:
    """Trace incoming funds (sources) for an address up to `depth` hops."""
    cache_key = f"trace:bwd:{blockchain}:{address}:{depth}"
    cached = await redis.get(cache_key)
    if cached:
        r = TraceResponse(**json.loads(cached))
        r.cached = True
        return r

    result = await neo4j.run(
        """
        MATCH path = (:Address)-[:SENT*1..$depth]->(end:Address {address: $addr, blockchain: $chain})
        WITH nodes(path) AS ns, relationships(path) AS rs
        UNWIND ns AS n
        WITH collect(DISTINCT n) AS all_nodes, rs
        UNWIND rs AS r
        WITH all_nodes, collect(DISTINCT r) AS all_rels
        RETURN all_nodes, all_rels
        """,
        addr=address, chain=blockchain, depth=depth,
    )
    record = await result.single()
    nodes_raw = record["all_nodes"] if record else []
    rels_raw = record["all_rels"] if record else []

    resp = _build_response(nodes_raw, rels_raw)
    await redis.setex(cache_key, CACHE_TTL, resp.model_dump_json())
    return resp


@router.get("/path", response_model=TraceResponse)
async def find_path(
    from_address: str = Query(..., alias="from"),
    to_address: str = Query(..., alias="to"),
    blockchain: str = Query("ethereum"),
    max_depth: int = Query(10, ge=1, le=15),
    neo4j: Neo4jSession = Depends(get_neo4j_session),
) -> TraceResponse:
    """Find the shortest path between two addresses."""
    result = await neo4j.run(
        """
        MATCH (src:Address {address: $src, blockchain: $chain}),
              (dst:Address {address: $dst, blockchain: $chain})
        MATCH path = shortestPath((src)-[:SENT*1..$depth]-(dst))
        RETURN nodes(path) AS all_nodes, relationships(path) AS all_rels
        """,
        src=from_address, dst=to_address, chain=blockchain, depth=max_depth,
    )
    record = await result.single()
    nodes_raw = record["all_nodes"] if record else []
    rels_raw = record["all_rels"] if record else []
    return _build_response(nodes_raw, rels_raw)
