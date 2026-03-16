"""Redis async pool."""

from __future__ import annotations

from redis.asyncio import ConnectionPool, Redis

from forensics_api.config import settings


class RedisPool:
    """Lifecycle-managed Redis connection pool."""

    def __init__(self) -> None:
        self._pool: ConnectionPool | None = None

    async def initialize(self) -> None:
        self._pool = ConnectionPool.from_url(
            settings.REDIS_URL,
            decode_responses=True,
            max_connections=20,
        )

    async def close(self) -> None:
        if self._pool:
            await self._pool.aclose()

    def client(self) -> Redis:
        if not self._pool:
            raise RuntimeError("Redis pool not initialised")
        return Redis(connection_pool=self._pool)


redis_pool = RedisPool()


async def get_redis() -> Redis:  # type: ignore[misc]
    yield redis_pool.client()
