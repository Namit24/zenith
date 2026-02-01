// ==============================================================================
// Gemini AI Service - Dork Generation & Message Personalization
// ==============================================================================

import { GoogleGenerativeAI, GenerativeModel } from '@google/generative-ai';
import {
  ExtractedProfile,
  GeneratedDorks,
  GeneratedEmail,
  Platform,
  ProspectInfo,
  SearchStrategy,
  SerpResult
} from '../types';

let genAI: GoogleGenerativeAI | null = null;
let model: GenerativeModel | null = null;

/**
 * Initialize the Gemini service with API key
 */
export function initGemini(apiKey: string, modelName: string = 'gemma-3-27b-it'): void {
  genAI = new GoogleGenerativeAI(apiKey);
  model = genAI.getGenerativeModel({ model: modelName });
}

/**
 * Get the initialized model (throws if not initialized)
 */
function getModel(): GenerativeModel {
  if (!model) {
    throw new Error('Gemini not initialized. Call initGemini(apiKey) first.');
  }
  return model;
}

/**
 * Generate intelligent search strategy based on user query
 */
export async function generateSearchStrategy(query: string): Promise<SearchStrategy> {
  const m = getModel();

  const prompt = `Plan a search strategy to find prospects for: "${query}"

Available platforms: linkedin, twitter, instagram, github, peerlist, dribbble, behance, medium, producthunt, threads, bluesky.

Determine the SINGLE BEST platform for this specific role/persona.
- Developers/Engineers -> LinkedIn (PRIORITIZED over GitHub for employment/professional outreach)
- Open Source Contributors -> GitHub
- Designers -> Dribbble or Behance
- Founders/VCs/Tech Twitter -> Twitter(X) or Bluesky
- Corporate/Enterprise/Sales -> LinkedIn
- Creators/Influencers -> Instagram or Threads
- Writers/Bloggers -> Medium
- Product people -> Product Hunt

Return ONLY valid JSON:
{
  "platforms": ["single_best_platform"],
  "reasoning": "Brief explanation of why this is the best platform"
}`;

  try {
    const result = await m.generateContent(prompt);
    const text = result.response.text();
    const jsonMatch = text.match(/\{[\s\S]*\}/);

    if (!jsonMatch) {
      return {
        platforms: ['linkedin', 'twitter'],
        reasoning: 'AI failed to plan, using defaults.'
      };
    }

    const data = JSON.parse(jsonMatch[0]);
    return {
      platforms: data.platforms || ['linkedin', 'twitter'],
      reasoning: data.reasoning || 'Default strategy'
    };
  } catch (error) {
    console.error('Failed to generate search strategy:', error);
    return {
      platforms: ['linkedin', 'twitter'],
      reasoning: 'AI error, using defaults.'
    };
  }
}

/**
 * Extract company domain from a user's bio or snippet using AI
 */
