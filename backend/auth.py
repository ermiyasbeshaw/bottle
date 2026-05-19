import hashlib
import hmac
import json
import time
from datetime import datetime, timedelta
from typing import Optional
from urllib.parse import unquote

from jose import JWTError, jwt
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from config import settings
from database import get_db
from models import User

security = HTTPBearer(auto_error=False)


def verify_telegram_init_data(init_data: str) -> Optional[dict]:
    """
    Verify Telegram WebApp initData using HMAC-SHA256.
    Returns parsed data dict if valid, None if invalid.
    """
    if not init_data:
        return None

    # In development, allow mock data
    if settings.environment == "development" and init_data.startswith("mock_"):
        return {"user": {"id": 12345678, "first_name": "Dev", "username": "devuser"}}

    try:
        # Parse the init_data string
        params = {}
        for part in init_data.split("&"):
            if "=" in part:
                key, value = part.split("=", 1)
                params[unquote(key)] = unquote(value)

        received_hash = params.pop("hash", None)
        if not received_hash:
            return None

        # Check auth_date is not too old (1 hour)
        auth_date = int(params.get("auth_date", 0))
        if time.time() - auth_date > 3600:
            if settings.is_production:
                return None  # Expired in production

        # Build data check string
        data_check_string = "\n".join(
            f"{k}={v}" for k, v in sorted(params.items())
        )

        # Compute HMAC
        secret_key = hmac.new(
            b"WebAppData",
            settings.telegram_bot_token.encode(),
            hashlib.sha256,
        ).digest()

        computed_hash = hmac.new(
            secret_key,
            data_check_string.encode(),
            hashlib.sha256,
        ).hexdigest()

        if not hmac.compare_digest(computed_hash, received_hash):
            return None

        # Parse user data
        result = dict(params)
        if "user" in result:
            result["user"] = json.loads(result["user"])

        return result

    except Exception:
        return None


def create_access_token(user_id: str) -> str:
    expire = datetime.utcnow() + timedelta(minutes=settings.jwt_expire_minutes)
    payload = {"sub": user_id, "exp": expire, "iat": datetime.utcnow()}
    return jwt.encode(payload, settings.jwt_secret, algorithm="HS256")


def decode_access_token(token: str) -> Optional[str]:
    try:
        payload = jwt.decode(token, settings.jwt_secret, algorithms=["HS256"])
        return payload.get("sub")
    except JWTError:
        return None


async def get_current_user(
    credentials: Optional[HTTPAuthorizationCredentials] = Depends(security),
    db: AsyncSession = Depends(get_db),
) -> User:
    if not credentials:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Not authenticated",
        )

    user_id = decode_access_token(credentials.credentials)
    if not user_id:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired token",
        )

    result = await db.execute(select(User).where(User.id == user_id))
    user = result.scalar_one_or_none()

    if not user or not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User not found",
        )

    # Update last active
    user.last_active = datetime.utcnow()
    await db.commit()

    return user
