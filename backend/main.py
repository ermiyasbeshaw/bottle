import json
import random
from contextlib import asynccontextmanager
from datetime import datetime
from typing import List, Optional

from fastapi import FastAPI, Depends, HTTPException, Request, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.util import get_remote_address
from slowapi.errors import RateLimitExceeded
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, and_, or_, func

from config import settings
from database import get_db, init_db
from models import User, Swipe, Match, Message, SwipeActionEnum
from auth import (
    verify_telegram_init_data,
    create_access_token,
    get_current_user,
)
from schemas import (
    TelegramAuthRequest,
    AuthResponse,
    UserProfileResponse,
    UpdateProfileRequest,
    OnboardingRequest,
    DiscoverProfileResponse,
    SwipeRequest,
    SwipeResponse,
    MatchResponse,
    MessageResponse,
    SendMessageRequest,
)


# ── Lifespan ──────────────────────────────────────────────────────────────────

@asynccontextmanager
async def lifespan(app: FastAPI):
    await init_db()
    yield


# ── App setup ─────────────────────────────────────────────────────────────────

limiter = Limiter(key_func=get_remote_address)

app = FastAPI(
    title="Bottle API",
    description="Social discovery platform for Ethiopia and Africa",
    version="1.0.0",
    lifespan=lifespan,
    docs_url="/docs" if not settings.is_production else None,
    redoc_url=None,
)

app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ── Helpers ───────────────────────────────────────────────────────────────────

def parse_json_field(value: str, default=None):
    if default is None:
        default = []
    try:
        return json.loads(value) if value else default
    except (json.JSONDecodeError, TypeError):
        return default


def user_to_response(user: User) -> UserProfileResponse:
    return UserProfileResponse(
        id=user.id,
        telegram_id=user.telegram_id,
        first_name=user.first_name,
        last_name=user.last_name,
        username=user.username,
        photo_url=user.photo_url,
        bio=user.bio,
        age=user.age,
        gender=user.gender,
        looking_for=user.looking_for,
        location=user.location,
        interests=parse_json_field(user.interests),
        photos=parse_json_field(user.photos),
        is_verified=user.is_verified,
        is_premium=user.is_premium,
        last_active=user.last_active,
        created_at=user.created_at,
    )


def user_to_discover(user: User, distance_km: Optional[float] = None) -> DiscoverProfileResponse:
    return DiscoverProfileResponse(
        id=user.id,
        first_name=user.first_name,
        age=user.age,
        bio=user.bio,
        location=user.location,
        interests=parse_json_field(user.interests),
        photos=parse_json_field(user.photos),
        is_verified=user.is_verified,
        is_premium=user.is_premium,
        distance_km=distance_km,
        compatibility_score=random.randint(65, 98),
    )


# ── Health ────────────────────────────────────────────────────────────────────

@app.get("/health")
async def health():
    return {"status": "ok", "service": "bottle-api", "version": "1.0.0"}


# ── Auth ──────────────────────────────────────────────────────────────────────

@app.post("/auth/telegram", response_model=AuthResponse)
@limiter.limit("10/minute")
async def telegram_auth(
    request: Request,
    body: TelegramAuthRequest,
    db: AsyncSession = Depends(get_db),
):
    """Authenticate user with Telegram initData."""
    data = verify_telegram_init_data(body.init_data)
    if not data:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid Telegram authentication data",
        )

    tg_user = data.get("user", {})
    if not tg_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No user data in initData",
        )

    telegram_id = tg_user.get("id")
    if not telegram_id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Missing Telegram user ID",
        )

    # Find or create user
    result = await db.execute(
        select(User).where(User.telegram_id == telegram_id)
    )
    user = result.scalar_one_or_none()

    if not user:
        user = User(
            telegram_id=telegram_id,
            first_name=tg_user.get("first_name", "User"),
            last_name=tg_user.get("last_name"),
            username=tg_user.get("username"),
            photo_url=tg_user.get("photo_url"),
            is_premium=tg_user.get("is_premium", False),
            last_active=datetime.utcnow(),
        )
        db.add(user)
        await db.commit()
        await db.refresh(user)
    else:
        # Update profile from Telegram
        user.first_name = tg_user.get("first_name", user.first_name)
        user.last_name = tg_user.get("last_name", user.last_name)
        user.username = tg_user.get("username", user.username)
        user.last_active = datetime.utcnow()
        await db.commit()

    token = create_access_token(user.id)
    return AuthResponse(access_token=token, user=user_to_response(user))


