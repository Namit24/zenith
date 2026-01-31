"""
Planner - Uses LLM to break down high-level goals into actionable tasks.
"""

import json
from dataclasses import dataclass, field
from typing import Literal, Optional

TaskStatus = Literal["pending", "in_progress", "completed", "failed"]


@dataclass
class Task:
    """A single actionable task."""

    id: str
    description: str
    platform: Literal["twitter", "linkedin", "email"]
    action_type: Literal["search", "filter", "message", "connect"]
    parameters: dict = field(default_factory=dict)
    status: TaskStatus = "pending"


PLANNER_PROMPT = """You are an SDR (Sales Development Representative) agent.
Given a high-level goal, break it down into specific, actionable tasks.

Goal: {goal}

Output a JSON array of tasks. Each task must have:
- id: unique string (1, 2, 3, etc.)
- description: What needs to be done
- platform: "twitter", "linkedin", or "email"
- action_type: "search", "filter", "message", or "connect"
- parameters: object with task-specific params (query, count, etc.)

Focus on:
1. Finding the right prospects (search)
2. Filtering out unreachable people (filter)
3. Crafting personalized messages (message)
4. Actually sending/connecting (connect)

Be specific and actionable. Output valid JSON array only, no markdown."""


async def plan_campaign(goal: str, llm_client: Optional[object] = None) -> list[Task]:
    """
    Use LLM to break down a goal into tasks.
    
    Args:
        goal: High-level campaign goal
        llm_client: LLM client for generating plan (optional)
    
    Returns:
        List of tasks to execute
    """
    
    # Try real LLM call if client provided
    if llm_client:
        try:
            prompt = PLANNER_PROMPT.format(goal=goal)
            response = await llm_client.generate(prompt, json_mode=True)
            
            # Parse the JSON response
            tasks_data = json.loads(response)
            
            return [
                Task(
                    id=str(t.get("id", i)),
                    description=t.get("description", "Unknown task"),
                    platform=t.get("platform", "twitter"),
                    action_type=t.get("action_type", "search"),
                    parameters=t.get("parameters", {}),
                )
                for i, t in enumerate(tasks_data)
            ]
        except Exception as e:
            # Fall back to demo tasks on error
            print(f"LLM planning failed, using demo tasks: {e}")

    # Fallback: Demo tasks for when no LLM is configured
    return _get_demo_tasks(goal)


def _get_demo_tasks(goal: str) -> list[Task]:
    """Generate demo tasks based on the goal."""
    
    # Detect platform from goal
    goal_lower = goal.lower()
    if "linkedin" in goal_lower:
        platform = "linkedin"
    elif "email" in goal_lower:
        platform = "email"
    else:
        platform = "twitter"
    
    # Extract target count if mentioned
    import re
    count_match = re.search(r"(\d+)", goal)
    target_count = int(count_match.group(1)) if count_match else 10
    
    return [
        Task(
            id="1",
            description=f"Search for prospects matching: {goal}",
            platform=platform,
            action_type="search",
            parameters={"query": goal, "limit": target_count * 2},
        ),
        Task(
            id="2",
            description="Filter out unreachable accounts (celebrities, inactive, no DMs)",
            platform=platform,
            action_type="filter",
            parameters={"criteria": ["has_open_dms", "active_recently", "not_celebrity"]},
        ),
        Task(
            id="3",
            description=f"Draft personalized messages for top {target_count} prospects",
            platform=platform,
            action_type="message",
            parameters={"count": target_count, "personalize": True},
        ),
        Task(
            id="4",
            description=f"Send messages to {target_count} qualified prospects",
            platform=platform,
            action_type="connect",
            parameters={"count": target_count},
        ),
    ]
