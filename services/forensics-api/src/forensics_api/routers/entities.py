"""Entity attribution endpoints."""

from __future__ import annotations

import uuid
from datetime import datetime, timezone
from typing import Optional

import structlog
from fastapi import APIRouter, Depends, Query
from neo4j import AsyncSession as Neo4jSession
from pydantic import BaseModel

from forensics_api.db.neo4j import get_neo4j_session

router = APIRouter()
log = structlog.get_logger(__name__)


class Entity(BaseModel):
    id: str
    name: str
    entity_type: str
    description: Optional[str] = None
    risk_score: Optional[float] = None
    address_count: int = 0
    created_at: str


class EntitySearch(BaseModel):
    entities: list[Entity]
    total: int


@router.get("/", response_model=EntitySearch)
async def search_entities(
    q: str = Query(..., min_length=2),
    limit: int = Query(20, ge=1, le=100),
    neo4j: Neo4jSession = Depends(get_neo4j_session),
) -> EntitySearch:
    """Search known entities by name."""
    result = await neo4j.run(
        """
        MATCH (e:Entity)
        WHERE toLower(e.name) CONTAINS toLower($q)
        OPTIONAL MATCH (a:Address)-[:BELONGS_TO]->(e)
        RETURN e.id AS id, e.name AS name, e.type AS entity_type,
               e.description AS description, e.risk_score AS risk_score,
               count(DISTINCT a) AS address_count, e.created_at AS created_at
        LIMIT $limit
        """,
        q=q, limit=limit,
    )
    rows = await result.data()
    now = datetime.now(timezone.utc).isoformat()
    entities = [
        Entity(
            id=r.get("id") or str(uuid.uuid4()),
            name=r["name"],
            entity_type=r.get("entity_type", "other"),
            description=r.get("description"),
            risk_score=r.get("risk_score"),
            address_count=r.get("address_count", 0),
            created_at=r.get("created_at") or now,
        )
        for r in rows
    ]
    return EntitySearch(entities=entities, total=len(entities))
