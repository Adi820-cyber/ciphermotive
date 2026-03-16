from fastapi import Request
from shared_utils.db import MongoManager, RedisManager

async def get_mongo_db(request: Request):
    mongo: MongoManager = request.app.state.mongo
    return mongo.get_db()

async def get_redis(request: Request):
    redis: RedisManager = request.app.state.redis
    yield redis.get_client()
