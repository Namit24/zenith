// ==============================================================================
// Gemini AI Service - Dork Generation & Message Personalization
// ==============================================================================

import { GoogleGenerativeAI } from '@google/generative-ai';
import { ExtractedProfile, GeneratedDorks, Platform, SerpResult } from '@/types';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);
// User requested specifically to use this model
const model = genAI.getGenerativeModel({ model: 'gemma-3-27b-it' });

// ==============================================================================
// WRITING STYLE GUIDE - Applied to all generated messages
// ==============================================================================
const WRITING_STYLE_RULES = `
=== WRITING STYLE REQUIREMENTS ===
• Use clear, simple language.
• Be spartan and informative.
• Use short, impactful sentences.
• Use active voice. Avoid passive voice.
• Focus on practical, actionable insights.
• Use "you" and "your" to directly address the reader.
• NEVER use em dashes anywhere. Use commas, periods, or semicolons instead.
• Avoid constructions like "not just this, but also this".
• Avoid metaphors and clichés.
• Avoid generalizations.
• Avoid common setup language like "in conclusion", "in closing", etc.
• Avoid unnecessary adjectives and adverbs.
• Avoid hashtags.
• NEVER use these words: can, may, just, that, very, really, literally, actually, certainly, probably, basically, could, maybe, delve, embark, enlightening, esteemed, shed light, craft, crafting, imagine, realm, game-changer, unlock, discover, skyrocket, abyss, not alone, in a world where, revolutionize, disruptive, utilize, utilizing, dive deep, tapestry, illuminate, unveil, pivotal, intricate, elucidate, hence, furthermore, realm, however, harness, exciting, groundbreaking, cutting-edge, remarkable, it remains to be seen, glimpse into, navigating, landscape, stark, testament, in summary, in conclusion, moreover, boost, skyrocketing, opened up, powerful, inquiries, ever-evolving
`;

interface SearchStrategy {
    platforms: Platform[];
    reasoning: string;
}

/**
 * Safely parse JSON from AI response, handling common formatting issues
 */
function safeJsonParse<T>(text: string, fallback?: T): T {
    // Extract JSON from response
    const jsonMatch = text.match(/\{[\s\S]*\}|\[[\s\S]*\]/);
    if (!jsonMatch) {
        if (fallback !== undefined) return fallback;
        throw new Error('No JSON found in AI response');
    }

    try {
        // Clean up common JSON issues from AI responses
        let jsonStr = jsonMatch[0]
            .replace(/,\s*}/g, '}')           // Remove trailing commas before }
            .replace(/,\s*]/g, ']')           // Remove trailing commas before ]
            .replace(/[\x00-\x1F\x7F]/g, ' ') // Remove control characters
            .trim();

        return JSON.parse(jsonStr) as T;
    } catch (parseError) {
        // Try a more aggressive fix for unescaped quotes in string values
        // This handles cases like: "key": "value with -"unescaped" quotes"
        try {
            let fixedJson = jsonMatch[0];

            // Remove trailing commas
            fixedJson = fixedJson.replace(/,(\s*[}\]])/g, '$1');

            // Extract each line and fix quote issues within values
            const lines = fixedJson.split('\n');
            const fixedLines = lines.map(line => {
                // Match key-value pairs like "key": "value"
                const kvMatch = line.match(/^(\s*"[^"]+"\s*:\s*")(.*)(",?\s*)$/);
                if (kvMatch) {
                    const [, prefix, value, suffix] = kvMatch;
                    // Escape unescaped quotes in the value (quotes not preceded by backslash)
                    const fixedValue = value.replace(/(?<!\\)"/g, '\\"');
                    return prefix + fixedValue + suffix;
                }
                return line;
            });

            fixedJson = fixedLines.join('\n')
                .replace(/,(\s*[}\]])/g, '$1')  // Remove trailing commas again
                .replace(/[\x00-\x1F\x7F]/g, ' ');

            return JSON.parse(fixedJson) as T;
        } catch (secondError) {
            console.error('[Gemini] JSON parse error:', parseError);
            console.error('[Gemini] Raw text:', text.substring(0, 500));
            if (fallback !== undefined) return fallback;
            throw new Error(`Failed to parse JSON from AI response: ${parseError}`);
        }
    }
}

/**
 * Generate intelligent search strategy based on user query
 */
