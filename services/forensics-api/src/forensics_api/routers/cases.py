"""Case management endpoints."""

from __future__ import annotations

import uuid
from datetime import datetime, timezone
from enum import Enum
from typing import Optional

import structlog
from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel
from sqlalchemy import text
from sqlalchemy.ext.asyncio import AsyncSession

from forensics_api.db.postgres import get_db

router = APIRouter()
log = structlog.get_logger(__name__)


class CaseStatus(str, Enum):
    OPEN = "open"
    IN_PROGRESS = "in_progress"
    CLOSED = "closed"


class CasePriority(str, Enum):
    LOW = "low"
    MEDIUM = "medium"
    HIGH = "high"
    CRITICAL = "critical"


class CaseCreate(BaseModel):
    title: str
    description: str = ""
    priority: CasePriority = CasePriority.MEDIUM


class CaseUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    status: Optional[CaseStatus] = None
    priority: Optional[CasePriority] = None


class CaseNoteCreate(BaseModel):
    content: str


class CaseAddressAdd(BaseModel):
    address: str
    blockchain: str


class CaseNote(BaseModel):
    id: str
    content: str
    created_by: str
    created_at: str


class Case(BaseModel):
    id: str
    title: str
    description: str
    status: CaseStatus
    priority: CasePriority
    created_by: str = "system"
    created_at: str
    updated_at: str
    address_count: int = 0
    note_count: int = 0


class CaseList(BaseModel):
    cases: list[Case]
    total: int


@router.get("/", response_model=CaseList)
async def list_cases(
    status: Optional[CaseStatus] = None,
    limit: int = Query(20, ge=1, le=100),
    offset: int = 0,
    db: AsyncSession = Depends(get_db),
) -> CaseList:
    where = "WHERE status = :status" if status else ""
    result = await db.execute(
        text(f"""
            SELECT id, title, description, status, priority,
                   created_by, created_at, updated_at,
                   (SELECT count(*) FROM case_addresses ca WHERE ca.case_id = c.id) AS address_count,
                   (SELECT count(*) FROM case_notes cn WHERE cn.case_id = c.id) AS note_count
            FROM cases c {where}
            ORDER BY updated_at DESC
            LIMIT :limit OFFSET :offset
        """),
        {"status": status.value if status else None, "limit": limit, "offset": offset},
    )
    rows = result.mappings().all()
    cases = [Case(**dict(r)) for r in rows]

    count = await db.execute(
        text(f"SELECT count(*) FROM cases c {where}"),
        {"status": status.value if status else None},
    )
    total = count.scalar() or 0
    return CaseList(cases=cases, total=total)


@router.post("/", response_model=Case, status_code=201)
async def create_case(body: CaseCreate, db: AsyncSession = Depends(get_db)) -> Case:
    cid = str(uuid.uuid4())
    now = datetime.now(timezone.utc).isoformat()
    await db.execute(
        text("""
            INSERT INTO cases (id, title, description, status, priority, created_by, created_at, updated_at)
            VALUES (:id, :title, :description, 'open', :priority, 'system', :now, :now)
        """),
        {"id": cid, "title": body.title, "description": body.description,
         "priority": body.priority.value, "now": now},
    )
    await db.commit()
    log.info("case.created", case_id=cid)
    return Case(id=cid, title=body.title, description=body.description,
                status=CaseStatus.OPEN, priority=body.priority,
                created_at=now, updated_at=now)


@router.get("/{case_id}", response_model=Case)
async def get_case(case_id: str, db: AsyncSession = Depends(get_db)) -> Case:
    result = await db.execute(
        text("SELECT * FROM cases WHERE id = :id"), {"id": case_id}
    )
    row = result.mappings().first()
    if not row:
        raise HTTPException(404, "Case not found")
    return Case(**dict(row))


@router.put("/{case_id}", response_model=Case)
async def update_case(
    case_id: str,
    body: CaseUpdate,
    db: AsyncSession = Depends(get_db),
) -> Case:
    """Update mutable fields on a case (title, description, status, priority)."""
    fields: dict[str, str] = {}
    if body.title is not None:
        fields["title"] = ":title"
    if body.description is not None:
        fields["description"] = ":description"
    if body.status is not None:
        fields["status"] = ":status"
    if body.priority is not None:
        fields["priority"] = ":priority"

    if not fields:
        # Nothing to update — return current representation
        return await get_case(case_id, db)

    set_clause = ", ".join([f"{col} = {param}" for col, param in fields.items()])
    now = datetime.now(timezone.utc).isoformat()

    await db.execute(
        text(f"UPDATE cases SET {set_clause}, updated_at = :now WHERE id = :id"),
        {
            "id": case_id,
            "title": body.title,
            "description": body.description,
            "status": body.status.value if body.status else None,
            "priority": body.priority.value if body.priority else None,
            "now": now,
        },
    )
    await db.commit()
    # Return the updated record
    return await get_case(case_id, db)


@router.delete("/{case_id}", status_code=204)
async def delete_case(case_id: str, db: AsyncSession = Depends(get_db)) -> None:
    """Hard-delete a case record.

    Assumes database schema is configured with appropriate ON DELETE behaviour
    for related tables (case_notes, case_addresses).
    """
    result = await db.execute(
        text("DELETE FROM cases WHERE id = :id"), {"id": case_id}
    )
    if result.rowcount == 0:
        raise HTTPException(404, "Case not found")
    await db.commit()


@router.put("/{case_id}/status")
async def update_status(
    case_id: str, status: CaseStatus, db: AsyncSession = Depends(get_db)
) -> dict:
    now = datetime.now(timezone.utc).isoformat()
    await db.execute(
        text("UPDATE cases SET status = :status, updated_at = :now WHERE id = :id"),
        {"status": status.value, "now": now, "id": case_id},
    )
    await db.commit()
    return {"case_id": case_id, "status": status.value}


@router.post("/{case_id}/notes", response_model=CaseNote, status_code=201)
async def add_note(
    case_id: str, body: CaseNoteCreate, db: AsyncSession = Depends(get_db)
) -> CaseNote:
    nid = str(uuid.uuid4())
    now = datetime.now(timezone.utc).isoformat()
    await db.execute(
        text("""
            INSERT INTO case_notes (id, case_id, content, created_by, created_at)
            VALUES (:id, :case_id, :content, 'system', :now)
        """),
        {"id": nid, "case_id": case_id, "content": body.content, "now": now},
    )
    await db.commit()
    return CaseNote(id=nid, content=body.content, created_by="system", created_at=now)


@router.get("/{case_id}/notes", response_model=list[CaseNote])
async def get_notes(case_id: str, db: AsyncSession = Depends(get_db)) -> list[CaseNote]:
    result = await db.execute(
        text("SELECT * FROM case_notes WHERE case_id = :id ORDER BY created_at"),
        {"id": case_id},
    )
    return [CaseNote(**dict(r)) for r in result.mappings().all()]


@router.post("/{case_id}/addresses", status_code=201)
async def add_address(
    case_id: str, body: CaseAddressAdd, db: AsyncSession = Depends(get_db)
) -> dict:
    aid = str(uuid.uuid4())
    now = datetime.now(timezone.utc).isoformat()
    await db.execute(
        text("""
            INSERT INTO case_addresses (id, case_id, address, blockchain, added_at)
            VALUES (:id, :case_id, :addr, :chain, :now)
            ON CONFLICT DO NOTHING
        """),
        {"id": aid, "case_id": case_id, "addr": body.address,
         "chain": body.blockchain, "now": now},
    )
    await db.commit()
    return {"case_id": case_id, "address": body.address, "blockchain": body.blockchain}
