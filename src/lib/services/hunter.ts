// ==============================================================================
// Hunter.io Service - Email Finding
// ==============================================================================

import { HunterEmailResult } from '@/types';

interface HunterAPIResponse {
    data?: {
        email: string;
        score: number;
        domain: string;
        first_name: string;
        last_name: string;
    };
    errors?: Array<{ details: string }>;
}

/**
 * Find email using Hunter.io Email Finder API
 */
export async function findEmail(
    domain: string,
    firstName: string,
    lastName: string
): Promise<HunterEmailResult | null> {
    const apiKey = process.env.HUNTER_API_KEY;

    if (!apiKey) {
        throw new Error('HUNTER_API_KEY not configured');
    }

    const params = new URLSearchParams({
        domain,
        first_name: firstName,
        last_name: lastName,
        api_key: apiKey,
    });

    try {
        console.log(`[Hunter] Requesting: ${domain} | ${firstName} ${lastName}`);
        const response = await fetch(
            `https://api.hunter.io/v2/email-finder?${params.toString()}`
        );

        const data: HunterAPIResponse = await response.json();

        if (data.errors && data.errors.length > 0) {
            console.error('[Hunter] Error Response:', data.errors);
            return null;
        }

        if (!data.data?.email) {
            console.log('[Hunter] No email found in response:', data);
            return null;
        }

        console.log(`[Hunter] Found: ${data.data.email} (Score: ${data.data.score})`);

        return {
            email: data.data.email,
            score: data.data.score,
            domain: data.data.domain,
            first_name: data.data.first_name,
            last_name: data.data.last_name,
        };
    } catch (error) {
        console.error('[Hunter] Network/Fetch failed:', error);
        return null;
    }
}

/**
 * Extract domain from company name or profile URL
 */
export function extractDomain(input: string): string | null {
    // Try to extract from URL
    try {
        const url = new URL(input);
        return url.hostname.replace('www.', '');
    } catch {
        // Not a URL, try to convert company name to domain
        const cleaned = input
            .toLowerCase()
            .replace(/[^a-z0-9]/g, '')
            .trim();

        if (cleaned) {
            return `${cleaned}.com`;
        }
        return null;
    }
}

/**
 * Split full name into first and last name
 */
export function splitName(fullName: string): { firstName: string; lastName: string } {
    const parts = fullName.trim().split(/\s+/);

    if (parts.length === 0) {
        return { firstName: '', lastName: '' };
    }

    if (parts.length === 1) {
        return { firstName: parts[0], lastName: '' };
    }

    return {
        firstName: parts[0],
        lastName: parts.slice(1).join(' '),
    };
}
