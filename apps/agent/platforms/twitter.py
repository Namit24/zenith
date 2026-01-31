"""
Twitter Platform Handler - Selectors and flows for Twitter automation.
"""

from urllib.parse import quote

# Twitter-specific selectors (kept centralized for easy maintenance when UI changes)
TWITTER_SELECTORS = {
    "search_input": 'input[data-testid="SearchBox_Search_Input"]',
    "tweet": 'article[data-testid="tweet"]',
    "user_name": '[data-testid="User-Name"]',
    "dm_button": '[data-testid="sendDMFromProfile"]',
    "message_input": '[data-testid="dmComposerTextInput"]',
    "send_button": '[data-testid="dmComposerSendButton"]',
    "follow_button": '[data-testid="follow"]',
    "profile_link": 'a[role="link"][href^="/"][href$=""]',
}


async def search_twitter(browser, query: str) -> list[dict]:
    """
    Search for profiles on Twitter.
    
    Args:
        browser: BrowserController instance
        query: Search query (e.g., "SaaS founder San Francisco")
    
    Returns:
        List of prospect profiles found
    """
    # Navigate to search - using proper URL encoding
    search_url = f"https://twitter.com/search?q={quote(query)}&src=typed_query&f=user"
    await browser.navigate(search_url)

    # Extract profiles from results
    # TODO: Implement actual extraction using perception module
    return []


async def send_dm(browser, username: str, message: str) -> bool:
    """
    Send a DM to a Twitter user.
    
    Args:
        browser: BrowserController instance
        username: Twitter handle (without @)
        message: Message to send
    
    Returns:
        True if message sent successfully
    """
    # Navigate to profile
    await browser.navigate(f"https://twitter.com/{quote(username)}")

    # Click DM button
    await browser.click(TWITTER_SELECTORS["dm_button"])

    # Type and send message
    await browser.type_text(TWITTER_SELECTORS["message_input"], message)
    await browser.click(TWITTER_SELECTORS["send_button"])

    return True
