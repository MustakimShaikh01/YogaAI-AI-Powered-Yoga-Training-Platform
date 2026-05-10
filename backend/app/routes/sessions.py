"""
Session routes — CRUD for yoga sessions.
"""
from typing import List
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session as DBSession
from app.database import get_db
from app.models.orm import User, Session as YogaSession, Feedback
from app.schemas import SessionCreate, SessionOut, FeedbackOut
from app.utils.auth import get_current_user

router = APIRouter(prefix="/api/sessions", tags=["sessions"])


@router.post("/", response_model=SessionOut, status_code=201)
def create_session(
    payload: SessionCreate,
    db: DBSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    session = YogaSession(user_id=current_user.id, **payload.model_dump())
    db.add(session)
    db.commit()
    db.refresh(session)
    return session


@router.get("/", response_model=List[SessionOut])
def list_sessions(
    limit: int = 50,
    db: DBSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return (
        db.query(YogaSession)
        .filter(YogaSession.user_id == current_user.id)
        .order_by(YogaSession.created_at.desc())
        .limit(limit)
        .all()
    )


@router.get("/{session_id}", response_model=SessionOut)
def get_session(
    session_id: str,
    db: DBSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    session = (
        db.query(YogaSession)
        .filter(YogaSession.id == session_id, YogaSession.user_id == current_user.id)
        .first()
    )
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
    return session


@router.get("/{session_id}/feedback", response_model=List[FeedbackOut])
def get_feedback(
    session_id: str,
    db: DBSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    session = (
        db.query(YogaSession)
        .filter(YogaSession.id == session_id, YogaSession.user_id == current_user.id)
        .first()
    )
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
    return session.feedbacks