export async function extractCompanyDomain(snippet: string): Promise<string | null> {
  const m = getModel();

  const prompt = `Extract the official company website domain from this professional bio/snippet.
    
Snippet: "${snippet}"

Rules:
- Return ONLY the domain (e.g., "google.com", "stripe.com"). 
- If the person works at a university, return the university domain (e.g., "stanford.edu").
- If no company is clearly mentioned or implied, return "null" (string).
- Do not return full URLs (no https://).
- Return a single string.

Domain:`;

  try {
    const result = await m.generateContent(prompt);
    const text = result.response.text().trim().toLowerCase();

    if (text === 'null' || text.includes('sorry') || text.length < 4) {
      return null;
    }

    const cleanDomain = text.replace(/https?:\/\//, '').replace(/\/$/, '').split(' ')[0];
    return cleanDomain;
  } catch (error) {
    console.error('Failed to extract domain via AI:', error);
    return null;
  }
}

/**
 * Generate Google Dorks for finding profiles based on user query
 */
export async function generateDorks(query: string, platforms: Platform[]): Promise<GeneratedDorks> {
  const m = getModel();

  const prompt = `You are an expert at writing Google Dorks to find people's social media profiles.

User wants to find: "${query}"
Target Platforms: ${platforms.join(', ')}

Generate optimized Google Dork queries for ONLY the requested platforms.
The dorks should be sophisticated and find relevant profiles.

Examples:
- LinkedIn: site:linkedin.com/in/ "query keywords"
- Twitter: site:twitter.com OR site:x.com "query keywords" -"retweet"
- Dribbble: site:dribbble.com "query keywords"
- GitHub: site:github.com "query keywords"

Return ONLY valid JSON in this exact format:
{
  "linkedin": "site:linkedin.com/in/ ...",
  "twitter": "site:twitter.com ...",
  ... (only for requested platforms)
}`;

  const result = await m.generateContent(prompt);
  const text = result.response.text();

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
  const m = getModel();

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
- photo_url: the 'thumbnail' from the search result (raw URL) or null if none

Return ONLY valid JSON array, no other text:
[
  {
    "platform": "${platform}",
    "profile_url": "...",
    "username": "...",
    "full_name": "...",
    "snippet": "...",
    "photo_url": "..."
  }
]

If no valid profiles found, return empty array: []`;

  const result = await m.generateContent(prompt);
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
 * Generate personalized outreach message - HYPER PERSONALIZED, NON-AI SOUNDING
 */
export async function generatePersonalizedMessage(
  userAboutMe: string,
  prospect: ProspectInfo
): Promise<string> {
  const m = getModel();

  const prompt = `You are writing a personal outreach message on behalf of someone. Your goal is to write something that sounds GENUINELY HUMAN - like a real person texting someone they want to connect with.

=== ABOUT THE SENDER (WHO YOU'RE WRITING FOR) ===
${userAboutMe}

=== ABOUT THE RECIPIENT (WHO THEY'RE REACHING OUT TO) ===
Name: ${prospect.full_name || 'Unknown'}
Platform: ${prospect.platform || 'social'}  
What we know about them from their profile: "${prospect.snippet || 'No specific details available'}"

=== YOUR TASK ===
Write a SHORT, GENUINE outreach message (2-3 sentences MAXIMUM) that a real person would actually send to start a conversation.

=== CRITICAL RULES ===

❌ NEVER use these AI-sounding phrases:
- "I came across your profile"
- "I noticed your work/profile/experience"
- "I was impressed by"
- "I'd love to connect"
- "I believe we could"
- "Your innovative work"
- "Reaching out because"

✅ DO:
- Sound like a real human texting a friend-of-a-friend
- Reference something SPECIFIC about them (extract from the snippet)
- Be casual, warm, but not overly familiar
- Explain why you're reaching out in ONE short sentence
- End with a soft, non-pushy question or CTA
- Keep it under 280 characters total

Write ONLY the message. No quotes, no "Here's the message:", just the raw message text:`;

  const result = await m.generateContent(prompt);
  return result.response.text().trim().replace(/^["']|["']$/g, '');
}

/**
 * Generate email subject and body - HYPER PERSONALIZED, NON-AI SOUNDING
 */
export async function generateEmail(
  userAboutMe: string,
  prospect: ProspectInfo & { email: string }
): Promise<GeneratedEmail> {
  const m = getModel();

  const prompt = `You are writing a cold outreach email on behalf of someone. Your goal is to write something that sounds GENUINELY HUMAN - like a real person would write, not a marketing template.

=== ABOUT THE SENDER (WHO YOU'RE WRITING FOR) ===
${userAboutMe}

=== ABOUT THE RECIPIENT ===
Name: ${prospect.full_name || 'Unknown'}
Email: ${prospect.email}
What we know about them: "${prospect.snippet || 'No specific details available'}"

=== YOUR TASK ===
Write a SHORT, GENUINE cold outreach email that feels personal and human.

=== CRITICAL RULES FOR SUBJECT LINE ===
❌ NEVER use:
- "Quick question"
- "Opportunity"  
- "Introduction"
- Anything with "synergy", "collaboration"

✅ DO:
- Be specific and intriguing
- Reference something about THEM
- Keep it under 50 characters

=== CRITICAL RULES FOR BODY ===
❌ NEVER use:
- "I hope this email finds you well"
- "I came across your profile/work"
- "I was impressed by"
- "I'm reaching out because"
- leverage, synergy, innovative, cutting-edge, stellar

✅ DO:
- Get straight to the point (no fluff intro)
- Reference something SPECIFIC about them from the snippet
- Explain your ask in 1-2 sentences
- Keep total body under 100 words
- End with a simple, non-pushy CTA
- Sound like a real person, not a sales bot

Return ONLY valid JSON:
{
  "subject": "your subject here",
  "body": "your email body here"
}`;

  const result = await m.generateContent(prompt);
  const text = result.response.text();

  const jsonMatch = text.match(/\{[\s\S]*\}/);
  if (!jsonMatch) {
    throw new Error('Failed to generate email');
  }

  return JSON.parse(jsonMatch[0]);
}

/**
 * Generate follow-up email with context from original email
 */
export async function generateFollowupEmail(
  originalSubject: string,
  originalBody: string,
  prospect: ProspectInfo,
  followupNumber: 1 | 2
): Promise<GeneratedEmail> {
  const m = getModel();
  const isLastAttempt = followupNumber === 2;

  const prompt = `You are writing a follow-up email. The original email was sent but got no reply. Write a GENUINE, NON-PUSHY follow-up.

=== ORIGINAL EMAIL THAT WAS SENT ===
Subject: ${originalSubject}
Body: ${originalBody}

=== ABOUT THE RECIPIENT ===
Name: ${prospect.full_name || 'Unknown'}
What we know: "${prospect.snippet || 'No details'}"

=== CONTEXT ===
This is follow-up #${followupNumber}. ${isLastAttempt ? 'This is the FINAL attempt - make it count but stay respectful.' : 'One more follow-up will be sent if no reply.'}

=== CRITICAL RULES ===
❌ NEVER:
- Start with "Just following up" or "Wanted to bump this"
- Say "I know you're busy"
- Be guilt-trippy or passive aggressive

✅ DO:
- Keep it VERY short (2-3 sentences MAX)
- Add NEW value or angle if possible
- Be casual and human
- ${isLastAttempt ? 'Gracefully give them an easy out' : 'Show genuine interest'}

Return ONLY valid JSON:
{
  "subject": "your subject here",
  "body": "your follow-up body here"
}`;

  const result = await m.generateContent(prompt);
  const text = result.response.text();

  const jsonMatch = text.match(/\{[\s\S]*\}/);
  if (!jsonMatch) {
    throw new Error('Failed to generate follow-up email');
  }

  return JSON.parse(jsonMatch[0]);
}
