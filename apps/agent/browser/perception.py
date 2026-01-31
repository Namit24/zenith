"""
Perception - Extract structured data from pages using DOM and vision.
"""

from typing import Optional
from dataclasses import dataclass


@dataclass
class PageState:
    """Structured representation of current page state."""

    url: str
    title: str
    screenshot: Optional[bytes] = None
    dom_snapshot: Optional[str] = None
    interactive_elements: list[dict] = None

    def __post_init__(self):
        if self.interactive_elements is None:
            self.interactive_elements = []


async def extract_page_state(page) -> PageState:
    """
    Extract current page state for LLM analysis.
    
    Returns:
        PageState with URL, title, screenshot, and interactive elements
    """
    url = page.url
    title = await page.title()
    screenshot = await page.screenshot(type="png")

    # Extract interactive elements
    elements = await page.evaluate("""
        () => {
            const interactive = document.querySelectorAll(
                'button, a, input, textarea, [role="button"], [onclick]'
            );
            return Array.from(interactive).slice(0, 50).map((el, i) => ({
                index: i,
                tag: el.tagName.toLowerCase(),
                text: el.innerText?.slice(0, 100) || '',
                ariaLabel: el.getAttribute('aria-label') || '',
                placeholder: el.getAttribute('placeholder') || '',
                href: el.getAttribute('href') || '',
                type: el.getAttribute('type') || '',
            }));
        }
    """)

    return PageState(
        url=url,
        title=title,
        screenshot=screenshot,
        interactive_elements=elements,
    )


def format_elements_for_llm(elements: list[dict]) -> str:
    """Format interactive elements as text for LLM context."""
    lines = []
    for el in elements:
        desc = f"[{el['index']}] {el['tag']}"
        if el.get("text"):
            desc += f": {el['text'][:50]}"
        elif el.get("ariaLabel"):
            desc += f": {el['ariaLabel']}"
        elif el.get("placeholder"):
            desc += f": {el['placeholder']}"
        lines.append(desc)
    return "\n".join(lines)
