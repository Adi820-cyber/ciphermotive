"""Shared FastAPI dependencies — authentication and current-user helpers."""

from __future__ import annotations

import base64
import hashlib
import hmac
import json
import time

import structlog
from fastapi import Depends, Header, HTTPException, status

from forensics_api.config import settings

log = structlog.get_logger(__name__)

# ------------------------------------------------------------------
# Token verification
# ------------------------------------------------------------------

_STUB_USER = {
    "sub": "demo-user",
    "role": "admin",
    "email": "admin@cyphermotive.io",
}


def _decode_token(token: str) -> dict:
    """Decode and verify the HMAC token produced by auth.py.

    Raises HTTPException(401) if the token is invalid or expired.
    """
    try:
        b64_part, sig = token.rsplit(".", 1)
        payload_str = base64.urlsafe_b64decode(b64_part + "==").decode()
        expected_sig = hmac.new(
            settings.SECRET_KEY.encode(),
            payload_str.encode(),
            hashlib.sha256,
        ).hexdigest()
        if not hmac.compare_digest(sig, expected_sig):
            raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Invalid token signature")
        payload = json.loads(payload_str)
        if payload.get("exp", 0) < time.time():
            raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Token expired")
        return payload
    except HTTPException:
        raise
    except Exception:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Malformed token")


# ------------------------------------------------------------------
# Dependencies
# ------------------------------------------------------------------

async def require_auth(
    authorization: str = Header(default=""),
) -> dict:
    """Require a valid Bearer token. Returns the decoded payload dict.

    In AUTH_DISABLED mode (default for dev/offline) any request is
    accepted and a stub admin user is returned.
    """
    if settings.AUTH_DISABLED:
        return _STUB_USER

    if not authorization.startswith("Bearer "):
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Missing Bearer token")

    token = authorization.removeprefix("Bearer ").strip()

    # Allow the hardcoded demo token from the frontend Login page
    if token == "demo-token":
        return _STUB_USER

    return _decode_token(token)


async def optional_auth(
    authorization: str = Header(default=""),
) -> dict | None:
    """Like require_auth but returns None instead of raising if no token is present."""
    if settings.AUTH_DISABLED:
        return _STUB_USER

    if not authorization.startswith("Bearer "):
        return None

    token = authorization.removeprefix("Bearer ").strip()
    if token == "demo-token":
        return _STUB_USER

    try:
        return _decode_token(token)
    except HTTPException:
        return None
