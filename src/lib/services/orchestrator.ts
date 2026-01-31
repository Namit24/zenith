// ==============================================================================
// Campaign Orchestration - The Main Brain
// ==============================================================================

import { createClient } from '@/lib/supabase/server';
import { generateDorks, extractProfiles, generateEmail } from '@/lib/services/gemini';
import { executeSearch } from '@/lib/services/serpapi';
import { findEmail, splitName } from '@/lib/services/hunter';
import { getTwitterNumericId } from '@/lib/services/twitter';
import { sendEmail, refreshAccessToken } from '@/lib/services/gmail';
import { Campaign, ExtractedProfile, Platform } from '@/types';

const PLATFORMS: Platform[] = ['linkedin', 'twitter', 'instagram', 'github', 'peerlist'];

interface OrchestrationResult {
    success: boolean;
    campaign?: Campaign;
    prospects?: ExtractedProfile[];
    error?: string;
}

/**
 * Main orchestration function - runs the full campaign flow
 */
export async function runCampaign(
    userId: string,
    query: string,
    targetCount: number = 5
): Promise<OrchestrationResult> {
    const supabase = await createClient();

    try {
        // 1. Create campaign record
        const { data: campaign, error: campaignError } = await supabase
            .from('campaigns')
            .insert({
                user_id: userId,
                name: query.slice(0, 50),
                query,
                target_count: targetCount,
                status: 'searching',
            })
            .select()
            .single();

        if (campaignError || !campaign) {
            throw new Error(`Failed to create campaign: ${campaignError?.message}`);
        }

        // 2. Generate dorks using AI
        console.log('Generating dorks for:', query);
        const dorks = await generateDorks(query);

        // Update campaign with dorks
        await supabase
            .from('campaigns')
            .update({ generated_dorks: dorks })
            .eq('id', campaign.id);

        // 3. Search each platform until we have enough profiles
        const allProfiles: ExtractedProfile[] = [];

        for (const platform of PLATFORMS) {
            if (allProfiles.length >= targetCount) break;

            const dork = dorks[platform as keyof typeof dorks];
            if (!dork) continue;

            console.log(`Searching ${platform}:`, dork);

            try {
                // Execute search
                const serpResults = await executeSearch(dork, 10);

                if (serpResults.length === 0) continue;

                // Extract profiles using AI
                const profiles = await extractProfiles(
                    serpResults,
                    platform,
                    targetCount - allProfiles.length
                );

                allProfiles.push(...profiles);
            } catch (error) {
                console.error(`Search failed for ${platform}:`, error);
            }
        }

        // 4. Save prospects to database
        for (const profile of allProfiles.slice(0, targetCount)) {
            await supabase.from('prospects').insert({
                campaign_id: campaign.id,
                platform: profile.platform,
                profile_url: profile.profile_url,
                username: profile.username,
                full_name: profile.full_name,
                serp_snippet: profile.snippet,
            });
        }

        // 5. Enrich with emails and send (for prospects with names)
        const { data: prospects } = await supabase
            .from('prospects')
            .select('*')
            .eq('campaign_id', campaign.id);

        if (prospects) {
            for (const prospect of prospects) {
                // Try to find email via Hunter.io
                if (prospect.full_name) {
                    const { firstName, lastName } = splitName(prospect.full_name);

                    // Try to guess company domain from snippet or use linkedin
                    const domain = extractDomainFromContext(prospect.serp_snippet || '');

                    if (domain && firstName) {
                        const emailResult = await findEmail(domain, firstName, lastName);

                        if (emailResult) {
                            await supabase
                                .from('prospects')
                                .update({
                                    email: emailResult.email,
                                    email_confidence: emailResult.score,
                                })
                                .eq('id', prospect.id);

                            // Auto-send email if we have Gmail tokens
                            await autoSendEmail(userId, prospect.id, emailResult.email);
                        }
                    }
                }

                // Get Twitter numeric ID if twitter platform
                if (prospect.platform === 'twitter' && prospect.username) {
                    const numericId = await getTwitterNumericId(prospect.username);
                    if (numericId) {
                        await supabase
                            .from('prospects')
                            .update({ twitter_numeric_id: numericId })
                            .eq('id', prospect.id);
                    }
                }
            }
        }

        // 6. Mark campaign as completed
        await supabase
            .from('campaigns')
            .update({ status: 'completed' })
            .eq('id', campaign.id);

        return {
            success: true,
            campaign: campaign as Campaign,
        };
    } catch (error) {
        console.error('Campaign orchestration failed:', error);
        return {
            success: false,
            error: error instanceof Error ? error.message : 'Unknown error',
        };
    }
}

/**
 * Auto-send email to prospect if Gmail is connected
 */
async function autoSendEmail(
    userId: string,
    prospectId: string,
    toEmail: string
): Promise<boolean> {
    const supabase = await createClient();

    // Get user's Gmail tokens
    const { data: tokens } = await supabase
        .from('user_gmail_tokens')
        .select('*')
        .eq('user_id', userId)
        .single();

    if (!tokens) {
        console.log('No Gmail tokens found, skipping auto-send');
        return false;
    }

    // Get user info for personalization
    const { data: userInfo } = await supabase
        .from('user_info')
        .select('about_me')
        .eq('user_id', userId)
        .single();

    // Get prospect details
    const { data: prospect } = await supabase
        .from('prospects')
        .select('*')
        .eq('id', prospectId)
        .single();

    if (!prospect) return false;

    // Refresh token if needed
    let accessToken = tokens.access_token;
    const tokenExpiry = new Date(tokens.token_expiry);

    if (tokenExpiry < new Date()) {
        const refreshed = await refreshAccessToken(tokens.refresh_token);
        if (refreshed) {
            accessToken = refreshed.access_token;
            await supabase
                .from('user_gmail_tokens')
                .update({
                    access_token: refreshed.access_token,
                    token_expiry: new Date(refreshed.expiry_date).toISOString(),
                })
                .eq('user_id', userId);
        } else {
            return false;
        }
    }

    // Generate personalized email
    const { subject, body } = await generateEmail(
        userInfo?.about_me || 'I wanted to reach out to connect.',
        {
            full_name: prospect.full_name,
            email: toEmail,
            snippet: prospect.serp_snippet,
        }
    );

    // Send email
    const sent = await sendEmail(
        accessToken,
        tokens.refresh_token,
        toEmail,
        subject,
        body,
        tokens.email
    );

    if (sent) {
        // Mark as sent
        await supabase
            .from('prospects')
            .update({ email_sent: true })
            .eq('id', prospectId);
    }

    return sent;
}

/**
 * Extract company domain from context/snippet
 */
function extractDomainFromContext(text: string): string | null {
    // Common company patterns
    const patterns = [
        /at\s+(\w+(?:\.\w+)?)/i,
        /(\w+)(?:\.com|\.io|\.co)/i,
        /works?\s+(?:at|for)\s+(\w+)/i,
    ];

    for (const pattern of patterns) {
        const match = text.match(pattern);
        if (match && match[1]) {
            const company = match[1].toLowerCase();
            // Known company domains
            const knownDomains: Record<string, string> = {
                google: 'google.com',
                meta: 'meta.com',
                facebook: 'fb.com',
                amazon: 'amazon.com',
                microsoft: 'microsoft.com',
                apple: 'apple.com',
                netflix: 'netflix.com',
                uber: 'uber.com',
                airbnb: 'airbnb.com',
            };

            return knownDomains[company] || `${company}.com`;
        }
    }

    return null;
}
