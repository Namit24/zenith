"""
Orchestrator - Main agent loop that coordinates planning and execution.
"""

import asyncio
from uuid import UUID
from typing import AsyncGenerator
from dataclasses import dataclass, field
from datetime import datetime


@dataclass
class Thought:
    """A single thought/log from the agent."""

    type: str  # "thinking", "action", "result", "error"
    content: str
    timestamp: datetime = field(default_factory=datetime.utcnow)


@dataclass
class AgentContext:
    """Context maintained across the agent loop."""

    campaign_id: UUID
    goal: str
    tasks: list[str] = field(default_factory=list)
    completed_tasks: list[str] = field(default_factory=list)
    current_task: str | None = None
    thoughts: list[Thought] = field(default_factory=list)


class Orchestrator:
    """
    Main agent orchestrator that runs the planning-execution loop.
    
    Flow:
    1. Receive goal from user
    2. Use Planner to break down into tasks
    3. Execute tasks one by one using Executor
    4. Stream thoughts to frontend via SSE
    5. Loop until goal is met or failed
    """

    def __init__(self, campaign_id: UUID, goal: str):
        self.context = AgentContext(campaign_id=campaign_id, goal=goal)
        self._thought_queue: asyncio.Queue[Thought] = asyncio.Queue()
        self._running = False

    async def emit_thought(self, type: str, content: str):
        """Emit a thought to the stream."""
        thought = Thought(type=type, content=content)
        self.context.thoughts.append(thought)
        await self._thought_queue.put(thought)

    async def get_thought_stream(self) -> AsyncGenerator[Thought, None]:
        """Async generator for SSE streaming."""
        while self._running or not self._thought_queue.empty():
            try:
                thought = await asyncio.wait_for(self._thought_queue.get(), timeout=1.0)
                yield thought
            except asyncio.TimeoutError:
                continue

    async def run(self):
        """Main agent loop."""
        self._running = True

        try:
            await self.emit_thought("thinking", f"Starting campaign: {self.context.goal}")

            # Step 1: Plan
            await self.emit_thought("thinking", "Breaking down goal into tasks...")
            # TODO: Call Planner to get task list
            self.context.tasks = [
                "Search for prospects on Twitter",
                "Filter high-value targets",
                "Draft personalized messages",
                "Send messages",
            ]

            # Step 2: Execute each task
            for task in self.context.tasks:
                self.context.current_task = task
                await self.emit_thought("action", f"Starting task: {task}")

                # TODO: Call Executor for each task
                await asyncio.sleep(1)  # Placeholder

                self.context.completed_tasks.append(task)
                await self.emit_thought("result", f"Completed: {task}")

            await self.emit_thought("result", "Campaign completed successfully!")

        except Exception as e:
            await self.emit_thought("error", f"Error: {str(e)}")

        finally:
            self._running = False

    def pause(self):
        """Pause the agent."""
        self._running = False

    def stop(self):
        """Stop the agent."""
        self._running = False
