from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime
from enum import Enum


class GenderEnum(str, Enum):
    male = "male"
    female = "female"
    non_binary = "non_binary"
    prefer_not_to_say = "prefer_not_to_say"


class LookingForEnum(str, Enum):
    relationship = "relationship"
    friendship = "friendship"
    casual = "casual"
    networking = "networking"


# ── Auth ──────────────────────────────────────────────────────────────────────

class TelegramAuthRequest(BaseModel):
    init_data: str


class AuthResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: "UserProfileResponse"


# ── User ──────────────────────────────────────────────────────────────────────

class UserProfileResponse(BaseModel):
    id: str
    telegram_id: int
    first_name: str
    last_name: Optional[str] = None
    username: Optional[str] = None
    photo_url: Optional[str] = None
    bio: Optional[str] = None
    age: Optional[int] = None
    gender: Optional[GenderEnum] = None
    looking_for: Optional[LookingForEnum] = None
    location: Optional[str] = None
    interests: List[str] = []
    photos: List[str] = []
    is_verified: bool = False
    is_premium: bool = False
    last_active: datetime
    created_at: datetime

    class Config:
        from_attributes = True


class UpdateProfileRequest(BaseModel):
    bio: Optional[str] = Field(None, max_length=200)
    age: Optional[int] = Field(None, ge=18, le=80)
    gender: Optional[GenderEnum] = None
    looking_for: Optional[LookingForEnum] = None
    location: Optional[str] = Field(None, max_length=100)
    interests: Optional[List[str]] = Field(None, max_length=5)


class OnboardingRequest(BaseModel):
    bio: str = Field(..., min_length=10, max_length=200)
    age: int = Field(..., ge=18, le=80)
    gender: GenderEnum
    looking_for: LookingForEnum
    location: str = Field(..., min_length=1, max_length=100)
    interests: List[str] = Field(default=[], max_length=5)


# ── Discovery ─────────────────────────────────────────────────────────────────

class DiscoverProfileResponse(BaseModel):
    id: str
    first_name: str
    age: Optional[int] = None
    bio: Optional[str] = None
    location: Optional[str] = None
    interests: List[str] = []
    photos: List[str] = []
    is_verified: bool = False
    is_premium: bool = False
    distance_km: Optional[float] = None
    compatibility_score: Optional[int] = None

    class Config:
        from_attributes = True


class SwipeRequest(BaseModel):
    target_id: str
    action: str = Field(..., pattern="^(like|pass)$")


class SwipeResponse(BaseModel):
    matched: bool
    match_id: Optional[str] = None


# ── Matches ───────────────────────────────────────────────────────────────────

class MatchResponse(BaseModel):
    id: str
    matched_user: DiscoverProfileResponse
    created_at: datetime
    last_message: Optional[str] = None
    unread_count: int = 0

    class Config:
        from_attributes = True


class MessageResponse(BaseModel):
    id: str
    match_id: str
    sender_id: str
    content: str
    created_at: datetime
    is_read: bool

    class Config:
        from_attributes = True


class SendMessageRequest(BaseModel):
    content: str = Field(..., min_length=1, max_length=1000)


# Update forward reference
AuthResponse.model_rebuild()
