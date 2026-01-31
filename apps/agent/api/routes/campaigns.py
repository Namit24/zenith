"""
Campaign routes - CRUD for campaigns.

TODO: PROJECT SPB AUTH - Add authentication middleware using Supabase JWT verification.
All routes should verify the user is authenticated and owns the campaign.
"""

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional, Literal
from datetime import datetime, timezone
from uuid import UUID, uuid4

router = APIRouter()


class CampaignCreate(BaseModel):
    """Request body for creating a campaign."""

    goal: str
    target_count: int = 10
    platform: str = "twitter"


class Campaign(BaseModel):
    """Campaign response model."""

    id: UUID
    goal: str
    status: str
    target_count: int
    success_count: int
    platform: str
    created_at: datetime


# In-memory store for MVP
# TODO: PROJECT SPB - Replace with Supabase client
# Example:
#   from supabase import create_client
#   supabase = create_client(SUPABASE_URL, SUPABASE_SERVICE_KEY)
#   campaigns = supabase.table("campaigns").select("*").execute()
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
        platform=data.platform,
        created_at=datetime.now(timezone.utc),
    )
    _campaigns[campaign.id] = campaign
    
    # Also store in agent routes for retrieval
    # TODO: PROJECT SPB - Remove this when using Supabase
    from api.routes.agent import store_campaign
    store_campaign(campaign.id, campaign.goal)
    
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


@router.patch("/{campaign_id}", response_model=Campaign)
async def update_campaign(campaign_id: UUID, status: Optional[str] = None) -> Campaign:
    """Update a campaign's status."""
    if campaign_id not in _campaigns:
        raise HTTPException(status_code=404, detail="Campaign not found")
    
    campaign = _campaigns[campaign_id]
    if status:
        # Create new campaign with updated status (Pydantic models are immutable)
        _campaigns[campaign_id] = Campaign(
            id=campaign.id,
            goal=campaign.goal,
            status=status,
            target_count=campaign.target_count,
            success_count=campaign.success_count,
            platform=campaign.platform,
            created_at=campaign.created_at,
        )
    
    return _campaigns[campaign_id]


@router.delete("/{campaign_id}")
async def delete_campaign(campaign_id: UUID):
    """Delete a campaign."""
    if campaign_id not in _campaigns:
        raise HTTPException(status_code=404, detail="Campaign not found")
    
    del _campaigns[campaign_id]
    return {"message": "Campaign deleted"}
