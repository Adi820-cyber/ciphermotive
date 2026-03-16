from fastapi import Request
from shared_utils.db import Neo4jManager, RedisManager

async def get_neo4j_session(request: Request):
    neo4j: Neo4jManager = request.app.state.neo4j
    async with neo4j.get_session() as session:
        yield session

async def get_redis(request: Request):
    redis: RedisManager = request.app.state.redis
    yield redis.get_client()