# ── Users ─────────────────────────────────────────────────────────────────────

@app.get("/users/me", response_model=UserProfileResponse)
async def get_my_profile(current_user: User = Depends(get_current_user)):
    return user_to_response(current_user)


@app.patch("/users/me", response_model=UserProfileResponse)
async def update_my_profile(
    body: UpdateProfileRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    if body.bio is not None:
        current_user.bio = body.bio
    if body.age is not None:
        current_user.age = body.age
    if body.gender is not None:
        current_user.gender = body.gender
    if body.looking_for is not None:
        current_user.looking_for = body.looking_for
    if body.location is not None:
        current_user.location = body.location
    if body.interests is not None:
        current_user.interests = json.dumps(body.interests[:5])

    await db.commit()
    await db.refresh(current_user)
    return user_to_response(current_user)


@app.post("/users/me/onboarding", response_model=UserProfileResponse)
async def complete_onboarding(
    body: OnboardingRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    current_user.bio = body.bio
    current_user.age = body.age
    current_user.gender = body.gender
    current_user.looking_for = body.looking_for
    current_user.location = body.location
    current_user.interests = json.dumps(body.interests[:5])
    await db.commit()
    await db.refresh(current_user)
    return user_to_response(current_user)


# ── Discovery ─────────────────────────────────────────────────────────────────

@app.get("/discover", response_model=List[DiscoverProfileResponse])
@limiter.limit("30/minute")
async def get_discover_profiles(
    request: Request,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
    limit: int = 20,
):
    """Get profiles to discover, excluding already-swiped users."""
    # Get IDs of users already swiped
    swiped_result = await db.execute(
        select(Swipe.target_id).where(Swipe.swiper_id == current_user.id)
    )
    swiped_ids = {row[0] for row in swiped_result.fetchall()}
    swiped_ids.add(current_user.id)  # Exclude self

    # Get active users not yet swiped
    query = (
        select(User)
        .where(
            and_(
                User.id.notin_(swiped_ids),
                User.is_active == True,
                User.bio.isnot(None),  # Only show completed profiles
            )
        )
        .order_by(func.random())
        .limit(limit)
    )

    result = await db.execute(query)
    users = result.scalars().all()

    return [user_to_discover(u, distance_km=random.uniform(0.5, 25.0)) for u in users]


@app.post("/discover/swipe", response_model=SwipeResponse)
@limiter.limit("60/minute")
async def swipe_profile(
    request: Request,
    body: SwipeRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Record a swipe and check for mutual match."""
    # Validate target exists
    target_result = await db.execute(
        select(User).where(User.id == body.target_id)
    )
    target = target_result.scalar_one_or_none()
    if not target:
        raise HTTPException(status_code=404, detail="User not found")

    # Check for duplicate swipe
    existing = await db.execute(
        select(Swipe).where(
            and_(
                Swipe.swiper_id == current_user.id,
                Swipe.target_id == body.target_id,
            )
        )
    )
    if existing.scalar_one_or_none():
        return SwipeResponse(matched=False)

    # Record swipe
    action = SwipeActionEnum.like if body.action == "like" else SwipeActionEnum.pass_
    swipe = Swipe(
        swiper_id=current_user.id,
        target_id=body.target_id,
        action=action,
    )
    db.add(swipe)

    matched = False
    match_id = None

    # Check for mutual like
    if body.action == "like":
        mutual_result = await db.execute(
            select(Swipe).where(
                and_(
                    Swipe.swiper_id == body.target_id,
                    Swipe.target_id == current_user.id,
                    Swipe.action == SwipeActionEnum.like,
                )
            )
        )
        mutual = mutual_result.scalar_one_or_none()

        if mutual:
            # Check match doesn't already exist
            existing_match = await db.execute(
                select(Match).where(
                    or_(
                        and_(
                            Match.user1_id == current_user.id,
                            Match.user2_id == body.target_id,
                        ),
                        and_(
                            Match.user1_id == body.target_id,
                            Match.user2_id == current_user.id,
                        ),
                    )
                )
            )
            if not existing_match.scalar_one_or_none():
                match = Match(
                    user1_id=current_user.id,
                    user2_id=body.target_id,
                )
                db.add(match)
                await db.flush()
                matched = True
                match_id = match.id

    await db.commit()
    return SwipeResponse(matched=matched, match_id=match_id)


# ── Matches ───────────────────────────────────────────────────────────────────

@app.get("/matches", response_model=List[MatchResponse])
async def get_matches(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Get all matches for the current user."""
    result = await db.execute(
        select(Match).where(
            or_(
                Match.user1_id == current_user.id,
                Match.user2_id == current_user.id,
            )
        ).order_by(Match.created_at.desc())
    )
    matches = result.scalars().all()

    response = []
    for match in matches:
        # Get the other user
        other_id = (
            match.user2_id
            if match.user1_id == current_user.id
            else match.user1_id
        )
        other_result = await db.execute(select(User).where(User.id == other_id))
        other_user = other_result.scalar_one_or_none()
        if not other_user:
            continue

        # Get last message
        last_msg_result = await db.execute(
            select(Message)
            .where(Message.match_id == match.id)
            .order_by(Message.created_at.desc())
            .limit(1)
        )
        last_msg = last_msg_result.scalar_one_or_none()

        # Count unread
        unread_result = await db.execute(
            select(func.count(Message.id)).where(
                and_(
                    Message.match_id == match.id,
                    Message.sender_id != current_user.id,
                    Message.is_read == False,
                )
            )
        )
        unread_count = unread_result.scalar() or 0

        response.append(
            MatchResponse(
                id=match.id,
                matched_user=user_to_discover(other_user),
                created_at=match.created_at,
                last_message=last_msg.content if last_msg else None,
                unread_count=unread_count,
            )
        )

    return response


@app.get("/matches/{match_id}/messages", response_model=List[MessageResponse])
async def get_messages(
    match_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Get messages for a match."""
    # Verify user is part of this match
    match_result = await db.execute(
        select(Match).where(
            and_(
                Match.id == match_id,
                or_(
                    Match.user1_id == current_user.id,
                    Match.user2_id == current_user.id,
                ),
            )
        )
    )
    match = match_result.scalar_one_or_none()
    if not match:
        raise HTTPException(status_code=404, detail="Match not found")

    # Mark messages as read
    msgs_result = await db.execute(
        select(Message).where(
            and_(
                Message.match_id == match_id,
                Message.sender_id != current_user.id,
                Message.is_read == False,
            )
        )
    )
    unread_msgs = msgs_result.scalars().all()
    for msg in unread_msgs:
        msg.is_read = True
    await db.commit()

    # Get all messages
    all_msgs_result = await db.execute(
        select(Message)
        .where(Message.match_id == match_id)
        .order_by(Message.created_at.asc())
    )
    messages = all_msgs_result.scalars().all()

    return [
        MessageResponse(
            id=m.id,
            match_id=m.match_id,
            sender_id=m.sender_id,
            content=m.content,
            created_at=m.created_at,
            is_read=m.is_read,
        )
        for m in messages
    ]


@app.post("/matches/{match_id}/messages", response_model=MessageResponse)
@limiter.limit("30/minute")
async def send_message(
    request: Request,
    match_id: str,
    body: SendMessageRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Send a message in a match."""
    # Verify user is part of this match
    match_result = await db.execute(
        select(Match).where(
            and_(
                Match.id == match_id,
                or_(
                    Match.user1_id == current_user.id,
                    Match.user2_id == current_user.id,
                ),
            )
        )
    )
    match = match_result.scalar_one_or_none()
    if not match:
        raise HTTPException(status_code=404, detail="Match not found")

    message = Message(
        match_id=match_id,
        sender_id=current_user.id,
        content=body.content.strip(),
    )
    db.add(message)
    await db.commit()
    await db.refresh(message)

    return MessageResponse(
        id=message.id,
        match_id=message.match_id,
        sender_id=message.sender_id,
        content=message.content,
        created_at=message.created_at,
        is_read=message.is_read,
    )


# ── Webhook (from Next.js relay) ──────────────────────────────────────────────

@app.post("/webhook")
async def telegram_webhook(request: Request):
    """Receive Telegram updates forwarded from Next.js."""
    # Verify webhook secret
    secret = request.headers.get("X-Webhook-Secret", "")
    if settings.webhook_secret and secret != settings.webhook_secret:
        return JSONResponse({"ok": False}, status_code=403)

    try:
        body = await request.json()
        # Bot logic is handled in bot/main.py
        # This endpoint just acknowledges receipt
        return {"ok": True}
    except Exception:
        return {"ok": True}
