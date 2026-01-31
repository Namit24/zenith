// ==============================================================================
// Gemini AI Service - Dork Generation & Message Personalization
// ==============================================================================

import { GoogleGenerativeAI } from '@google/generative-ai';
import { ExtractedProfile, GeneratedDorks, Platform, SerpResult } from '@/types';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);
const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });

/**
 * Generate Google Dorks for finding profiles based on user query
 */
export async function generateDorks(query: string): Promise<GeneratedDorks> {
    const prompt = `You are an expert at writing Google Dorks to find people's social media profiles.

User wants to find: "${query}"

Generate optimized Google Dork queries for each platform. The dorks should be sophisticated and find relevant profiles.

Examples of good dorks:
- LinkedIn: site:linkedin.com/in/ "google intern" "present" "bengaluru"
- Twitter: site:twitter.com OR site:x.com "google intern" "bengaluru" -"retweet"
- Instagram: site:instagram.com "google intern" -"/p/" -"/reels/"
- GitHub: site:github.com "google" "intern" "bengaluru"
- Peerlist: site:peerlist.io "google intern"

Return ONLY valid JSON in this exact format, no other text:
{
  "linkedin": "site:linkedin.com/in/ ...",
  "twitter": "site:twitter.com OR site:x.com ...",
  "instagram": "site:instagram.com ...",
  "github": "site:github.com ...",
  "peerlist": "site:peerlist.io ..."
}`;

    const result = await model.generateContent(prompt);
    const text = result.response.text();

    // Extract JSON from response
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
        throw new Error('Failed to parse dorks from AI response');
    }

    return JSON.parse(jsonMatch[0]) as GeneratedDorks;
}

/**
 * Extract profiles from SERP results
 */
export async function extractProfiles(
    serpResults: SerpResult[],
    platform: Platform,
    targetCount: number
): Promise<ExtractedProfile[]> {
    const prompt = `Analyze these search results and extract profile information.

Platform: ${platform}
Target count: ${targetCount}

Search Results:
${JSON.stringify(serpResults, null, 2)}

Extract real profiles (not company pages, not posts, only personal profiles).
For each profile, extract:
- profile_url: the exact URL
- username: extracted from URL
- full_name: if visible in title/snippet
- snippet: the search result snippet

Return ONLY valid JSON array, no other text:
[
  {
    "platform": "${platform}",
    "profile_url": "...",
    "username": "...",
    "full_name": "...",
    "snippet": "..."
  }
]

If no valid profiles found, return empty array: []`;

    const result = await model.generateContent(prompt);
    const text = result.response.text();

    const jsonMatch = text.match(/\[[\s\S]*\]/);
    if (!jsonMatch) {
        return [];
    }

    try {
        return JSON.parse(jsonMatch[0]) as ExtractedProfile[];
    } catch {
        return [];
    }
}

/**
 * Generate personalized outreach message
 */
export async function generatePersonalizedMessage(
    userAboutMe: string,
    prospect: {
        full_name: string | null;
        platform: Platform;
        snippet: string | null;
    }
): Promise<string> {
    const prompt = `Write a short, personalized outreach message.

About the sender:
${userAboutMe}

Prospect info:
- Name: ${prospect.full_name || 'there'}
- Platform: ${prospect.platform}
- Context from their profile: ${prospect.snippet || 'No additional context'}

Write a casual, friendly message (2-3 sentences max) that:
1. Mentions something specific about them (from snippet if available)
2. Briefly explains why you're reaching out
3. Has a soft call to action

Do NOT include subject line. Just the message body.
Keep it under 280 characters for Twitter compatibility.`;

    const result = await model.generateContent(prompt);
    return result.response.text().trim();
}

/**
 * Generate email subject and body
 */
export async function generateEmail(
    userAboutMe: string,
    prospect: {
        full_name: string | null;
        email: string;
        snippet: string | null;
    }
): Promise<{ subject: string; body: string }> {
    const prompt = `Write a personalized cold outreach email.

About the sender:
${userAboutMe}

Prospect info:
- Name: ${prospect.full_name || 'there'}
- Email: ${prospect.email}
- Context: ${prospect.snippet || 'No additional context'}

Write a professional but friendly email that:
1. Has an engaging subject line (under 50 chars)
2. Opens with a personalized hook
3. Explains why you're reaching out
4. Has a clear call to action
5. Keeps the body under 150 words

Return ONLY valid JSON:
{
  "subject": "...",
  "body": "..."
}`;

    const result = await model.generateContent(prompt);
    const text = result.response.text();

    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
        throw new Error('Failed to generate email');
    }

    return JSON.parse(jsonMatch[0]);
}
