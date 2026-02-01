// ==============================================================================
// SerpAPI Service - Google Search Results
// ==============================================================================

import { SerpResult } from '../types';

let apiKey: string | null = null;

interface SerpAPIResponse {
  organic_results?: Array<{
    title: string;
    link: string;
    snippet?: string;
    position: number;
    thumbnail?: string;
  }>;
  error?: string;
}

/**
 * Initialize the SerpAPI service with API key
 */
export function initSerpApi(key: string): void {
  apiKey = key;
}

/**
 * Get the API key (throws if not initialized)
 */
function getApiKey(): string {
  if (!apiKey) {
    throw new Error('SerpAPI not initialized. Call initSerpApi(apiKey) first.');
  }
  return apiKey;
}

/**
 * Execute a Google search using SerpAPI
 */
export async function executeSearch(query: string, numResults: number = 10): Promise<SerpResult[]> {
  const key = getApiKey();

  const params = new URLSearchParams({
    api_key: key,
    q: query,
    engine: 'google',
    num: Math.min(numResults, 100).toString(),
  });

  try {
    const response = await fetch(
      `https://serpapi.com/search.json?${params.toString()}`
    );

    const data = (await response.json()) as SerpAPIResponse;

    if (data.error) {
      throw new Error(`SerpAPI Error: ${data.error}`);
    }

    if (!data.organic_results) {
      return [];
    }

    return data.organic_results.map((item) => ({
      title: item.title,
      link: item.link,
      snippet: item.snippet || '',
      position: item.position,
      thumbnail: item.thumbnail,
    }));
  } catch (error) {
    console.error('SerpAPI search failed:', error);
    throw error;
  }
}

/**
 * Execute multiple searches for different platforms
 */
export async function executeMultiPlatformSearch(
  dorks: Record<string, string>,
  resultsPerPlatform: number = 10
): Promise<Record<string, SerpResult[]>> {
  const results: Record<string, SerpResult[]> = {};

  for (const [platform, dork] of Object.entries(dorks)) {
    if (dork) {
      try {
        results[platform] = await executeSearch(dork, resultsPerPlatform);
        // Add delay to avoid rate limiting
        await new Promise(resolve => setTimeout(resolve, 200));
      } catch (error) {
        console.error(`Search failed for ${platform}:`, error);
        results[platform] = [];
      }
    }
  }

  return results;
}
