"""Alerts endpoints."""

from __future__ import annotations

import uuid
from datetime import datetime, timezone
from enum import Enum
from typing import Optional

import structlog
from fastapi import APIRouter, Depends, Query
from pydantic import BaseModel
from redis.asyncio import Redis
from redis.exceptions import ConnectionError as RedisConnectionError

from forensics_api.db.redis import get_redis

router = APIRouter()
log = structlog.get_logger(__name__)


class AlertSeverity(str, Enum):
    LOW = "low"
    MEDIUM = "medium"
    HIGH = "high"
    CRITICAL = "critical"


class AlertType(str, Enum):
    HIGH_RISK_TX = "high_risk_tx"
    WATCHLIST_MATCH = "watchlist_match"
    SANCTIONED_ENTITY = "sanctioned_entity"
    SCORE_CHANGED = "score_changed"


class Alert(BaseModel):
    id: str
    type: AlertType
    severity: AlertSeverity
    address: str
    blockchain: str
    message: str
    tx_hash: Optional[str] = None
    acknowledged: bool = False
    created_at: str


class AlertList(BaseModel):
    alerts: list[Alert]
    total: int


@router.get("/", response_model=AlertList)
async def list_alerts(
    severity: Optional[AlertSeverity] = None,
    limit: int = Query(50, ge=1, le=200),
    redis: Redis = Depends(get_redis),
) -> AlertList:
    """Retrieve recent alerts from Redis stream."""
    import json

    try:
        raw = await redis.lrange("alerts:feed", 0, limit - 1)
    except RedisConnectionError as exc:
        # In offline/dev mode Redis might not be available; degrade gracefully
        log.warning("alerts.redis_unavailable", error=str(exc))
        return AlertList(alerts=[], total=0)

    alerts: list[Alert] = []
    for item in raw:
        try:
            a = Alert(**json.loads(item))
            if severity and a.severity != severity:
                continue
            alerts.append(a)
        except Exception:
            # Skip malformed records but keep processing the rest
            continue
    return AlertList(alerts=alerts, total=len(alerts))


@router.post("/{alert_id}/acknowledge", status_code=204)
async def acknowledge_alert(
    alert_id: str,
    redis: Redis = Depends(get_redis),
) -> None:
    try:
        await redis.sadd("alerts:acknowledged", alert_id)
    except RedisConnectionError as exc:
        # If Redis is down, we can't persist acknowledgement; log and return 204
        log.warning("alerts.redis_unavailable_ack", error=str(exc), alert_id=alert_id)


@router.post("/", response_model=Alert, status_code=201)
async def create_alert(
    alert_type: AlertType,
    severity: AlertSeverity,
    address: str,
    blockchain: str,
    message: str,
    tx_hash: Optional[str] = None,
    redis: Redis = Depends(get_redis),
) -> Alert:
    """Internal: create a new alert (called by risk engine / watchers)."""
    import json
    aid = str(uuid.uuid4())
    now = datetime.now(timezone.utc).isoformat()
    alert = Alert(
        id=aid, type=alert_type, severity=severity,
        address=address, blockchain=blockchain,
        message=message, tx_hash=tx_hash, created_at=now,
    )
    await redis.lpush("alerts:feed", alert.model_dump_json())
    await redis.ltrim("alerts:feed", 0, 999)  # keep last 1000
    log.info("alert.created", alert_id=aid, severity=severity.value)
    return alert
