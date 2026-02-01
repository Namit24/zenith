// ==============================================================================
// Campaign Orchestration - The Main Brain
// ==============================================================================

import { createClient } from '@/lib/supabase/server';
import { generateDorks, extractProfiles, generateEmail, generateSearchStrategy, extractCompanyDomain } from '@/lib/services/gemini';
import { executeSearch } from '@/lib/services/serpapi';
import { findEmail, splitName } from '@/lib/services/hunter';
import { getTwitterNumericId, getProfilePhotoUrl } from '@/lib/services/twitter';
import { sendEmailWithTracking, sendEmailWithAudioAttachment, refreshAccessToken } from '@/lib/services/gmail';
import { generateAudioForEmail, createAudioEmailBody } from '@/lib/services/audio-email';
import { Campaign, ExtractedProfile, Prospect, Platform } from '@/types';

const PLATFORMS: Platform[] = ['linkedin', 'twitter', 'instagram', 'github', 'peerlist'];

interface OrchestrationResult {
    success: boolean;
    campaign?: Campaign;
    error?: string;
}

/**
 * Main orchestration function - runs the full campaign flow
 */
export async function runCampaign(
    userId: string,
    query: string,
    targetCount: number = 5,
    campaignId?: string
): Promise<OrchestrationResult> {
    const supabase = await createClient();

    // Helper to log progress to DB for UI streaming
    const log = async (campaignId: string | undefined, type: 'info' | 'success' | 'error', message: string, details?: any) => {
        const logEntry = {
            timestamp: new Date().toISOString(),
            type,
            message,
            details
        };

        console.log(`[${type.toUpperCase()}] ${message}`, details || '');

        if (campaignId) {
            const { error } = await supabase.rpc('append_log', {
                row_id: campaignId,
                new_log: logEntry
            });

            // Fallback if RPC doesn't exist
            if (error) {
                const { data: current } = await supabase
                    .from('campaigns')
                    .select('logs')
                    .eq('id', campaignId)
                    .single();

                const currentLogs = current?.logs || [];
                await supabase
                    .from('campaigns')
                    .update({ logs: [...currentLogs, logEntry] })
                    .eq('id', campaignId);
            }
        }
    };

    try {
        let campaign: Campaign;

        if (campaignId) {
            // Resume/Start existing campaign
            const { data, error } = await supabase
                .from('campaigns')
                .select('*')
                .eq('id', campaignId)
                .single();

            if (error || !data) throw new Error('Campaign not found');
            campaign = data;
        } else {
            // 1. Create campaign record
            const { data, error: campaignError } = await supabase
                .from('campaigns')
                .insert({
                    user_id: userId,
                    name: query.slice(0, 50),
                    query,
                    target_count: targetCount,
                    status: 'planning', // New status
                })
                .select()
                .single();

            if (campaignError || !data) {
                throw new Error(`Failed to create campaign: ${campaignError?.message}`);
            }
            campaign = data;
        }

        await log(campaign.id, 'info', 'Campaign started', { query });

        // 2. AI Planning Phase
        await supabase.from('campaigns').update({ status: 'planning' }).eq('id', campaign.id);
        const strategy = await generateSearchStrategy(query);
        await log(campaign.id, 'info', `Strategy: ${strategy.reasoning}`, { platforms: strategy.platforms });

        // Update campaign with dorks and reasoning
        await log(campaign.id, 'info', 'Generating Google dorks...');
        const dorks = await generateDorks(query, strategy.platforms);
        await log(campaign.id, 'success', 'Generated Google dorks');
        for (const [platform, dork] of Object.entries(dorks)) {
            if (dork) {
                await log(campaign.id, 'info', `Dork ready: ${platform}`, { dork });
            }
        }

        await supabase
            .from('campaigns')
            .update({
                generated_dorks: dorks,
                status: 'searching'
            })
            .eq('id', campaign.id);


        // 3. Serial Search with Fallback Logic
        // If a platform fails or returns no results, try others. LinkedIn is the ultimate fallback.
        const allProfiles: ExtractedProfile[] = [];
        const ALL_PLATFORMS: Platform[] = ['linkedin', 'twitter', 'github', 'dribbble', 'instagram', 'peerlist', 'behance', 'medium', 'producthunt', 'threads', 'bluesky'];

        // Start with AI-recommended platforms, then fall back to others
        const triedPlatforms = new Set<string>();
        let platformsToTry = [...strategy.platforms];

        // Add remaining platforms as fallbacks (linkedin first as it's most populated)
        for (const fallback of ALL_PLATFORMS) {
            if (!platformsToTry.includes(fallback)) {
                platformsToTry.push(fallback);
            }
        }

        for (const platform of platformsToTry) {
            // Skip if already tried
            if (triedPlatforms.has(platform)) continue;
            triedPlatforms.add(platform);

            // Generate dork for this platform if we don't have one
            let dork = dorks[platform as keyof typeof dorks];
            if (!dork) {
                await log(campaign.id, 'info', `Generating search query for fallback platform: ${platform}`);
                const fallbackDorks = await generateDorks(query, [platform]);
                dork = fallbackDorks[platform as keyof typeof fallbackDorks];

                if (dork) {
                    await log(campaign.id, 'info', `Dork ready: ${platform}`, { dork });
                }

                // Update stored dorks
                dorks[platform as keyof typeof dorks] = dork;
                await supabase
                    .from('campaigns')
                    .update({ generated_dorks: dorks })
                    .eq('id', campaign.id);
            }

            if (!dork) continue;

            try {
                await log(campaign.id, 'info', `Searching ${platform}...`);
                const serpResults = await executeSearch(dork, 20);

                if (serpResults.length > 0) {
                    await log(campaign.id, 'info', `Found ${serpResults.length} raw results on ${platform}, extracting profiles...`);
                    const profiles = await extractProfiles(
                        serpResults,
                        platform,
                        targetCount + 2 // Get a few extra to account for duplicates
                    );
                    allProfiles.push(...profiles);
                    await log(campaign.id, 'success', `Extracted ${profiles.length} profiles from ${platform}`);

                    // If we have enough profiles, stop searching
                    if (allProfiles.length >= targetCount) {
                        await log(campaign.id, 'info', `Found enough profiles (${allProfiles.length}), stopping search`);
                        break;
                    } else {
                        // Not enough yet, continue to next platform
                        await log(campaign.id, 'info', `Have ${allProfiles.length}/${targetCount} profiles, continuing to next platform...`);
                    }
                } else {
                    await log(campaign.id, 'info', `No results on ${platform}, trying next platform...`);
                }
            } catch (error) {
                await log(campaign.id, 'error', `Search failed for ${platform}: ${error instanceof Error ? error.message : 'Unknown error'}`);
                await log(campaign.id, 'info', `Trying next platform...`);
                // Continue to next platform instead of giving up
            }
        }

        // Only fail if we truly got nothing from ALL platforms
        if (allProfiles.length === 0) {
            await log(campaign.id, 'error', 'No profiles found on any platform');
        }

        // Determine unique profiles and limit to target
        const uniqueProfiles = allProfiles
            .filter((v, i, a) => a.findIndex(t => t.profile_url === v.profile_url) === i)
            .slice(0, targetCount);

        // 4. Save prospects to database
        await supabase.from('campaigns').update({ status: 'enriching' }).eq('id', campaign.id);

        for (const profile of uniqueProfiles) {
            // Always generate a photo URL using ui-avatars.com (never fails)
            const photoUrl = getProfilePhotoUrl(profile.full_name, profile.username);

            const { data: prospect } = await supabase.from('prospects').insert({
                campaign_id: campaign.id,
                platform: profile.platform,
                profile_url: profile.profile_url,
                username: profile.username,
                full_name: profile.full_name,
                serp_snippet: profile.snippet,
                photo_url: photoUrl || null,
            }).select().single();

            if (prospect) {
                // 5. Enrichment (Parallelized per prospect)
                // Try to find email via Hunter.io
                if (prospect.full_name) {
                    const { firstName, lastName } = splitName(prospect.full_name);

                    // Critical: Try to find a valid domain.
                    // 1. From snippet context (e.g. "works at Google")
                    // 2. From a known list of companies in the query?
                    // Use AI to extract domain from snippet (more accurate than regex)
                    let domain = await extractCompanyDomain(prospect.serp_snippet || '');

                    // Fallback: try to extract from query text if snippet failed
                    if (!domain) {
                        domain = await extractCompanyDomain(query);
                    }

                    if (domain && firstName) {
                        await log(campaign.id, 'info', `Hunter: Searching email for ${firstName} ${lastName} @ ${domain}`);
                        const emailResult = await findEmail(domain, firstName, lastName);

                        if (emailResult) {
                            await log(campaign.id, 'success', `Hunter: Found email ${emailResult.email}`);
                            await supabase
                                .from('prospects')
                                .update({
                                    email: emailResult.email,
                                    email_confidence: emailResult.score,
                                })
                                .eq('id', prospect.id);

                            // Auto-send email if we have Gmail tokens
                            await autoSendEmail(userId, prospect.id, emailResult.email);
                        } else {
                            await log(campaign.id, 'info', `Hunter: No email found`);
                        }
                    }
                }

                // Get Twitter numeric ID if needed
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
 * Now uses sendEmailWithTracking for inbox monitoring
 */
async function autoSendEmail(
    userId: string,
    prospectId: string,
    toEmail: string
): Promise<boolean> {
    const supabase = await createClient();

    // MVP Timing: 7 minutes for follow-ups
    const FOLLOWUP_DELAY_MS = 7 * 60 * 1000;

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

    // Get user info for personalization AND email mode
    const { data: userInfo } = await supabase
        .from('user_info')
        .select('about_me, email_mode, selected_voice_id')
        .eq('user_id', userId)
        .single();

    const emailMode = userInfo?.email_mode || 'text';
    const selectedVoiceId = userInfo?.selected_voice_id;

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

    // Generate personalized email text
    const { subject, body: emailText } = await generateEmail(
        userInfo?.about_me || 'I wanted to reach out to connect.',
        {
            full_name: prospect.full_name,
            email: toEmail,
            snippet: prospect.serp_snippet,
        }
    );

    let trackingInfo;

    if (emailMode === 'audio') {
        // AUDIO MODE: Generate voice note and send with attachment
        console.log('Generating audio note for email...');

        const audioBuffer = await generateAudioForEmail(emailText, selectedVoiceId);

        if (!audioBuffer) {
            console.error('Failed to generate audio, falling back to text email');
            // Fall back to text email
            trackingInfo = await sendEmailWithTracking(
                accessToken,
                tokens.refresh_token,
                toEmail,
                subject,
                emailText,
                tokens.email
            );
        } else {
            // Get first name for body
            const firstName = prospect.full_name?.split(' ')[0] || 'there';
            const audioEmailBody = createAudioEmailBody(firstName, emailText);

            trackingInfo = await sendEmailWithAudioAttachment(
                accessToken,
                tokens.refresh_token,
                toEmail,
                subject,
                audioEmailBody,
                tokens.email,
                audioBuffer,
                'audio_note_from_me.mp3'
            );
            console.log('Audio email sent successfully!');
        }
    } else {
        // TEXT MODE: Send regular email
        trackingInfo = await sendEmailWithTracking(
            accessToken,
            tokens.refresh_token,
            toEmail,
            subject,
            emailText,
            tokens.email
        );
    }

    if (trackingInfo) {
        // Mark prospect as email sent
        await supabase
            .from('prospects')
            .update({ email_sent: true })
            .eq('id', prospectId);

        // Record in sent_emails for inbox monitoring
        await supabase.from('sent_emails').insert({
            user_id: userId,
            prospect_id: prospectId,
            gmail_message_id: trackingInfo.messageId,
            gmail_thread_id: trackingInfo.threadId,
            email_type: 'initial',
            subject,
            body: emailText, // Store the text version for follow-ups
            sent_at: new Date().toISOString(),
            followup_due_at: new Date(Date.now() + FOLLOWUP_DELAY_MS).toISOString(),
        });

        console.log(`Email sent and tracked: ${trackingInfo.messageId} (mode: ${emailMode})`);
        return true;
    }

    return false;
}

/**
 * Extract company domain from context/snippet
 */

