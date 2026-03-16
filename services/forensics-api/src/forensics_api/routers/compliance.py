"""Compliance checks — OFAC, FIU-IND, FATF sanction list matching."""

from __future__ import annotations

from fastapi import APIRouter
from pydantic import BaseModel

router = APIRouter()


class ComplianceResult(BaseModel):
    address: str
    blockchain: str
    is_sanctioned: bool
    sanction_lists: list[str]
    details: str | None = None


@router.get("/{blockchain}/{address}", response_model=ComplianceResult)
async def check_compliance(blockchain: str, address: str) -> ComplianceResult:
    """Check address against sanctions lists (OFAC, FIU-IND)."""
    # TODO: integrate OFAC XML feed + FIU-IND list
    return ComplianceResult(
        address=address,
        blockchain=blockchain,
        is_sanctioned=False,
        sanction_lists=[],
        details="Compliance check not integrated with live lists yet.",
    )
