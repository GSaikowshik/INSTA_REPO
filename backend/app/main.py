import os
from contextlib import asynccontextmanager
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from slowapi import _rate_limit_exceeded_handler
from slowapi.errors import RateLimitExceeded

from app.api.v1.router import api_router
from app.core.config import settings
from app.core.database import engine, Base
from app.core.limiter import limiter
import app.models


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup: Safely create tables if they don't exist
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    yield
    # Shutdown: Cleanly close DB connection pool
    await engine.dispose()


app = FastAPI(
    title=settings.PROJECT_NAME,
    openapi_url=f"{settings.API_V1_STR}/openapi.json",
    description="Insta Repo API - Centralized professional identity repository parsing resumes and generating portfolios, cover letters, and GitHub profiles.",
    lifespan=lifespan,
)

app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)


@app.get("/")
async def root():
    return {
        "status": "online",
        "service": "InstaRepo API",
        "message": "Welcome to the InstaRepo Backend."
    }

# CORS Middleware setup
frontend_url = os.getenv("FRONTEND_URL", "http://localhost:5173")

raw_origins = [
    frontend_url,
    "https://instarepo.me",
    "https://www.instarepo.me",
    "http://localhost:3000",
    "http://localhost:5173",
    "http://127.0.0.1:3000",
    "http://127.0.0.1:5173",
    "http://localhost:8000",
    "http://127.0.0.1:8000",
]
origins = list(set([o.rstrip("/") for o in raw_origins if o and o.strip()]))

import time
import uuid
import logging

logger = logging.getLogger("instarepo.api")

@app.middleware("http")
async def correlation_id_middleware(request: Request, call_next):
    request_id = request.headers.get("X-Request-ID") or str(uuid.uuid4())
    request.state.request_id = request_id
    start_time = time.time()

    response = await call_next(request)

    duration = time.time() - start_time
    response.headers["X-Request-ID"] = request_id
    response.headers["X-Process-Time"] = f"{duration:.4f}s"

    logger.info(
        f"[{request_id}] {request.method} {request.url.path} -> {response.status_code} ({duration * 1000:.1f}ms)"
    )
    return response

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_origin_regex=r"https?://(localhost|127\.0\.0\.1)(:\d+)?|https://.*\.vercel\.app",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
    expose_headers=["X-Request-ID", "X-Process-Time"],
)

# 1. Standardize the Path in main.py:
UPLOAD_DIR = os.path.abspath(os.path.join(os.getcwd(), "uploads"))
os.makedirs(UPLOAD_DIR, exist_ok=True)

# Mount the directory before API router inclusion
app.mount("/uploads", StaticFiles(directory=UPLOAD_DIR), name="uploads")

app.include_router(api_router, prefix=settings.API_V1_STR)

@app.get("/api/health", tags=["Health"])
@app.get("/health", tags=["Health"])
def health_check():
    """Lightweight public health check endpoint for uptime ping services."""
    return {"status": "alive", "message": "InstaRepo backend is running.", "project": settings.PROJECT_NAME}
