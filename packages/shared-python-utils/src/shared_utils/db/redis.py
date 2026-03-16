"""Redis async pool management."""
from __future__ import annotations
from typing import AsyncGenerator
from redis.asyncio import ConnectionPool, Redis

class RedisManager:
    def __init__(self, url: str, max_connections: int = 20):
        self.url = url
        self.max_connections = max_connections
        self._pool: ConnectionPool | None = None

    async def initialize(self) -> None:
        self._pool = ConnectionPool.from_url(
            self.url,
            decode_responses=True,
            max_connections=self.max_connections,
        )

    async def close(self) -> None:
        if self._pool:
            await self._pool.aclose()

    def get_client(self) -> Redis:
        if not self._pool:
            raise RuntimeError("Redis pool not initialised")
        return Redis(connection_pool=self._pool)

    async def get_redis(self) -> AsyncGenerator[Redis, None]:
        yield self.get_client()
