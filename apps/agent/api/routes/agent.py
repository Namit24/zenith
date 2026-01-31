"""
Agent control routes - start/stop/pause the agent.

TODO: PROJECT SPB AUTH - Add authentication middleware using Supabase JWT verification.
All routes in this file should verify the user owns the campaign before allowing access.
Example:
    from fastapi import Depends
    from api.auth import get_current_user, verify_campaign_access
    
    @router.post("/{campaign_id}/start")
    async def start_agent(
        campaign_id: UUID,
        user: User = Depends(get_current_user),
        _: None = Depends(verify_campaign_access),
    ):
        ...
"""

import asyncio
from fastapi import APIRouter, HTTPException, BackgroundTasks
from pydantic import BaseModel
from uuid import UUID
from typing import Optional, Literal

from core.orchestrator import Orchestrator
from core.registry import (
    register_orchestrator,
    get_orchestrator,
    unregister_orchestrator,
)
from browser.controller import BrowserController
from utils.llm import LLMClient
from api.deps import get_settings

router = APIRouter()


class AgentStatus(BaseModel):
    """Current agent status."""

    campaign_id: UUID
    status: Literal["idle", "running", "paused", "stopped", "completed", "failed"]
    current_task: Optional[str] = None
    progress: int = 0


# In-memory campaign store (for demo - TODO: PROJECT SPB - Replace with Supabase)
_campaigns: dict[UUID, dict] = {}


async def run_agent_loop(campaign_id: UUID, goal: str, use_browser: bool = True):
    """
    Background task that runs the agent loop.
    
    This is spawned when user calls POST /agent/{id}/start
    """
    settings = get_settings()
    
    # Initialize LLM client (will use Gemini if key is set)
    llm_client = None
    if settings.gemini_api_key:
        llm_client = LLMClient()
    
    # Initialize browser controller (headed for debugging)
    browser = None
    if use_browser:
        browser = BrowserController(headless=settings.headless)
    
    # Create and register the orchestrator
    orchestrator = Orchestrator(
        campaign_id=campaign_id,
        goal=goal,
        llm_client=llm_client,
        browser_controller=browser,
    )
    register_orchestrator(campaign_id, orchestrator)
    
    try:
        # Run the main agent loop
        await orchestrator.run()
    finally:
        # Cleanup
        unregister_orchestrator(campaign_id)


@router.post("/{campaign_id}/start")
async def start_agent(
    campaign_id: UUID,
    background_tasks: BackgroundTasks,
    use_browser: bool = True,
):
    """
    Start the agent for a campaign.
    
    TODO: PROJECT SPB AUTH - Verify user owns this campaign
    """
    # Check if already running
    existing = get_orchestrator(campaign_id)
    if existing and existing.is_running:
        raise HTTPException(status_code=400, detail="Agent already running")

    # Get campaign goal (from in-memory store or use default)
    # TODO: PROJECT SPB - Fetch from Supabase
    campaign = _campaigns.get(campaign_id)
    if campaign:
        goal = campaign.get("goal", "Demo campaign")
    else:
        goal = "Demo: Find and message 5 startup founders on Twitter"
        _campaigns[campaign_id] = {"goal": goal, "status": "running"}

    # Spawn the agent loop in background
    background_tasks.add_task(run_agent_loop, campaign_id, goal, use_browser)

    return {"message": "Agent started", "campaign_id": str(campaign_id)}


@router.post("/{campaign_id}/pause")
async def pause_agent(campaign_id: UUID):
    """
    Pause the agent.
    
    TODO: PROJECT SPB AUTH - Verify user owns this campaign
    """
    orchestrator = get_orchestrator(campaign_id)
    if not orchestrator:
        raise HTTPException(status_code=404, detail="Agent not running")

    orchestrator.pause()
    return {"message": "Agent paused"}


@router.post("/{campaign_id}/resume")
async def resume_agent(campaign_id: UUID):
    """
    Resume the agent.
    
    TODO: PROJECT SPB AUTH - Verify user owns this campaign
    """
    orchestrator = get_orchestrator(campaign_id)
    if not orchestrator:
        raise HTTPException(status_code=404, detail="Agent not running")

    orchestrator.resume()
    return {"message": "Agent resumed"}


@router.post("/{campaign_id}/stop")
async def stop_agent(campaign_id: UUID):
    """
    Stop the agent.
    
    TODO: PROJECT SPB AUTH - Verify user owns this campaign
    """
    orchestrator = get_orchestrator(campaign_id)
    if not orchestrator:
        raise HTTPException(status_code=404, detail="Agent not running")

    orchestrator.stop()
    return {"message": "Agent stopped"}


@router.get("/{campaign_id}/status", response_model=AgentStatus)
async def get_agent_status(campaign_id: UUID) -> AgentStatus:
    """
    Get current agent status.
    
    TODO: PROJECT SPB AUTH - Verify user owns this campaign
    """
    orchestrator = get_orchestrator(campaign_id)
    
    if not orchestrator:
        return AgentStatus(campaign_id=campaign_id, status="idle")
    
    return AgentStatus(
        campaign_id=campaign_id,
        status=orchestrator.status,
        current_task=orchestrator.context.current_task,
        progress=orchestrator.context.progress,
    )


# Helper to store campaign when created
def store_campaign(campaign_id: UUID, goal: str):
    """Store campaign for agent to retrieve."""
    _campaigns[campaign_id] = {"goal": goal, "status": "pending"}
