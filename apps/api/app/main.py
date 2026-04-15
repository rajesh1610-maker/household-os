from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from contextlib import asynccontextmanager
import os
import logging

from .config import settings
from .database import create_tables
from .routers import (
    auth, households, inventory, locations, documents,
    warranties, maintenance, tasks, subscriptions,
    notifications, search, dashboard
)

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI):
    logger.info("Starting Household OS API...")
    create_tables()
    os.makedirs(settings.UPLOAD_DIR, exist_ok=True)
    yield
    logger.info("Shutting down...")


app = FastAPI(
    title="Household OS API",
    description="The operating system for your home",
    version="1.0.0",
    lifespan=lifespan
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount static files for uploads
os.makedirs(settings.UPLOAD_DIR, exist_ok=True)
app.mount("/uploads", StaticFiles(directory=settings.UPLOAD_DIR), name="uploads")

# Include all routers
app.include_router(auth.router, prefix="/api/auth", tags=["auth"])
app.include_router(households.router, prefix="/api/households", tags=["households"])
app.include_router(inventory.router, prefix="/api/inventory", tags=["inventory"])
app.include_router(locations.router, prefix="/api/locations", tags=["locations"])
app.include_router(documents.router, prefix="/api/documents", tags=["documents"])
app.include_router(warranties.router, prefix="/api/warranties", tags=["warranties"])
app.include_router(maintenance.router, prefix="/api/maintenance", tags=["maintenance"])
app.include_router(tasks.router, prefix="/api/tasks", tags=["tasks"])
app.include_router(subscriptions.router, prefix="/api/subscriptions", tags=["subscriptions"])
app.include_router(notifications.router, prefix="/api/notifications", tags=["notifications"])
app.include_router(search.router, prefix="/api/search", tags=["search"])
app.include_router(dashboard.router, prefix="/api/dashboard", tags=["dashboard"])


@app.get("/health")
def health_check():
    return {"status": "healthy", "service": "household-os-api"}


@app.get("/")
def root():
    return {"message": "Household OS API", "docs": "/docs"}
