"""
Agent Registry - Global store for running orchestrators.

This allows API routes to access running agents for streaming, pause, stop.
"""

from uuid import UUID
from typing import Optional
from core.orchestrator import Orchestrator


# Global registry of running orchestrators
# In production, this would be replaced with Supabase or Redis
# TODO: PROJECT SPB - Replace with Supabase realtime or Redis pub/sub
_orchestrators: dict[UUID, Orchestrator] = {}


def register_orchestrator(campaign_id: UUID, orchestrator: Orchestrator):
    """Register a running orchestrator."""
    _orchestrators[campaign_id] = orchestrator


def get_orchestrator(campaign_id: UUID) -> Optional[Orchestrator]:
    """Get a running orchestrator by campaign ID."""
    return _orchestrators.get(campaign_id)


def unregister_orchestrator(campaign_id: UUID):
    """Remove an orchestrator from the registry."""
    if campaign_id in _orchestrators:
        del _orchestrators[campaign_id]


def list_running_campaigns() -> list[UUID]:
    """List all campaigns with running orchestrators."""
    return list(_orchestrators.keys())
