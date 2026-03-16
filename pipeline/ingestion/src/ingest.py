import asyncio
import json
import random
import uuid
from datetime import datetime, timezone
import redis.asyncio as redis
import structlog

log = structlog.get_logger()

# Config (Should ideally come from environment)
REDIS_URL = "redis://localhost:6379"
BLOCKCHAINS = ["ethereum", "bitcoin", "solana", "polygon"]
ASSETS = {"ethereum": "ETH", "bitcoin": "BTC", "solana": "SOL", "polygon": "MATIC"}

async def run_ingestion():
    """Mock ingestion worker that streams random transactions to Redis."""
    r = redis.from_url(REDIS_URL)
    log.info("ingestion.started", redis_url=REDIS_URL)

    try:
        while True:
            # Simulate a transaction
            blockchain = random.choice(BLOCKCHAINS)
            tx = {
                "hash": "0x" + uuid.uuid4().hex,
                "blockchain": blockchain,
                "from": "0x" + uuid.uuid4().hex[:40],
                "to": "0x" + uuid.uuid4().hex[:40],
                "value": str(random.uniform(0.1, 50.0)),
                "asset": ASSETS[blockchain],
                "timestamp": datetime.now(timezone.utc).isoformat(),
                "block_height": random.randint(1000000, 2000000)
            }

            # 1. Store in recent transactions list
            await r.lpush("tx:recent", json.dumps(tx))
            await r.ltrim("tx:recent", 0, 99)

            # 2. Publish to 'tracing' channel for real-time UI updates
            await r.publish("tracing", json.dumps(tx))

            # 3. Randomly trigger alerts for 'high risk' simulation
            if random.random() < 0.05:
                alert = {
                    "id": str(uuid.uuid4()),
                    "type": "high_risk_tx",
                    "severity": random.choice(["high", "critical"]),
                    "address": tx["from"],
                    "blockchain": tx["blockchain"],
                    "message": f"High value transaction detected from {tx['from'][:10]}...",
                    "tx_hash": tx["hash"],
                    "acknowledged": False,
                    "created_at": tx["timestamp"]
                }
                await r.lpush("alerts:feed", json.dumps(alert))
                await r.ltrim("alerts:feed", 0, 999)
                await r.publish("alerts", json.dumps(alert))
                log.info("alert.triggered", alert_id=alert["id"])

            await asyncio.sleep(random.uniform(0.5, 2.0))
    except Exception as e:
        log.error("ingestion.error", error=str(e))
    finally:
        await r.close()

if __name__ == "__main__":
    structlog.configure(
        processors=[structlog.processors.JSONRenderer()]
    )
    asyncio.run(run_ingestion())
