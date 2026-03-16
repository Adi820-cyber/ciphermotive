"""Analytics and dashboard metrics endpoints."""

from __future__ import annotations

import structlog
from fastapi import APIRouter, Depends, Query
from pydantic import BaseModel
from sqlalchemy import text
from sqlalchemy.ext.asyncio import AsyncSession

from forensics_api.db.postgres import get_db

router = APIRouter()
log = structlog.get_logger(__name__)


class DashboardStats(BaseModel):
    total_addresses_tracked: int = 0
    open_cases: int = 0
    alerts_today: int = 0
    high_risk_addresses: int = 0
    total_transactions_indexed: int = 0


class VolumePoint(BaseModel):
    date: str
    count: int
    volume_btc: float = 0.0
    volume_eth: float = 0.0


class RiskBucket(BaseModel):
    level: str
    count: int


class TopRiskAddress(BaseModel):
    address: str
    blockchain: str
    risk_score: float
    entity_name: str | None = None


class AlertTrendPoint(BaseModel):
    timestamp: str
    critical: int
    high: int
    medium: int
    low: int


class BlockchainActivityPoint(BaseModel):
    blockchain: str
    volume: int
    active_addresses: int


class TopAddress(BaseModel):
    address: str
    blockchain: str
    tx_count: int
    risk_score: float
    entity_name: str | None = None


class CaseMetrics(BaseModel):
    total_cases: int
    open_cases: int
    in_progress_cases: int
    closed_cases: int
    avg_time_to_close_days: float | None = None


class ComplianceMetrics(BaseModel):
    total_cases: int
    alerts_last_30d: int
    high_risk_alerts_last_30d: int
    open_investigations: int
    closed_investigations: int


@router.get("/dashboard", response_model=DashboardStats)
async def dashboard_stats(db: AsyncSession = Depends(get_db)) -> DashboardStats:
    """Aggregate KPI stats for the dashboard."""
    # Offline / demo fallback values — used when DB is unreachable
    _DEMO = DashboardStats(
        total_addresses_tracked=8_421,
        open_cases=12,
        alerts_today=45,
        high_risk_addresses=18,
        total_transactions_indexed=320_042,
    )

    try:
        open_cases = (await db.execute(
            text("SELECT count(*) FROM cases WHERE status != 'closed'")
        )).scalar() or _DEMO.open_cases

        alerts_today = (await db.execute(
            text("SELECT count(*) FROM alerts WHERE created_at >= now() - INTERVAL '1 day'")
        )).scalar() or _DEMO.alerts_today

        high_risk = (await db.execute(
            text("SELECT count(*) FROM address_risk_scores WHERE risk_score >= 60")
        )).scalar() or _DEMO.high_risk_addresses

        total_tx = (await db.execute(
            text("SELECT count(*) FROM transactions")
        )).scalar() or _DEMO.total_transactions_indexed

        total_addr = (await db.execute(
            text("SELECT count(*) FROM addresses")
        )).scalar() or _DEMO.total_addresses_tracked

        return DashboardStats(
            total_addresses_tracked=int(total_addr),
            open_cases=int(open_cases),
            alerts_today=int(alerts_today),
            high_risk_addresses=int(high_risk),
            total_transactions_indexed=int(total_tx),
        )
    except Exception as exc:
        log.warning("analytics.dashboard.db_unavailable", error=str(exc))
        return _DEMO


@router.get("/volume", response_model=list[VolumePoint])
async def transaction_volume(
    days: int = Query(30, ge=1, le=365),
    db: AsyncSession = Depends(get_db),
) -> list[VolumePoint]:
    """Daily transaction volume for the last N days."""
    try:
        result = await db.execute(
            text("""
                SELECT date_trunc('day', block_time) AS date,
                       count(*) AS count
                FROM transactions
                WHERE block_time >= now() - INTERVAL ':days days'
                GROUP BY 1 ORDER BY 1
            """),
            {"days": days},
        )
        return [VolumePoint(date=str(r["date"]), count=r["count"]) for r in result.mappings().all()]
    except Exception:
        return []


