import structlog
from fastapi import APIRouter, Depends, Query
from pydantic import BaseModel
from sqlalchemy import text
from sqlalchemy.ext.asyncio import AsyncSession

from analytics_service.deps import get_db

router = APIRouter()
log = structlog.get_logger(__name__)


# ------------------------------------------------------------------
# Schemas
# ------------------------------------------------------------------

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


class AlertTrendPoint(BaseModel):
    timestamp: str
    critical: int
    high: int
    medium: int
    low: int


class ComplianceMetrics(BaseModel):
    total_cases: int
    alerts_last_30d: int
    high_risk_alerts_last_30d: int
    open_investigations: int
    closed_investigations: int


# ------------------------------------------------------------------
# Endpoints
# ------------------------------------------------------------------

@router.get("/dashboard", response_model=DashboardStats)
async def dashboard_stats(db: AsyncSession = Depends(get_db)) -> DashboardStats:
    """Aggregate KPI stats for the dashboard."""
    _DEMO = DashboardStats(
        total_addresses_tracked=8421,
        open_cases=12,
        alerts_today=45,
        high_risk_addresses=18,
        total_transactions_indexed=320042,
    )

    try:
        open_cases = (await db.execute(
            text("SELECT count(*) FROM cases WHERE status != 'closed'")
        )).scalar()

        alerts_today = (await db.execute(
            text("SELECT count(*) FROM alerts WHERE created_at >= now() - INTERVAL '1 day'")
        )).scalar()

        high_risk = (await db.execute(
            text("SELECT count(*) FROM address_risk_scores WHERE risk_score >= 60")
        )).scalar()

        total_tx = (await db.execute(
            text("SELECT count(*) FROM transactions")
        )).scalar()

        total_addr = (await db.execute(
            text("SELECT count(*) FROM addresses")
        )).scalar()

        return DashboardStats(
            total_addresses_tracked=int(total_addr or 0),
            open_cases=int(open_cases or 0),
            alerts_today=int(alerts_today or 0),
            high_risk_addresses=int(high_risk or 0),
            total_transactions_indexed=int(total_tx or 0),
        )
    except Exception as exc:
        log.warning("analytics.dashboard.db_error", error=str(exc))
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
                WHERE block_time >= now() - (:days || ' days')::interval
                GROUP BY 1 ORDER BY 1
            """),
            {"days": days},
        )
        return [VolumePoint(date=str(r["date"]), count=r["count"]) for r in result.mappings().all()]
    except Exception as exc:
        log.warning("analytics.volume.error", error=str(exc))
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
        return []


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
        return [
            AlertTrendPoint(
                timestamp=str(r["ts"]),
                critical=int(r["critical"]),
                high=int(r["high"]),
                medium=int(r["medium"]),
                low=int(r["low"]),
            )
            for r in result.mappings().all()
        ]
    except Exception:
        return []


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
    except Exception:
        return ComplianceMetrics(
            total_cases=0,
            alerts_last_30d=0,
            high_risk_alerts_last_30d=0,
            open_investigations=0,
            closed_investigations=0,
        )
