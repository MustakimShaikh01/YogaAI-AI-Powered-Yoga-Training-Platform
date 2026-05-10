from app.routes.auth import router as auth_router
from app.routes.sessions import router as sessions_router
from app.routes.analytics import router as analytics_router
from app.routes.admin import router as admin_router

__all__ = ["auth_router", "sessions_router", "analytics_router", "admin_router"]
