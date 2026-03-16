"""Neo4j async driver management."""
from __future__ import annotations
from typing import Any, AsyncGenerator
from neo4j import AsyncGraphDatabase, AsyncDriver

class Neo4jManager:
    def __init__(self, uri: str, user: str, password: str, database: str = "neo4j", max_pool_size: int = 50):
        self.uri = uri
        self.auth = (user, password)
        self.database = database
        self.max_pool_size = max_pool_size
        self._driver: AsyncDriver | None = None

    async def initialize(self) -> None:
        self._driver = AsyncGraphDatabase.driver(
            self.uri,
            auth=self.auth,
            max_connection_pool_size=self.max_pool_size,
        )

    async def close(self) -> None:
        if self._driver is not None:
            await self._driver.close()
            self._driver = None

    def get_driver(self) -> AsyncDriver:
        if self._driver is None:
            raise RuntimeError("Neo4j driver not initialised")
        return self._driver

    async def get_session(self) -> AsyncGenerator[Any, None]:
        async with self.get_driver().session(database=self.database) as session:
            yield session
