"""
FastAPI application entry point.
"""
from fastapi import FastAPI, WebSocket
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager

from app.config import get_settings
from app.database import engine, Base
from app.routes import auth_router, sessions_router, analytics_router, admin_router
from app.websocket.pose_ws import pose_websocket_handler

settings = get_settings()


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Create all DB tables on startup (dev mode)
    Base.metadata.create_all(bind=engine)
    print("[Startup] Database tables created ✓")
    yield
    print("[Shutdown] Cleaning up...")


app = FastAPI(
    title="AI Yoga Trainer API",
    description="Realtime pose detection, correction, and analytics — CPU-optimized.",
    version="1.0.0",
    lifespan=lifespan,
)

# CORS — allow frontend dev server
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list + ["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# REST routes
app.include_router(auth_router)
app.include_router(sessions_router)
app.include_router(analytics_router)
app.include_router(admin_router)


# WebSocket endpoint
@app.websocket("/ws/pose")
async def websocket_pose(websocket: WebSocket):
    await pose_websocket_handler(websocket)


@app.get("/health")
def health():
    return {"status": "ok", "service": "ai-yoga-trainer"}
