"""SSE streaming endpoint for live agent thoughts."""

from fastapi import APIRouter
from fastapi.responses import StreamingResponse
from uuid import UUID
import asyncio
import json
from datetime import datetime

router = APIRouter()


async def thought_generator(campaign_id: UUID):
    """
    Generate SSE events for agent thoughts.
    This is a placeholder - will be connected to the actual orchestrator.
    """
    # Placeholder: In production, this reads from orchestrator's thought queue
    yield f"data: {json.dumps({'type': 'connected', 'campaign_id': str(campaign_id)})}\n\n"

    # Keep connection alive with heartbeats
    while True:
        await asyncio.sleep(15)
        yield f"data: {json.dumps({'type': 'heartbeat', 'timestamp': datetime.utcnow().isoformat()})}\n\n"


@router.get("/{campaign_id}")
async def stream_thoughts(campaign_id: UUID):
    """
    SSE endpoint for streaming agent thoughts.
    
    Usage (frontend):
        const eventSource = new EventSource('/stream/{campaign_id}');
        eventSource.onmessage = (e) => console.log(JSON.parse(e.data));
    """
    return StreamingResponse(
        thought_generator(campaign_id),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
        },
    )
