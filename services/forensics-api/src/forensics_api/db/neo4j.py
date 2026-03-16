"""Neo4j async driver management."""

from __future__ import annotations

from neo4j import AsyncGraphDatabase, AsyncDriver

from forensics_api.config import settings

_driver: AsyncDriver | None = None
neo4j_driver: AsyncDriver | None = None


async def init_neo4j() -> None:
    global _driver, neo4j_driver  # noqa: PLW0603
    _driver = AsyncGraphDatabase.driver(
        settings.NEO4J_URI,
        auth=(settings.NEO4J_USER, settings.NEO4J_PASSWORD),
        max_connection_pool_size=settings.NEO4J_MAX_CONNECTION_POOL_SIZE,
        database=settings.NEO4J_DATABASE,
    )
    neo4j_driver = _driver


async def close_neo4j() -> None:
    global _driver  # noqa: PLW0603
    if _driver is not None:
        await _driver.close()
        _driver = None


def get_driver() -> AsyncDriver:
    if _driver is None:
        raise RuntimeError("Neo4j driver not initialised. Call init_neo4j() first.")
    return _driver


async def get_neo4j_session():
    async with get_driver().session() as session:
        yield session
