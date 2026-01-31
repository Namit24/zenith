"""Campaign routes - CRUD for campaigns."""

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional
from datetime import datetime
from uuid import UUID, uuid4

router = APIRouter()


class CampaignCreate(BaseModel):
    """Request body for creating a campaign."""

    goal: str
    target_count: int = 10


class Campaign(BaseModel):
    """Campaign response model."""

    id: UUID
    goal: str
    status: str
    target_count: int
    success_count: int
    created_at: datetime


# In-memory store for MVP (replace with Supabase later)
_campaigns: dict[UUID, Campaign] = {}


@router.post("/", response_model=Campaign)
async def create_campaign(data: CampaignCreate) -> Campaign:
    """Create a new campaign."""
    campaign = Campaign(
        id=uuid4(),
        goal=data.goal,
        status="pending",
        target_count=data.target_count,
        success_count=0,
        created_at=datetime.utcnow(),
    )
    _campaigns[campaign.id] = campaign
    return campaign


@router.get("/", response_model=list[Campaign])
async def list_campaigns() -> list[Campaign]:
    """List all campaigns."""
    return list(_campaigns.values())


@router.get("/{campaign_id}", response_model=Campaign)
async def get_campaign(campaign_id: UUID) -> Campaign:
    """Get a specific campaign."""
    if campaign_id not in _campaigns:
        raise HTTPException(status_code=404, detail="Campaign not found")
    return _campaigns[campaign_id]
