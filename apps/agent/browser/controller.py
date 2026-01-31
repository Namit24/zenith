"""
Browser Controller - Playwright wrapper with anti-detection.
"""

import asyncio
import random
from typing import Optional
from playwright.async_api import async_playwright, Browser, Page, BrowserContext


class BrowserController:
    """
    Wrapper around Playwright with built-in anti-detection measures.
    
    Features:
    - Human-like delays
    - Session persistence (cookies, localStorage)
    - Stealth mode patches
    """

    def __init__(self, headless: bool = False):
        self.headless = headless
        self._browser: Optional[Browser] = None
        self._context: Optional[BrowserContext] = None
        self._page: Optional[Page] = None

    async def start(self, profile_path: Optional[str] = None):
        """Start the browser with optional profile persistence."""
        playwright = await async_playwright().start()

        # Launch browser with stealth settings
        self._browser = await playwright.chromium.launch(
            headless=self.headless,
            args=[
                "--disable-blink-features=AutomationControlled",
                "--no-sandbox",
            ],
        )

        # Create context with realistic settings
        context_options = {
            "viewport": {"width": 1920, "height": 1080},
            "user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
            "locale": "en-US",
            "timezone_id": "America/Los_Angeles",
        }

        # Load existing session if profile path provided
        if profile_path:
            context_options["storage_state"] = profile_path

        self._context = await self._browser.new_context(**context_options)
        self._page = await self._context.new_page()

        # Inject stealth scripts
        await self._apply_stealth()

    async def _apply_stealth(self):
        """Apply anti-detection patches."""
        if not self._page:
            return

        # Hide webdriver property
        await self._page.add_init_script("""
            Object.defineProperty(navigator, 'webdriver', {
                get: () => undefined
            });
        """)

    async def navigate(self, url: str):
        """Navigate to URL with human-like delay."""
        await self._human_delay(1.0, 3.0)
        await self._page.goto(url, wait_until="networkidle")

    async def click(self, selector: str):
        """Click element with human-like behavior."""
        await self._human_delay(0.5, 1.5)
        element = await self._page.wait_for_selector(selector)
        await element.scroll_into_view_if_needed()
        await self._human_delay(0.2, 0.5)
        await element.click()

    async def type_text(self, selector: str, text: str):
        """Type text with human-like speed."""
        await self.click(selector)
        for char in text:
            await self._page.keyboard.type(char)
            await asyncio.sleep(random.uniform(0.05, 0.15))

    async def screenshot(self) -> bytes:
        """Take a screenshot for vision-based analysis."""
        return await self._page.screenshot(type="png")

    async def get_page_content(self) -> str:
        """Get current page HTML for DOM analysis."""
        return await self._page.content()

    async def save_session(self, path: str):
        """Save session state (cookies, localStorage) for persistence."""
        if self._context:
            await self._context.storage_state(path=path)

    async def close(self):
        """Close browser cleanly."""
        if self._browser:
            await self._browser.close()

    async def _human_delay(self, min_sec: float, max_sec: float):
        """Simulate human thinking/reaction time."""
        delay = random.uniform(min_sec, max_sec)
        delay += random.gauss(0, 0.2)  # Add micro-variation
        await asyncio.sleep(max(0.1, delay))

    @property
    def page(self) -> Optional[Page]:
        """Get current page for advanced operations."""
        return self._page
