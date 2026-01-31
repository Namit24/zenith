"""
Executor - Executes individual tasks by coordinating browser actions.
"""

import asyncio
import random
from dataclasses import dataclass
from typing import Any, Optional
from core.planner import Task


@dataclass
class ExecutionResult:
    """Result of executing a task."""

    success: bool
    task_id: str
    data: Any = None
    error: Optional[str] = None


class Executor:
    """
    Executes tasks by coordinating with the browser controller.
    
    Responsibilities:
    - Interpret task requirements
    - Call appropriate platform handlers
    - Handle retries and errors
    - Return structured results
    """

    def __init__(self, browser_controller):
        self.browser = browser_controller

    async def execute(self, task: Task) -> ExecutionResult:
        """
        Execute a single task.
        
        Args:
            task: The task to execute
        
        Returns:
            ExecutionResult with success status and data
        """
        try:
            # Add human-like delay between actions
            await asyncio.sleep(random.uniform(1.0, 2.5))

            if task.action_type == "search":
                result = await self._execute_search(task)
            elif task.action_type == "filter":
                result = await self._execute_filter(task)
            elif task.action_type == "message":
                result = await self._execute_message(task)
            elif task.action_type == "connect":
                result = await self._execute_connect(task)
            else:
                raise ValueError(f"Unknown action type: {task.action_type}")

            return ExecutionResult(success=True, task_id=task.id, data=result)

        except Exception as e:
            return ExecutionResult(success=False, task_id=task.id, error=str(e))

    async def _execute_search(self, task: Task) -> dict:
        """Execute a search task."""
        platform = task.platform
        query = task.parameters.get("query", "")
        limit = task.parameters.get("limit", 10)

        if platform == "twitter":
            from platforms.twitter import search_twitter
            
            if self.browser:
                prospects = await search_twitter(self.browser, query)
                return {"prospects_found": len(prospects), "prospects": prospects}
            else:
                # Demo mode
                return {"prospects_found": limit, "prospects": [], "demo": True}
        
        elif platform == "linkedin":
            from platforms.linkedin import search_linkedin
            
            if self.browser:
                prospects = await search_linkedin(self.browser, query)
                return {"prospects_found": len(prospects), "prospects": prospects}
            else:
                return {"prospects_found": limit, "prospects": [], "demo": True}
        
        else:
            return {"prospects_found": 0, "error": f"Unknown platform: {platform}"}

    async def _execute_filter(self, task: Task) -> dict:
        """Execute a filter task."""
        # TODO: PROJECT SPB - Load prospects from Supabase and filter
        # For now, simulate filtering
        criteria = task.parameters.get("criteria", [])
        
        # Demo: Simulate filtering removes ~30% of prospects
        return {
            "filtered_count": 3,
            "remaining": 7,
            "criteria_applied": criteria,
            "demo": True,
        }

    async def _execute_message(self, task: Task) -> dict:
        """Execute a message drafting task."""
        count = task.parameters.get("count", 5)
        
        # TODO: PROJECT SPB - Load prospects from Supabase
        # TODO: Use LLM to generate personalized messages
        
        # Demo: Simulate message drafting
        return {
            "messages_drafted": count,
            "personalized": task.parameters.get("personalize", False),
            "demo": True,
        }

    async def _execute_connect(self, task: Task) -> dict:
        """Execute a connect/send task."""
        platform = task.platform
        count = task.parameters.get("count", 5)

        if platform == "twitter" and self.browser:
            from platforms.twitter import send_dm
            # TODO: PROJECT SPB - Load drafted messages from Supabase
            # For now, return demo result
            return {"messages_sent": 0, "demo": True, "note": "DM sending disabled in demo"}
        
        elif platform == "linkedin" and self.browser:
            from platforms.linkedin import send_message
            return {"messages_sent": 0, "demo": True, "note": "LinkedIn messaging disabled in demo"}
        
        else:
            return {"messages_sent": 0, "demo": True}
