"""
SSE streaming endpoint for live agent thoughts.

TODO: PROJECT SPB AUTH - Add authentication to verify user owns the campaign.
Without auth, anyone with a campaign_id can subscribe to the thought stream,
which may leak sensitive information about agent activities and prospects.
"""

import json
import asyncio
from fastapi import APIRouter
from fastapi.responses import StreamingResponse
from uuid import UUID
from datetime import datetime, timezone

from core.registry import get_orchestrator

router = APIRouter()


async def thought_generator(campaign_id: UUID):
    """
    Generate SSE events for agent thoughts.
    
    Connects to the running orchestrator and streams its thoughts.
    """
    # Send connection confirmation
    yield f"data: {json.dumps({'type': 'connected', 'campaign_id': str(campaign_id)})}\n\n"
    
    # Wait for orchestrator to be registered (may take a moment after start)
    max_wait = 10  # seconds
    waited = 0
    orchestrator = None
    
    while waited < max_wait:
        orchestrator = get_orchestrator(campaign_id)
        if orchestrator:
            break
        await asyncio.sleep(0.5)
        waited += 0.5
        yield f"data: {json.dumps({'type': 'waiting', 'message': 'Waiting for agent to start...'})}\n\n"
    
    if not orchestrator:
        yield f"data: {json.dumps({'type': 'error', 'message': 'Agent not found or failed to start'})}\n\n"
        return
    
    yield f"data: {json.dumps({'type': 'started', 'message': 'Agent connected'})}\n\n"
    
    # Stream thoughts from the orchestrator
    try:
        async for thought in orchestrator.get_thought_stream():
            event_data = thought.to_dict()
            yield f"data: {json.dumps(event_data)}\n\n"
    except Exception as e:
        yield f"data: {json.dumps({'type': 'error', 'message': str(e)})}\n\n"
    
    # Agent finished
    yield f"data: {json.dumps({'type': 'completed', 'timestamp': datetime.now(timezone.utc).isoformat()})}\n\n"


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
            "X-Accel-Buffering": "no",  # Disable nginx buffering
        },
    )
