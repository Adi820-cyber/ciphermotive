"""Watchlist management endpoints."""

from __future__ import annotations

import uuid
from datetime import datetime, timezone
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy import text
from sqlalchemy.ext.asyncio import AsyncSession

from forensics_api.db.postgres import get_db

router = APIRouter()


class WatchlistEntry(BaseModel):
    id: str
    address: str
    blockchain: str
    label: Optional[str] = None
    alert_on_any_tx: bool = True
    alert_threshold: Optional[float] = None
    created_at: str


class WatchlistAdd(BaseModel):
    address: str
    blockchain: str
    label: Optional[str] = None
    alert_on_any_tx: bool = True
    alert_threshold: Optional[float] = None


@router.get("/", response_model=list[WatchlistEntry])
async def list_watchlist(db: AsyncSession = Depends(get_db)) -> list[WatchlistEntry]:
    result = await db.execute(text("SELECT * FROM watchlist ORDER BY created_at DESC"))
    return [WatchlistEntry(**dict(r)) for r in result.mappings().all()]


@router.post("/", response_model=WatchlistEntry, status_code=201)
async def add_to_watchlist(
    body: WatchlistAdd, db: AsyncSession = Depends(get_db)
) -> WatchlistEntry:
    wid = str(uuid.uuid4())
    now = datetime.now(timezone.utc).isoformat()
    await db.execute(
        text("""
            INSERT INTO watchlist (id, address, blockchain, label,
                alert_on_any_tx, alert_threshold, created_by, created_at)
            VALUES (:id, :addr, :chain, :label, :aot, :thresh, 'system', :now)
            ON CONFLICT (address, blockchain) DO NOTHING
        """),
        {"id": wid, "addr": body.address, "chain": body.blockchain,
         "label": body.label, "aot": body.alert_on_any_tx,
         "thresh": body.alert_threshold, "now": now},
    )
    await db.commit()
    return WatchlistEntry(
        id=wid, address=body.address, blockchain=body.blockchain,
        label=body.label, alert_on_any_tx=body.alert_on_any_tx,
        alert_threshold=body.alert_threshold, created_at=now,
    )


@router.delete("/{entry_id}", status_code=204)
async def remove_from_watchlist(
    entry_id: str, db: AsyncSession = Depends(get_db)
) -> None:
    result = await db.execute(
        text("DELETE FROM watchlist WHERE id = :id"), {"id": entry_id}
    )
    if result.rowcount == 0:
        raise HTTPException(404, "Watchlist entry not found")
    await db.commit()
