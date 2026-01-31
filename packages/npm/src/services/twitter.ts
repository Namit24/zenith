// ==============================================================================
// Twitter Service - Username to Numeric ID Conversion
// ==============================================================================

/**
 * Convert Twitter username to numeric ID using TweeterID API
 * This is needed for DM deep links
 */
export async function getTwitterNumericId(username: string): Promise<string | null> {
  const cleanUsername = username.replace('@', '').trim();

  if (!cleanUsername) {
    return null;
  }

  try {
    const response = await fetch(
      `https://tweeterid.com/ajax.php`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: `input=${encodeURIComponent(cleanUsername)}`,
      }
    );

    const text = await response.text();
    const numericId = text.trim();

    if (/^\d+$/.test(numericId)) {
      return numericId;
    }

    return null;
  } catch (error) {
    console.error('Failed to get Twitter numeric ID:', error);
    return null;
  }
}

/**
 * Generate Twitter DM deep link
 */
export function generateTwitterDMLink(
  numericId: string,
  message: string
): string {
  const encodedMessage = encodeURIComponent(message);
  return `https://x.com/messages/compose?recipient_id=${numericId}&text=${encodedMessage}`;
}

/**
 * Generate Twitter profile link
 */
export function generateTwitterProfileLink(username: string): string {
  const cleanUsername = username.replace('@', '').trim();
  return `https://x.com/${cleanUsername}`;
}

/**
 * Extract username from Twitter/X URL
 */
export function extractTwitterUsername(url: string): string | null {
  const match = url.match(/(?:twitter|x)\.com\/([^\/\?]+)/);
  if (match && match[1]) {
    const excluded = ['home', 'explore', 'notifications', 'messages', 'search', 'settings', 'i'];
    if (!excluded.includes(match[1].toLowerCase())) {
      return match[1];
    }
  }
  return null;
}
