"""
Orchestrator - Main agent loop that coordinates planning and execution.
"""

import asyncio
from uuid import UUID
from typing import AsyncGenerator, Optional, Literal
from dataclasses import dataclass, field
from datetime import datetime, timezone

ThoughtType = Literal["thinking", "action", "result", "error"]


@dataclass
class Thought:
    """A single thought/log from the agent."""

    type: ThoughtType
    content: str
    timestamp: datetime = field(default_factory=lambda: datetime.now(timezone.utc))

    def to_dict(self) -> dict:
        """Convert to JSON-serializable dict."""
        return {
            "type": self.type,
            "content": self.content,
            "timestamp": self.timestamp.isoformat(),
        }


@dataclass
class AgentContext:
    """Context maintained across the agent loop."""

    campaign_id: UUID
    goal: str
    tasks: list = field(default_factory=list)
    completed_tasks: list = field(default_factory=list)
    current_task: Optional[str] = None
    thoughts: list[Thought] = field(default_factory=list)
    progress: int = 0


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

    def __init__(
        self,
        campaign_id: UUID,
        goal: str,
        llm_client=None,
        browser_controller=None,
    ):
        self.context = AgentContext(campaign_id=campaign_id, goal=goal)
        self.llm_client = llm_client
        self.browser = browser_controller
        self._thought_queue: asyncio.Queue[Thought] = asyncio.Queue()
        self._running = False
        self._paused = False

    @property
    def is_running(self) -> bool:
        return self._running

    @property
    def status(self) -> str:
        if not self._running:
            return "stopped"
        if self._paused:
            return "paused"
        return "running"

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
        from core.planner import plan_campaign, Task
        from core.executor import Executor

        self._running = True

        try:
            await self.emit_thought("thinking", f"Starting campaign: {self.context.goal}")

            # Initialize browser if provided
            if self.browser:
                await self.emit_thought("action", "Launching browser...")
                await self.browser.start()
                await self.emit_thought("result", "Browser ready")

            # Step 1: Plan
            await self.emit_thought("thinking", "Breaking down goal into tasks...")
            
            if self.llm_client:
                # Real LLM call
                self.context.tasks = await plan_campaign(self.context.goal, self.llm_client)
                await self.emit_thought("result", f"Created {len(self.context.tasks)} tasks")
            else:
                # Fallback to demo tasks
                await self.emit_thought("thinking", "No LLM configured, using demo tasks...")
                self.context.tasks = await plan_campaign(self.context.goal, None)

            # Step 2: Execute each task
            executor = Executor(self.browser) if self.browser else None
            total_tasks = len(self.context.tasks)

            for i, task in enumerate(self.context.tasks):
                # Check for pause/stop
                while self._paused and self._running:
                    await asyncio.sleep(0.5)
                
                if not self._running:
                    await self.emit_thought("result", "Campaign stopped by user")
                    break

                self.context.current_task = task.description if hasattr(task, 'description') else str(task)
                self.context.progress = int((i / total_tasks) * 100)
                
                await self.emit_thought("action", f"[{i+1}/{total_tasks}] {self.context.current_task}")

                # Execute the task
                if executor and hasattr(task, 'action_type'):
                    result = await executor.execute(task)
                    if result.success:
                        await self.emit_thought("result", f"✓ Completed: {result.data}")
                    else:
                        await self.emit_thought("error", f"✗ Failed: {result.error}")
                else:
                    # Demo mode - simulate work
                    await asyncio.sleep(2)
                    await self.emit_thought("result", f"✓ Demo completed: {self.context.current_task}")

                self.context.completed_tasks.append(task)

            self.context.progress = 100
            await self.emit_thought("result", "🎉 Campaign completed successfully!")

        except Exception as e:
            await self.emit_thought("error", f"Error: {str(e)}")

        finally:
            self._running = False
            # Cleanup browser
            if self.browser:
                await self.emit_thought("action", "Closing browser...")
                await self.browser.close()

    def pause(self):
        """Pause the agent."""
        self._paused = True

    def resume(self):
        """Resume the agent."""
        self._paused = False

    def stop(self):
        """Stop the agent."""
        self._running = False
        self._paused = False
