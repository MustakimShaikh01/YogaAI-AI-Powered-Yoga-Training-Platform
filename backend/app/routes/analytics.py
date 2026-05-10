"""
Analytics routes — weekly stats, summary.
"""
from datetime import datetime, timedelta
from typing import List
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session as DBSession
from sqlalchemy import func
from app.database import get_db
from app.models.orm import User, Session as YogaSession
from app.schemas import AnalyticsSummary, WeeklyStats
from app.utils.auth import get_current_user

router = APIRouter(prefix="/api/analytics", tags=["analytics"])


@router.get("/summary", response_model=AnalyticsSummary)
def analytics_summary(
    db: DBSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    sessions = (
        db.query(YogaSession).filter(YogaSession.user_id == current_user.id).all()
    )
    total = len(sessions)
    avg_score = round(sum(s.score for s in sessions) / total, 1) if total else 0.0
    total_duration = sum(s.duration for s in sessions)

    # Build last-7-days weekly stats
    today = datetime.utcnow().date()
    weekly: List[WeeklyStats] = []
    for i in range(6, -1, -1):
        day = today - timedelta(days=i)
        day_sessions = [
            s for s in sessions if s.created_at.date() == day
        ]
        weekly.append(
            WeeklyStats(
                date=str(day),
                sessions=len(day_sessions),
                avg_score=round(
                    sum(s.score for s in day_sessions) / len(day_sessions), 1
                ) if day_sessions else 0.0,
                avg_duration=round(
                    sum(s.duration for s in day_sessions) / len(day_sessions), 1
                ) if day_sessions else 0.0,
            )
        )

    return AnalyticsSummary(
        total_sessions=total,
        avg_score=avg_score,
        total_duration=total_duration,
        weekly=weekly,
    )
