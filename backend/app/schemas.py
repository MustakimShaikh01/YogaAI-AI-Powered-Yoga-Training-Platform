"""
Pydantic schemas for request/response validation.
"""
from pydantic import BaseModel, EmailStr
from typing import Optional, List
from datetime import datetime


# ── Auth ──────────────────────────────────────────────────────────────────────

class UserRegister(BaseModel):
    name: str
    email: EmailStr
    password: str


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user_id: str
    name: str
    role: str


class UserOut(BaseModel):
    id: str
    name: str
    email: str
    role: str
    created_at: datetime

    class Config:
        from_attributes = True


# ── Session ───────────────────────────────────────────────────────────────────

class SessionCreate(BaseModel):
    pose: Optional[str] = None
    score: Optional[int] = 0
    accuracy: Optional[float] = 0.0
    balance: Optional[float] = 0.0
    stability: Optional[float] = 0.0
    duration: Optional[int] = 0


class SessionOut(BaseModel):
    id: str
    user_id: str
    pose: Optional[str]
    score: int
    accuracy: float
    balance: float
    stability: float
    duration: int
    created_at: datetime

    class Config:
        from_attributes = True


# ── Feedback ──────────────────────────────────────────────────────────────────

class FeedbackOut(BaseModel):
    id: str
    session_id: str
    message: str
    severity: str
    created_at: datetime

    class Config:
        from_attributes = True


# ── Analytics ─────────────────────────────────────────────────────────────────

class WeeklyStats(BaseModel):
    date: str
    sessions: int
    avg_score: float
    avg_duration: float


class AnalyticsSummary(BaseModel):
    total_sessions: int
    avg_score: float
    total_duration: int
    weekly: List[WeeklyStats]


# ── WebSocket ─────────────────────────────────────────────────────────────────

class PoseResult(BaseModel):
    pose: str
    confidence: float
    accuracy: float
    balance: float
    stability: float
    feedback: List[str]
    landmarks: Optional[List[dict]] = None
