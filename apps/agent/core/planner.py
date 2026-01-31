"""
Planner - Uses LLM to break down high-level goals into actionable tasks.
"""

from dataclasses import dataclass
from typing import Literal


@dataclass
class Task:
    """A single actionable task."""

    id: str
    description: str
    platform: Literal["twitter", "linkedin", "email"]
    action_type: Literal["search", "filter", "message", "connect"]
    status: str = "pending"


PLANNER_PROMPT = """You are an SDR (Sales Development Representative) agent.
Given a high-level goal, break it down into specific, actionable tasks.

Goal: {goal}

Output a JSON list of tasks, each with:
- description: What needs to be done
- platform: twitter, linkedin, or email
- action_type: search, filter, message, or connect

Focus on:
1. Finding the right prospects (search)
2. Filtering out unreachable people (filter)
3. Crafting personalized messages (message)
4. Actually sending/connecting (connect)

Be specific and actionable. Output JSON only."""


async def plan_campaign(goal: str, llm_client) -> list[Task]:
    """
    Use LLM to break down a goal into tasks.
    
    Args:
        goal: High-level campaign goal
        llm_client: LLM client for generating plan
    
    Returns:
        List of tasks to execute
    """
    # TODO: Implement actual LLM call
    # prompt = PLANNER_PROMPT.format(goal=goal)
    # response = await llm_client.generate(prompt, response_format="json")

    # Placeholder tasks for MVP
    return [
        Task(
            id="1",
            description="Search for SaaS founders in San Francisco on Twitter",
            platform="twitter",
            action_type="search",
        ),
        Task(
            id="2",
            description="Filter out celebrities and unreachable accounts",
            platform="twitter",
            action_type="filter",
        ),
        Task(
            id="3",
            description="Draft personalized DMs based on recent tweets",
            platform="twitter",
            action_type="message",
        ),
        Task(
            id="4",
            description="Send DMs to qualified prospects",
            platform="twitter",
            action_type="connect",
        ),
    ]