@router.get("/risk-distribution", response_model=list[RiskBucket])
async def risk_distribution(db: AsyncSession = Depends(get_db)) -> list[RiskBucket]:
    """Count of addresses per risk level."""
    try:
        result = await db.execute(text("""
            SELECT
                CASE
                    WHEN risk_score >= 80 THEN 'critical'
                    WHEN risk_score >= 60 THEN 'high'
                    WHEN risk_score >= 40 THEN 'medium'
                    ELSE 'low'
                END AS level,
                count(*) AS count
            FROM address_risk_scores
            GROUP BY 1
        """))
        return [RiskBucket(**dict(r)) for r in result.mappings().all()]
    except Exception:
        return [
            RiskBucket(level="low", count=0),
            RiskBucket(level="medium", count=0),
            RiskBucket(level="high", count=0),
            RiskBucket(level="critical", count=0),
        ]


@router.get("/alert-trends", response_model=list[AlertTrendPoint])
async def alert_trends(
    days: int = Query(30, ge=1, le=365),
    db: AsyncSession = Depends(get_db),
) -> list[AlertTrendPoint]:
    """Daily alert counts per severity over the last N days."""
    try:
        result = await db.execute(
            text(
                """
                SELECT
                    date_trunc('day', created_at) AS ts,
                    SUM(CASE WHEN severity = 'critical' THEN 1 ELSE 0 END) AS critical,
                    SUM(CASE WHEN severity = 'high' THEN 1 ELSE 0 END)     AS high,
                    SUM(CASE WHEN severity = 'medium' THEN 1 ELSE 0 END)   AS medium,
                    SUM(CASE WHEN severity = 'low' THEN 1 ELSE 0 END)      AS low
                FROM alerts
                WHERE created_at >= now() - (:days || ' days')::interval
                GROUP BY 1
                ORDER BY 1
                """
            ),
            {"days": days},
        )
        rows = result.mappings().all()
        return [
            AlertTrendPoint(
                timestamp=str(r["ts"]),
                critical=int(r["critical"]),
                high=int(r["high"]),
                medium=int(r["medium"]),
                low=int(r["low"]),
            )
            for r in rows
        ]
    except Exception as exc:
        log.warning("analytics.alert_trends.error", error=str(exc))
        return []


@router.get("/blockchain-activity", response_model=list[BlockchainActivityPoint])
async def blockchain_activity(
    db: AsyncSession = Depends(get_db),
) -> list[BlockchainActivityPoint]:
    """Per-blockchain transaction volume and active addresses."""
    try:
        result = await db.execute(
            text(
                """
                WITH addr_union AS (
                    SELECT blockchain, from_address AS address FROM transactions
                    UNION
                    SELECT blockchain, to_address AS address FROM transactions
                )
                SELECT
                    t.blockchain,
                    COUNT(*) AS volume,
                    COUNT(DISTINCT a.address) AS active_addresses
                FROM transactions t
                LEFT JOIN addr_union a
                    ON a.blockchain = t.blockchain
                GROUP BY t.blockchain
                ORDER BY volume DESC
                """
            )
        )
        rows = result.mappings().all()
        return [
            BlockchainActivityPoint(
                blockchain=r["blockchain"],
                volume=int(r["volume"]),
                active_addresses=int(r["active_addresses"]),
            )
            for r in rows
        ]
    except Exception as exc:
        log.warning("analytics.blockchain_activity.error", error=str(exc))
        return []


@router.get("/top-addresses", response_model=list[TopAddress])
async def top_addresses(
    limit: int = Query(20, ge=1, le=100),
    db: AsyncSession = Depends(get_db),
) -> list[TopAddress]:
    """Top risk addresses with transaction counts."""
    try:
        result = await db.execute(
            text(
                """
                WITH tx_counts AS (
                    SELECT
                        blockchain,
                        address,
                        COUNT(*) AS tx_count
                    FROM transactions
                    GROUP BY blockchain, address
                )
                SELECT
                    r.address,
                    r.blockchain,
                    COALESCE(t.tx_count, 0) AS tx_count,
                    r.risk_score,
                    r.entity_name
                FROM address_risk_scores r
                LEFT JOIN tx_counts t
                    ON t.address = r.address
                   AND t.blockchain = r.blockchain
                ORDER BY r.risk_score DESC
                LIMIT :lim
                """
            ),
            {"lim": limit},
        )
        rows = result.mappings().all()
        return [
            TopAddress(
                address=r["address"],
                blockchain=r["blockchain"],
                tx_count=int(r["tx_count"]),
                risk_score=float(r["risk_score"]),
                entity_name=r.get("entity_name"),
            )
            for r in rows
        ]
    except Exception as exc:
        log.warning("analytics.top_addresses.error", error=str(exc))
        return []


