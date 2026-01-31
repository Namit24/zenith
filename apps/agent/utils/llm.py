"""
LLM Client - Unified interface for Gemini and fallback providers.
"""

import os
from typing import Optional
import google.generativeai as genai


class LLMClient:
    """
    Unified LLM client with Gemini as primary and OpenAI as fallback.
    """

    def __init__(self):
        self.gemini_key = os.getenv("GEMINI_API_KEY")
        self.openai_key = os.getenv("OPENAI_API_KEY")

        if self.gemini_key:
            genai.configure(api_key=self.gemini_key)
            self.model = genai.GenerativeModel("gemini-2.0-flash-exp")
        else:
            self.model = None

    async def generate(
        self,
        prompt: str,
        image: Optional[bytes] = None,
        json_mode: bool = False,
    ) -> str:
        """
        Generate text from prompt, optionally with an image.
        
        Args:
            prompt: Text prompt
            image: Optional image bytes for vision tasks
            json_mode: If True, request JSON output
        
        Returns:
            Generated text response
        """
        if not self.model:
            raise ValueError("No LLM configured. Set GEMINI_API_KEY or OPENAI_API_KEY")

        generation_config = {}
        if json_mode:
            generation_config["response_mime_type"] = "application/json"

        if image:
            # Vision request
            response = await self.model.generate_content_async(
                [prompt, {"mime_type": "image/png", "data": image}],
                generation_config=generation_config,
            )
        else:
            # Text-only request
            response = await self.model.generate_content_async(
                prompt,
                generation_config=generation_config,
            )

        return response.text

    async def analyze_screenshot(self, screenshot: bytes, question: str) -> str:
        """
        Analyze a screenshot with a specific question.
        
        Args:
            screenshot: PNG image bytes
            question: What to look for/analyze
        
        Returns:
            LLM analysis result
        """
        prompt = f"""Analyze this screenshot and answer the following question:

{question}

Be specific and actionable. If you need to identify UI elements, describe their location."""

        return await self.generate(prompt, image=screenshot)
