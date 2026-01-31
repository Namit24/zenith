"""Agent control routes - start/stop/pause the agent."""

from fastapi import APIRouter, HTTPException, BackgroundTasks
from pydantic import BaseModel
from uuid import UUID
from typing import Optional

router = APIRouter()


class AgentStatus(BaseModel):
    """Current agent status."""

    campaign_id: UUID
    status: str  # idle, running, paused, completed, failed
    current_task: Optional[str] = None
    progress: int = 0


# Track running agents
_agent_status: dict[UUID, AgentStatus] = {}


@router.post("/{campaign_id}/start")
async def start_agent(campaign_id: UUID, background_tasks: BackgroundTasks):
    """Start the agent for a campaign."""
    if campaign_id in _agent_status and _agent_status[campaign_id].status == "running":
        raise HTTPException(status_code=400, detail="Agent already running")

    _agent_status[campaign_id] = AgentStatus(
        campaign_id=campaign_id,
        status="running",
        current_task="Initializing...",
        progress=0,
    )

    # TODO: Start the actual agent loop in background
    # background_tasks.add_task(run_agent_loop, campaign_id)

    return {"message": "Agent started", "campaign_id": str(campaign_id)}


@router.post("/{campaign_id}/pause")
async def pause_agent(campaign_id: UUID):
    """Pause the agent."""
    if campaign_id not in _agent_status:
        raise HTTPException(status_code=404, detail="Agent not found")

    _agent_status[campaign_id].status = "paused"
    return {"message": "Agent paused"}


@router.post("/{campaign_id}/stop")
async def stop_agent(campaign_id: UUID):
    """Stop the agent."""
    if campaign_id not in _agent_status:
        raise HTTPException(status_code=404, detail="Agent not found")

    _agent_status[campaign_id].status = "stopped"
    return {"message": "Agent stopped"}


@router.get("/{campaign_id}/status", response_model=AgentStatus)
async def get_agent_status(campaign_id: UUID) -> AgentStatus:
    """Get current agent status."""
    if campaign_id not in _agent_status:
        return AgentStatus(campaign_id=campaign_id, status="idle")
    return _agent_status[campaign_id]