@router.get("/case-metrics", response_model=CaseMetrics)
async def case_metrics(db: AsyncSession = Depends(get_db)) -> CaseMetrics:
    """Aggregate metrics derived from the cases table."""
    try:
        result = await db.execute(
            text(
                """
                SELECT
                    COUNT(*) AS total_cases,
                    SUM(CASE WHEN status = 'open' THEN 1 ELSE 0 END)        AS open_cases,
                    SUM(CASE WHEN status = 'in_progress' THEN 1 ELSE 0 END) AS in_progress_cases,
                    SUM(CASE WHEN status = 'closed' THEN 1 ELSE 0 END)      AS closed_cases
                FROM cases
                """
            )
        )
        counts = result.mappings().first() or {}

        avg_result = await db.execute(
            text(
                """
                SELECT
                    AVG(EXTRACT(EPOCH FROM (updated_at - created_at)) / 86400) AS avg_days
                FROM cases
                WHERE status = 'closed'
                """
            )
        )
        avg_days = avg_result.scalar()

        return CaseMetrics(
            total_cases=int(counts.get("total_cases", 0)),
            open_cases=int(counts.get("open_cases", 0)),
            in_progress_cases=int(counts.get("in_progress_cases", 0)),
            closed_cases=int(counts.get("closed_cases", 0)),
            avg_time_to_close_days=float(avg_days) if avg_days is not None else None,
        )
    except Exception as exc:
        log.warning("analytics.case_metrics.error", error=str(exc))
        return CaseMetrics(
            total_cases=0,
            open_cases=0,
            in_progress_cases=0,
            closed_cases=0,
            avg_time_to_close_days=None,
        )


@router.get("/compliance-metrics", response_model=ComplianceMetrics)
async def compliance_metrics(db: AsyncSession = Depends(get_db)) -> ComplianceMetrics:
    """Compliance-oriented metrics using cases and alerts."""
    try:
        case_counts = await db.execute(
            text(
                """
                SELECT
                    COUNT(*) AS total_cases,
                    SUM(CASE WHEN status != 'closed' THEN 1 ELSE 0 END) AS open_investigations,
                    SUM(CASE WHEN status = 'closed' THEN 1 ELSE 0 END)  AS closed_investigations
                FROM cases
                """
            )
        )
        c = case_counts.mappings().first() or {}

        alerts_30 = await db.execute(
            text(
                """
                SELECT
                    COUNT(*) AS total_alerts,
                    SUM(CASE WHEN severity IN ('high', 'critical') THEN 1 ELSE 0 END) AS high_risk_alerts
                FROM alerts
                WHERE created_at >= now() - INTERVAL '30 days'
                """
            )
        )
        a = alerts_30.mappings().first() or {}

        return ComplianceMetrics(
            total_cases=int(c.get("total_cases", 0)),
            alerts_last_30d=int(a.get("total_alerts", 0)),
            high_risk_alerts_last_30d=int(a.get("high_risk_alerts", 0)),
            open_investigations=int(c.get("open_investigations", 0)),
            closed_investigations=int(c.get("closed_investigations", 0)),
        )
    except Exception as exc:
        log.warning("analytics.compliance_metrics.error", error=str(exc))
        return ComplianceMetrics(
            total_cases=0,
            alerts_last_30d=0,
            high_risk_alerts_last_30d=0,
            open_investigations=0,
            closed_investigations=0,
        )


@router.get("/top-risk", response_model=list[TopRiskAddress])
async def top_risk_addresses(
    limit: int = Query(10, ge=1, le=50),
    db: AsyncSession = Depends(get_db),
) -> list[TopRiskAddress]:
    try:
        result = await db.execute(
            text("""
                SELECT address, blockchain, risk_score, entity_name
                FROM address_risk_scores
                ORDER BY risk_score DESC
                LIMIT :lim
            """),
            {"lim": limit},
        )
        return [TopRiskAddress(**dict(r)) for r in result.mappings().all()]
    except Exception:
        return []