export async function generateSearchStrategy(query: string): Promise<SearchStrategy> {
    const prompt = `Plan a search strategy to find prospects for: "${query}"

Available platforms: linkedin, twitter, instagram, github, peerlist, dribbble, behance, medium, producthunt, threads, bluesky.

Determine the SINGLE BEST platform for this specific role/persona.
- Developers/Engineers -> LinkedIn (PRIORITIZED over GitHub for employment/professional outreach)
- Open Source Contributors -> GitHub
- Designers -> Dribbble or Behance
- Founders/VCs/Tech Twitter -> Twitter(X) or Bluesky, Twitter(X) is more likely to find founders/vcs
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
        const result = await model.generateContent(prompt);
        const text = result.response.text();

        const data = safeJsonParse<{ platforms?: Platform[]; reasoning?: string }>(text, {
            platforms: ['linkedin', 'twitter'],
            reasoning: 'AI failed to plan, using defaults.'
        });

        // Validate platforms are valid strings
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
 * This is much more accurate than regex
 */
export async function extractCompanyDomain(snippet: string): Promise<string | null> {
    const prompt = `Extract the official company website domain from this professional bio/snippet.
    
    Snippet: "${snippet}"
    
    Rules:
    - Return ONLY the domain (e.g., "google.com", "stripe.com"). 
    - If the person works at a university, return the university domain (e.g., "stanford.edu").
    - If no company is clearly mentioned or implied, return "null" (string).
    - Do not return full URLs (no https://).
    - Return a single string.
    
    Domain:`

    try {
        const result = await model.generateContent(prompt);
        const text = result.response.text().trim().toLowerCase();

        if (text === 'null' || text.includes('sorry') || text.length < 4) {
            return null;
        }

        // Cleanup if AI returns extra text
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
    const prompt = `You are an expert at writing Google Dorks to find people's social media profiles.

User wants to find: "${query}"
Target Platforms: ${platforms.join(', ')}

IMPORTANT RULES:
1. Extract the person's name and key identifiers from the query
2. Create simple, effective dorks that will find the person
3. Do NOT use quotes inside the dork values (use simple terms separated by spaces)
4. Keep dorks simple - combining name + site restriction is often enough

Examples of GOOD dorks:
- LinkedIn: site:linkedin.com/in/ John Smith Google
- Twitter: site:twitter.com John Smith developer
- GitHub: site:github.com johndoe python

Examples of BAD dorks (avoid these):
- Complex dorks with -"retweet" or multiple OR clauses
- Dorks with special characters that may break

Return ONLY valid JSON (no trailing commas):
{
  "linkedin": "site:linkedin.com/in/ PersonName Keywords",
  "twitter": "site:twitter.com PersonName Keywords"
}`;

    const result = await model.generateContent(prompt);
    const text = result.response.text();

    // Create fallback dorks - extract likely name from query
    const fallbackDorks: GeneratedDorks = {};

    // Try to extract a name from the query (simple heuristic)
    const nameMatch = query.match(/(?:find|about|contact|reach)\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+)?)/i)
        || query.match(/([A-Z][a-z]+\s+[A-Z][a-z]+)/);
    const extractedName = nameMatch ? nameMatch[1] : query;

    for (const platform of platforms) {
        const siteMap: Record<string, string> = {
            linkedin: 'linkedin.com/in/',
            twitter: 'twitter.com',
            github: 'github.com',
            instagram: 'instagram.com',
            dribbble: 'dribbble.com',
            behance: 'behance.net',
            medium: 'medium.com',
            producthunt: 'producthunt.com',
            peerlist: 'peerlist.io',
            threads: 'threads.net',
            bluesky: 'bsky.app',
        };
        fallbackDorks[platform] = `site:${siteMap[platform] || platform + '.com'} ${extractedName}`;
    }

    return safeJsonParse<GeneratedDorks>(text, fallbackDorks);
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
- photo_url: use the 'thumbnail' field from the search result if available, otherwise null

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

    const result = await model.generateContent(prompt);
    const text = result.response.text();

    // Parse AI response and merge with actual thumbnails from SERP results
    const profiles = safeJsonParse<ExtractedProfile[]>(text, []);
    
    // Enhance with actual thumbnail URLs from the original SERP results
    return profiles.map(profile => {
        // Find matching SERP result by URL
        const matchingSerpResult = serpResults.find(sr => sr.link === profile.profile_url);
        return {
            ...profile,
            // Prefer the actual thumbnail from SERP, fallback to AI-extracted
            photo_url: matchingSerpResult?.thumbnail || profile.photo_url || undefined
        };
    });
}

/**
 * Generate personalized outreach message - HYPER PERSONALIZED, NON-AI SOUNDING
 */
export async function generatePersonalizedMessage(
    userAboutMe: string,
    prospect: {
        full_name: string | null;
        platform: Platform;
        snippet: string | null;
    }
): Promise<string> {
    const prompt = `You are writing a personal outreach message on behalf of someone. Your goal is to write something that sounds GENUINELY HUMAN - like a real person texting someone they want to connect with.

${WRITING_STYLE_RULES}

=== ABOUT THE SENDER (WHO YOU'RE WRITING FOR) ===
${userAboutMe}

=== ABOUT THE RECIPIENT (WHO THEY'RE REACHING OUT TO) ===
Name: ${prospect.full_name || 'Unknown'}
Platform: ${prospect.platform}  
What we know about them from their profile: "${prospect.snippet || 'No specific details available'}"

=== YOUR TASK ===
Write a SHORT, GENUINE outreach message (2-3 sentences MAXIMUM) that a real person would actually send to start a conversation.

=== CRITICAL RULES - FOLLOW THESE EXACTLY ===

❌ NEVER use these AI-sounding phrases:
- "I came across your profile"
- "I noticed your work/profile/experience"
- "I was impressed by"
- "I'd love to connect"
- "I believe we could"
- "Your innovative work"
- "Reaching out because"
- "I hope this message finds you well"
- "I wanted to reach out"

❌ NEVER use these buzzwords:
- leverage, synergy, innovative, cutting-edge, stellar, impressive, remarkable
- ecosystem, streamline, optimize, scalable, robust

❌ NEVER start with:
- "Hi [Name]!" or "Hey there!" or "Hello!"
- Any formal greeting

✅ DO:
- Sound like a real human texting a friend-of-a-friend
- Reference something SPECIFIC about them (extract from the snippet)
- Be casual, warm, but not overly familiar
- Explain why you're reaching out in ONE short sentence
- End with a soft, non-pushy question or CTA
- Keep it under 280 characters total (Twitter length)
- Match the platform's tone (Twitter = casual, LinkedIn = slightly more professional but still human)

=== GOOD EXAMPLES (for inspiration, don't copy) ===
${prospect.platform === 'twitter' ? `
- "your thread on ML ops was 🔥 - working on similar infra at my startup. would love to swap notes sometime"
- "saw you're building in climate tech - we just raised a seed for carbon tracking. think your stripe exp would be super valuable if you're open to chatting"
- "the auth library you built is legit. working on something adjacent - 15 min call to pick your brain?"
` : `
- "Saw your work on the auth system at Stripe - we're tackling a similar challenge at our startup. Would you be open to a quick chat?"
- "Your experience scaling design systems is exactly what we're looking for. Happy to share more if you're interested."
- "Love what you're doing with open source. Working on something in the same space - would be great to connect."
`}

=== BAD EXAMPLES (ABSOLUTELY DO NOT WRITE LIKE THIS) ===
- "I came across your impressive profile and was intrigued by your innovative work in the tech space..."
- "Hi John! I noticed your stellar background and believe we could create amazing synergies..."
- "I hope this message finds you well. I was impressed by your cutting-edge contributions..."
- "I wanted to reach out because I believe your experience could be valuable to our ecosystem..."

Write ONLY the message. No quotes, no "Here's the message:", just the raw message text:`;

    const result = await model.generateContent(prompt);
    return result.response.text().trim().replace(/^["']|["']$/g, ''); // Remove any quotes the model might add
}

/**
 * Generate email subject and body - HYPER PERSONALIZED, NON-AI SOUNDING
 */
export async function generateEmail(
    userAboutMe: string,
    prospect: {
        full_name: string | null;
        email: string;
        snippet: string | null;
    }
): Promise<{ subject: string; body: string }> {
    const prompt = `You are writing a cold outreach email on behalf of someone. Your goal is to write something that sounds GENUINELY HUMAN - like a real person would write, not a marketing template.

${WRITING_STYLE_RULES}

=== ABOUT THE SENDER (WHO YOU'RE WRITING FOR) ===
${userAboutMe}

=== ABOUT THE RECIPIENT ===
Name: ${prospect.full_name || 'Unknown'}
Email: ${prospect.email}
What we know about them: "${prospect.snippet || 'No specific details available'}"

=== YOUR TASK ===
Write a SHORT, GENUINE cold outreach email that feels personal and human.

=== CRITICAL RULES FOR SUBJECT LINE ===
❌ NEVER use these subject patterns:
- "Quick question"
- "Opportunity"
- "Introduction"
- "Following up"
- "Re: [anything fake]"
- "[Name] meet [Name]"
- Anything with "synergy", "collaboration", "partnership"

✅ DO:
- Be specific and intriguing
- Reference something about THEM
- Keep it under 50 characters
- Make it sound like you'd send it to a friend

Good subject examples:
- "your auth library + our infra"
- "saw the climate tech thread"
- "re: design systems at scale"
- "quick q about your ML ops setup"

=== CRITICAL RULES FOR BODY ===
❌ NEVER use these phrases:
- "I hope this email finds you well"
- "I came across your profile/work"
- "I was impressed by"
- "I'm reaching out because"
- "I believe we could"
- "I wanted to connect"
- "To whom it may concern"
- Any formal pleasantries

❌ NEVER use these buzzwords:
- leverage, synergy, innovative, cutting-edge, stellar, impressive
- ecosystem, streamline, optimize, scalable, robust, utilize

✅ DO:
- Get straight to the point (no fluff intro)
- Reference something SPECIFIC about them from the snippet
- Explain your ask in 1-2 sentences
- Keep total body under 100 words
- End with a simple, non-pushy CTA
- Sound like a real person, not a sales bot

=== GOOD EMAIL BODY EXAMPLES ===
"Saw your thread on ML infrastructure - the points about latency vs throughput tradeoffs were spot on.

We're building developer tools in the same space and facing similar challenges. Would love to get 15 min on your calendar to pick your brain if you're open to it.

Either way, keep shipping 🚀

- [Name]"

---

"Your work on the Stripe auth system keeps coming up in our eng discussions.

We're scaling our own auth layer and running into edge cases around session management. Would you be open to a quick call? Happy to share what we've learned too.

[Name]"

=== BAD EMAIL BODY EXAMPLES (DO NOT WRITE LIKE THIS) ===
"I hope this email finds you well! I came across your impressive profile and was intrigued by your innovative work in the technology space. I believe we could create amazing synergies together..."

"Dear [Name], I am reaching out because I noticed your stellar background and wanted to explore potential collaboration opportunities..."

Return ONLY valid JSON with no extra text:
{
  "subject": "your subject here",
  "body": "your email body here"
}`;

    const result = await model.generateContent(prompt);
    const text = result.response.text();

    return safeJsonParse<{ subject: string; body: string }>(text, {
        subject: `Quick question`,
        body: `Hey${prospect.full_name ? ` ${prospect.full_name.split(' ')[0]}` : ''},\n\nWanted to reach out - would love to connect.\n\nBest`
    });
}

/**
 * Generate follow-up email with context from original email
 */
export async function generateFollowupEmail(
    originalSubject: string,
    originalBody: string,
    prospect: {
        full_name: string | null;
        snippet: string | null;
    },
    followupNumber: 1 | 2
): Promise<{ subject: string; body: string }> {
    const isLastAttempt = followupNumber === 2;

    const prompt = `You are writing a follow-up email. The original email was sent but got no reply. Write a GENUINE, NON-PUSHY follow-up.

${WRITING_STYLE_RULES}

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
- Repeat the entire original email
- Use formal openers like "I hope this finds you well"

✅ DO:
- Keep it VERY short (2-3 sentences MAX)
- Add NEW value or angle if possible
- Be casual and human
- ${isLastAttempt ? 'Gracefully give them an easy out ("no worries if not a fit")' : 'Show genuine interest, not desperation'}
- Reference the original briefly

=== GOOD FOLLOW-UP EXAMPLES ===
${followupNumber === 1 ? `
"Hey - figured I'd ping you again on this. Totally get if timing's off, but would love to chat whenever works.

Let me know either way 👋"

---

"Bubbling this up - think there's something interesting here. Happy to jump on a 10 min call this week if you're curious.

No pressure though!"
` : `
"Last nudge on this - I'll leave you alone after this one! 😄

If there's any interest, I'm around. If not, no hard feelings at all. Best of luck with everything!

[Name]"

---

"Giving this one more shot before I disappear into the void 🙂

Would genuinely love to connect, but I totally understand if it's not the right time. Either way, wishing you well!

[Name]"
`}

=== SUBJECT LINE ===
- Keep it short: "re: ${originalSubject.slice(0, 30)}" OR a casual variation
- Don't overthink it

Return ONLY valid JSON:
{
  "subject": "your subject here",
  "body": "your follow-up body here"
}`;

    const result = await model.generateContent(prompt);
    const text = result.response.text();

    return safeJsonParse<{ subject: string; body: string }>(text, {
        subject: `re: ${originalSubject.slice(0, 30)}`,
        body: `Hey${prospect.full_name ? ` ${prospect.full_name.split(' ')[0]}` : ''},\n\nJust following up on my last email. Would love to connect if you have a moment.\n\nBest`
    });
}
