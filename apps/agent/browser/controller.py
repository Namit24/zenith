"""
Browser Controller - Playwright wrapper with anti-detection.
"""

import asyncio
import random
from typing import Optional
from playwright.async_api import async_playwright, Browser, Page, BrowserContext, Playwright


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
        self._playwright: Optional[Playwright] = None
        self._browser: Optional[Browser] = None
        self._context: Optional[BrowserContext] = None
        self._page: Optional[Page] = None
        self._is_running = False

    @property
    def is_running(self) -> bool:
        """Check if browser is running."""
        return self._is_running and self._browser is not None

    async def start(self, profile_path: Optional[str] = None):
        """Start the browser with optional profile persistence."""
        self._playwright = await async_playwright().start()

        # Launch browser with stealth settings
        # NOTE: We intentionally do NOT use --no-sandbox as it's a security risk
        # when browsing untrusted content (Twitter, LinkedIn, etc.)
        self._browser = await self._playwright.chromium.launch(
            headless=self.headless,
            args=[
                "--disable-blink-features=AutomationControlled",
                "--disable-dev-shm-usage",
            ],
        )

        # Create context with realistic settings
        context_options = {
            "viewport": {"width": 1920, "height": 1080},
            "user_agent": self._get_random_user_agent(),
            "locale": "en-US",
            "timezone_id": "America/Los_Angeles",
        }

        # Load existing session if profile path provided
        if profile_path:
            try:
                context_options["storage_state"] = profile_path
            except Exception:
                pass  # Ignore if profile doesn't exist

        self._context = await self._browser.new_context(**context_options)
        self._page = await self._context.new_page()

        # Inject stealth scripts
        await self._apply_stealth()
        
        self._is_running = True

    def _get_random_user_agent(self) -> str:
        """Get a random user agent to avoid fingerprinting."""
        user_agents = [
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/119.0.0.0 Safari/537.36",
            "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
            "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.2 Safari/605.1.15",
        ]
        return random.choice(user_agents)

    async def _apply_stealth(self):
        """Apply anti-detection patches."""
        if not self._page:
            return

        # Hide webdriver property
        await self._page.add_init_script("""
            // Hide webdriver
            Object.defineProperty(navigator, 'webdriver', {
                get: () => undefined
            });
            
            // Hide automation indicators
            window.chrome = { runtime: {} };
            
            // Fix permissions
            const originalQuery = window.navigator.permissions.query;
            window.navigator.permissions.query = (parameters) => (
                parameters.name === 'notifications' ?
                    Promise.resolve({ state: Notification.permission }) :
                    originalQuery(parameters)
            );
            
            // Fix plugins length
            Object.defineProperty(navigator, 'plugins', {
                get: () => [1, 2, 3, 4, 5],
            });
            
            // Fix languages
            Object.defineProperty(navigator, 'languages', {
                get: () => ['en-US', 'en'],
            });
        """)

    async def navigate(self, url: str):
        """Navigate to URL with human-like delay."""
        if not self._page:
            raise RuntimeError("Browser not started")
        await self._human_delay(1.0, 3.0)
        await self._page.goto(url, wait_until="networkidle")

    async def click(self, selector: str):
        """Click element with human-like behavior."""
        if not self._page:
            raise RuntimeError("Browser not started")
        await self._human_delay(0.5, 1.5)
        element = await self._page.wait_for_selector(selector, timeout=10000)
        if element:
            await element.scroll_into_view_if_needed()
            await self._human_delay(0.2, 0.5)
            await element.click()

    async def type_text(self, selector: str, text: str):
        """Type text with human-like speed."""
        if not self._page:
            raise RuntimeError("Browser not started")
        await self.click(selector)
        for char in text:
            await self._page.keyboard.type(char)
            await asyncio.sleep(random.uniform(0.05, 0.15))

    async def screenshot(self) -> bytes:
        """Take a screenshot for vision-based analysis."""
        if not self._page:
            raise RuntimeError("Browser not started")
        return await self._page.screenshot(type="png")

    async def get_page_content(self) -> str:
        """Get current page HTML for DOM analysis."""
        if not self._page:
            raise RuntimeError("Browser not started")
        return await self._page.content()

    async def save_session(self, path: str):
        """Save session state (cookies, localStorage) for persistence."""
        if self._context:
            await self._context.storage_state(path=path)

    async def close(self):
        """Close browser cleanly."""
        self._is_running = False
        if self._context:
            await self._context.close()
            self._context = None
        if self._browser:
            await self._browser.close()
            self._browser = None
        if self._playwright:
            await self._playwright.stop()
            self._playwright = None
        self._page = None

    async def _human_delay(self, min_sec: float, max_sec: float):
        """Simulate human thinking/reaction time."""
        delay = random.uniform(min_sec, max_sec)
        delay += random.gauss(0, 0.2)  # Add micro-variation
        await asyncio.sleep(max(0.1, delay))

    @property
    def page(self) -> Optional[Page]:
        """Get current page for advanced operations."""
        return self._page
