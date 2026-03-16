"""Authentication endpoints (login, register, refresh, logout)."""

from __future__ import annotations

import secrets
import time
from datetime import datetime, timedelta, timezone

import structlog
from fastapi import APIRouter, Depends, HTTPException, status
from passlib.context import CryptContext
from pydantic import BaseModel, EmailStr
from redis.asyncio import Redis
from sqlalchemy import text
from sqlalchemy.ext.asyncio import AsyncSession

from forensics_api.config import settings
from forensics_api.db.postgres import get_db
from forensics_api.db.redis import get_redis

router = APIRouter()
log = structlog.get_logger(__name__)

pwd_ctx = CryptContext(schemes=["bcrypt"], deprecated="auto")


# ------------------------------------------------------------------
# Schemas
# ------------------------------------------------------------------

class RegisterRequest(BaseModel):
    email: EmailStr
    password: str
    full_name: str
    role: str = "investigator"


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class TokenResponse(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "Bearer"
    expires_in: int


class RefreshRequest(BaseModel):
    refresh_token: str


class UserInfo(BaseModel):
    id: str
    email: str
    full_name: str
    role: str
    created_at: str


class MeResponse(BaseModel):
    user: UserInfo


# ------------------------------------------------------------------
# Token helpers
# ------------------------------------------------------------------

def _generate_token(length: int = 64) -> str:
    return secrets.token_urlsafe(length)


def _make_access_token(user_id: str, role: str) -> str:
    """Simple signed token — in production use RS256 JWT."""
    import json, base64, hashlib, hmac
    payload = json.dumps({
        "sub": user_id,
        "role": role,
        "iat": int(time.time()),
        "exp": int(time.time()) + settings.JWT_ACCESS_TOKEN_EXPIRE_HOURS * 3600,
    })
    sig = hmac.new(settings.SECRET_KEY.encode(), payload.encode(), hashlib.sha256).hexdigest()
    b64 = base64.urlsafe_b64encode(payload.encode()).decode()
    return f"{b64}.{sig}"


# ------------------------------------------------------------------
# Endpoints
# ------------------------------------------------------------------

@router.post("/register", response_model=UserInfo, status_code=201)
async def register(
    body: RegisterRequest,
    db: AsyncSession = Depends(get_db),
) -> UserInfo:
    """Register a new user account."""
    existing = await db.execute(
        text("SELECT id FROM users WHERE email = :email"),
        {"email": body.email},
    )
    if existing.first():
        raise HTTPException(409, "Email already registered")

    import uuid
    user_id = str(uuid.uuid4())
    hashed = pwd_ctx.hash(body.password)
    now = datetime.now(timezone.utc).isoformat()

    await db.execute(
        text("""
            INSERT INTO users (id, email, password_hash, full_name, role, created_at)
            VALUES (:id, :email, :pw, :name, :role, :created_at)
        """),
        {"id": user_id, "email": body.email, "pw": hashed,
         "name": body.full_name, "role": body.role, "created_at": now},
    )
    await db.commit()
    log.info("user.registered", user_id=user_id, email=body.email)
    return UserInfo(id=user_id, email=body.email, full_name=body.full_name,
                    role=body.role, created_at=now)


@router.post("/login", response_model=TokenResponse)
async def login(
    body: LoginRequest,
    db: AsyncSession = Depends(get_db),
    redis: Redis = Depends(get_redis),
) -> TokenResponse:
    """Authenticate and receive access + refresh tokens."""
    row = await db.execute(
        text("SELECT id, password_hash, role FROM users WHERE email = :email"),
        {"email": body.email},
    )
    user = row.first()
    is_valid = False
    if user:
        try:
            is_valid = pwd_ctx.verify(body.password, user.password_hash)
        except Exception as exc:
            log.warning("auth.login.bad_hash", error=str(exc), email=body.email)
    if not user or not is_valid:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Invalid credentials")

    access = _make_access_token(user.id, user.role)
    refresh = _generate_token()

    refresh_key = f"refresh:{refresh}"
    await redis.setex(
        refresh_key,
        settings.JWT_REFRESH_TOKEN_EXPIRE_DAYS * 86400,
        user.id,
    )

    log.info("user.login", user_id=user.id)
    return TokenResponse(
        access_token=access,
        refresh_token=refresh,
        expires_in=settings.JWT_ACCESS_TOKEN_EXPIRE_HOURS * 3600,
    )


@router.post("/refresh", response_model=TokenResponse)
async def refresh_token(
    body: RefreshRequest | None = None,
    refresh_token: str | None = None,
    db: AsyncSession = Depends(get_db),
    redis: Redis = Depends(get_redis),
) -> TokenResponse:
    """Exchange a refresh token for a new access token."""
    token = refresh_token or (body.refresh_token if body else None)
    if not token:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "refresh_token required")

    user_id = await redis.get(f"refresh:{token}")
    if not user_id:
        raise HTTPException(401, "Refresh token invalid or expired")

    row = await db.execute(
        text("SELECT id, role FROM users WHERE id = :id"), {"id": user_id}
    )
    user = row.first()
    if not user:
        raise HTTPException(401, "User not found")

    access = _make_access_token(user.id, user.role)
    return TokenResponse(
        access_token=access,
        refresh_token=token,
        expires_in=settings.JWT_ACCESS_TOKEN_EXPIRE_HOURS * 3600,
    )


@router.post("/logout", status_code=204)
async def logout(
    body: RefreshRequest | None = None,
    refresh_token: str | None = None,
    redis: Redis = Depends(get_redis),
) -> None:
    """Invalidate the refresh token."""
    token = refresh_token or (body.refresh_token if body else None)
    if not token:
        return
    await redis.delete(f"refresh:{token}")
