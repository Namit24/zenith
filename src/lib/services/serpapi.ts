// ==============================================================================
// Google Custom Search API Service
// ==============================================================================

import { SerpResult } from '@/types';

interface GoogleCSEResponse {
    items?: Array<{
        title: string;
        link: string;
        snippet?: string;
    }>;
    error?: {
        message: string;
    };
}

/**
 * Execute a Google search using Google Custom Search API
 */
export async function executeSearch(query: string, numResults: number = 10): Promise<SerpResult[]> {
    const apiKey = process.env.GOOGLE_CSE_API_KEY;
    const cx = process.env.GOOGLE_CSE_CX;

    if (!apiKey || !cx) {
        throw new Error('GOOGLE_CSE_API_KEY or GOOGLE_CSE_CX not configured');
    }

    const params = new URLSearchParams({
        key: apiKey,
        cx: cx,
        q: query,
        num: Math.min(numResults, 10).toString(), // Max 10 per request
    });

    try {
        const response = await fetch(
            `https://www.googleapis.com/customsearch/v1?${params.toString()}`
        );

        const data: GoogleCSEResponse = await response.json();

        if (data.error) {
            throw new Error(`Google CSE Error: ${data.error.message}`);
        }

        if (!data.items) {
            return [];
        }

        return data.items.map((item, index) => ({
            title: item.title,
            link: item.link,
            snippet: item.snippet || '',
            position: index + 1,
        }));
    } catch (error) {
        console.error('Google CSE search failed:', error);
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
