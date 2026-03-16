from typing import AsyncGenerator
from sqlalchemy.ext.asyncio import AsyncSession
from fastapi import Request
from shared_utils.db import PostgresManager

async def get_db(request: Request) -> AsyncGenerator[AsyncSession, None]:
    postgres: PostgresManager = request.app.state.postgres
    async for session in postgres.get_db():
        yield session
