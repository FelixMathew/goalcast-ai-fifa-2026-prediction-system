"""
Main FastAPI application entry point.
"""
import logging
from contextlib import asynccontextmanager
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.config import get_settings
from app.database import create_tables

# Routers
from app.routes.auth_routes import router as auth_router
from app.routes.prediction_routes import router as prediction_router
from app.routes.match_routes import router as match_router
from app.routes.player_routes import router as player_router
from app.routes.teams_routes import router as teams_router
from app.routes.user_routes import router as user_router
from app.routes.admin_routes import router as admin_router

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

settings = get_settings()

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup: Ensure MongoDB Indexes exist
    create_tables()
    logger.info("MongoDB initialized. Application startup complete.")
    yield
    # Shutdown
    logger.info("Application shutdown.")

app = FastAPI(
    title="FIFA 2026 Prediction API (MongoDB)",
    description="Full-Stack Backend for Match Predictions powered by Machine Learning and NoSQL.",
    version="2.0.0",
    lifespan=lifespan
)

# CORS Setup
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.allowed_origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Exception handler for general PyMongo or other unpredictable errors
@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    logger.error(f"Global exception: {exc}")
    return JSONResponse(
        status_code=500,
        content={"detail": "An internal server error occurred. Please try again later."}
    )

# Registering Routers
app.include_router(auth_router, prefix="/api/auth", tags=["Authentication"])
app.include_router(prediction_router, prefix="/api", tags=["Predictions"])
app.include_router(user_router, prefix="/api/user", tags=["User"])
app.include_router(teams_router, prefix="/api/teams", tags=["Teams"])
app.include_router(match_router, prefix="/api/matches", tags=["History Reference"])
app.include_router(player_router, prefix="/api/players", tags=["Players Reference"])
app.include_router(admin_router, prefix="/api/admin", tags=["Admin & Background Jobs"])
