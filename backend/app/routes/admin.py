"""
Admin routes — user management, model versions, system analytics.
Requires admin role.
"""
from typing import List
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session as DBSession
from sqlalchemy import func
from app.database import get_db
from app.models.orm import User, Session as YogaSession, ModelVersion
from app.schemas import UserOut, SessionOut
from app.utils.auth import require_admin

router = APIRouter(prefix="/api/admin", tags=["admin"])


@router.get("/users", response_model=List[UserOut])
def list_users(
    db: DBSession = Depends(get_db),
    _: User = Depends(require_admin),
):
    return db.query(User).order_by(User.created_at.desc()).all()


@router.get("/sessions", response_model=List[SessionOut])
def all_sessions(
    limit: int = 100,
    db: DBSession = Depends(get_db),
    _: User = Depends(require_admin),
):
    return (
        db.query(YogaSession)
        .order_by(YogaSession.created_at.desc())
        .limit(limit)
        .all()
    )


@router.get("/stats")
def system_stats(
    db: DBSession = Depends(get_db),
    _: User = Depends(require_admin),
):
    total_users = db.query(func.count(User.id)).scalar()
    total_sessions = db.query(func.count(YogaSession.id)).scalar()
    avg_score = db.query(func.avg(YogaSession.score)).scalar() or 0
    active_model = (
        db.query(ModelVersion).filter(ModelVersion.is_active == 1).first()
    )
    return {
        "total_users": total_users,
        "total_sessions": total_sessions,
        "avg_score": round(float(avg_score), 2),
        "active_model": {
            "version": active_model.version if active_model else "rule-based",
            "accuracy": active_model.accuracy if active_model else 0.0,
        },
    }
