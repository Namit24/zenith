import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager

from api.routes import campaigns, agent, stream


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Startup and shutdown events."""
    # Startup: Initialize Playwright browser if needed
    yield
    # Shutdown: Cleanup


app = FastAPI(
    title="Zenith Catalyst Agent API",
    description="Backend API for the autonomous SDR agent",
    version="0.1.0",
    lifespan=lifespan,
)

# CORS for frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=os.getenv("CORS_ORIGINS", "http://localhost:3000").split(","),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(campaigns.router, prefix="/campaigns", tags=["campaigns"])
app.include_router(agent.router, prefix="/agent", tags=["agent"])
app.include_router(stream.router, prefix="/stream", tags=["stream"])


@app.get("/health")
async def health_check():
    """Health check endpoint."""
    return {"status": "healthy", "service": "zenith-agent"}
