"""MongoDB async driver management."""
from __future__ import annotations
from typing import Any
from motor.motor_asyncio import AsyncIOMotorClient, AsyncIOMotorDatabase

class MongoManager:
    def __init__(self, uri: str, database_name: str | None = None):
        self.uri = uri
        self.database_name = database_name
        self._client: AsyncIOMotorClient | None = None

    async def initialize(self) -> None:
        self._client = AsyncIOMotorClient(self.uri)

    async def close(self) -> None:
        if self._client:
            self._client.close()
            self._client = None

    def get_client(self) -> AsyncIOMotorClient:
        if not self._client:
            raise RuntimeError("MongoDB client not initialised")
        return self._client

    def get_db(self, name: str | None = None) -> AsyncIOMotorDatabase:
        db_name = name or self.database_name
        if not db_name:
            raise ValueError("Database name must be provided")
        return self.get_client()[db_name]
