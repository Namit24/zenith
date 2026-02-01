// ==============================================================================
// Inbox Monitor Service - Reply Detection & Auto Follow-ups
// ==============================================================================

import { createClient } from '@/lib/supabase/server';
import {
    checkThreadForReplies,
    sendEmailWithTracking,
    refreshAccessToken
} from '@/lib/services/gmail';
import { generateFollowupEmail } from '@/lib/services/gemini';

// MVP Timing: 7 minutes for follow-ups (confirmed by user)
const FOLLOWUP_DELAY_MS = 7 * 60 * 1000; // 7 minutes

interface SentEmail {
    id: string;
    user_id: string;
    prospect_id: string;
    gmail_message_id: string;
    gmail_thread_id: string;
    email_type: 'initial' | 'followup_1' | 'followup_2';
    subject: string;
    body: string;
    sent_at: string;
    replied_at: string | null;
    followup_due_at: string | null;
}

interface ProcessResult {
    processed: number;
    repliesFound: number;
    followupsSent: number;
    errors: number;
}

/**
 * Process inbox monitoring for a single user
 */
export async function processInboxForUser(userId: string): Promise<ProcessResult> {
    const supabase = await createClient();
    const result: ProcessResult = {
        processed: 0,
        repliesFound: 0,
        followupsSent: 0,
        errors: 0,
    };

    // Get user's Gmail tokens
    const { data: tokens } = await supabase
        .from('user_gmail_tokens')
        .select('*')
        .eq('user_id', userId)
        .single();

    if (!tokens) {
        console.log(`No Gmail tokens for user ${userId}`);
        return result;
    }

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
            console.error(`Failed to refresh token for user ${userId}`);
            return result;
        }
    }

    // Get all sent emails that need checking (no reply yet, followup due)
    const now = new Date().toISOString();
    console.log(`[Inbox Check] Checking for emails due before: ${now}`);

    // Debug: Check if any emails exist at all for this user
    const { count: totalEmails } = await supabase
        .from('sent_emails')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', userId);

    console.log(`[Inbox Check] Total sent emails for user: ${totalEmails}`);

    const { data: sentEmails, error } = await supabase
        .from('sent_emails')
        .select('*, prospect:prospects(*)')
        .eq('user_id', userId)
        .is('replied_at', null)
        .lte('followup_due_at', now)
        .order('sent_at', { ascending: true });

    if (error) {
        console.error('[Inbox Check] Error fetching sent emails:', error);
        return result;
    }

    console.log(`[Inbox Check] Found ${sentEmails?.length || 0} emails due for follow-up`);
    if (sentEmails && sentEmails.length > 0) {
        sentEmails.forEach(e => {
            console.log(`- Due: ${e.followup_due_at}, Subject: ${e.subject}`);
        });
    }

    if (!sentEmails || sentEmails.length === 0) {
        return result;
    }

    for (const email of sentEmails as (SentEmail & { prospect: any })[]) {
        result.processed++;

        try {
            // Check if there's a reply
            const hasReply = await checkThreadForReplies(
                accessToken,
                tokens.refresh_token,
                email.gmail_thread_id,
                email.gmail_message_id
            );

            if (hasReply) {
                // Mark as replied
                await supabase
                    .from('sent_emails')
                    .update({
                        replied_at: now,
                        followup_due_at: null // No more follow-ups needed
                    })
                    .eq('id', email.id);

                // Create notification
                await supabase.from('notifications').insert({
                    user_id: userId,
                    type: 'reply_received',
                    title: `Reply from ${email.prospect?.full_name || 'a prospect'}`,
                    message: `${email.prospect?.full_name || 'A prospect'} replied to your email!`,
                    prospect_id: email.prospect_id,
                    campaign_id: email.prospect?.campaign_id,
                });

                // Send email alert to user
                await sendNotificationEmail(
                    userId,
                    `[Catalyst] Reply from ${email.prospect?.full_name || 'Prospect'}`,
                    `
                    <h2>Reply Received</h2>
                    <p><strong>${email.prospect?.full_name || 'A prospect'}</strong> has replied to your email.</p>
                    <p>Subject: ${email.subject}</p>
                    <p><a href="${process.env.NEXT_PUBLIC_APP_URL}/dashboard/campaign/${email.prospect?.campaign_id}">View in Dashboard</a></p>
                    `
                );

                result.repliesFound++;
                console.log(`Reply found for email ${email.id}`);
            } else {
                // No reply - send follow-up if eligible
                const followupSent = await sendFollowupIfEligible(
                    supabase,
                    email,
                    accessToken,
                    tokens.refresh_token,
                    tokens.email,
                    userId
                );

                if (followupSent) {
                    result.followupsSent++;
                }
            }
        } catch (error) {
            console.error(`Error processing email ${email.id}:`, error);
            result.errors++;
        }
    }

    return result;
}

/**
 * Send follow-up email if the current email type allows it
 */
async function sendFollowupIfEligible(
    supabase: Awaited<ReturnType<typeof createClient>>,
    email: SentEmail & { prospect: any },
    accessToken: string,
    refreshToken: string,
    fromEmail: string,
    userId: string
): Promise<boolean> {
    // Determine next email type
    let nextType: 'followup_1' | 'followup_2' | null = null;
    let followupNumber: 1 | 2;

    if (email.email_type === 'initial') {
        nextType = 'followup_1';
        followupNumber = 1;
    } else if (email.email_type === 'followup_1') {
        nextType = 'followup_2';
        followupNumber = 2;
    } else {
        // Already sent followup_2, no more follow-ups
        // Clear the followup_due_at to stop processing
        await supabase
            .from('sent_emails')
            .update({ followup_due_at: null })
            .eq('id', email.id);
        return false;
    }

    // Get the original email for context (the initial one)
    const { data: originalEmail } = await supabase
        .from('sent_emails')
        .select('subject, body')
        .eq('prospect_id', email.prospect_id)
        .eq('email_type', 'initial')
        .single();

    if (!originalEmail) {
        console.error('Could not find original email for follow-up');
        return false;
    }

    // Generate follow-up email
    const { subject, body } = await generateFollowupEmail(
        originalEmail.subject,
        originalEmail.body,
        {
            full_name: email.prospect?.full_name,
            snippet: email.prospect?.serp_snippet,
        },
        followupNumber
    );

    // Send the follow-up
    const trackingInfo = await sendEmailWithTracking(
        accessToken,
        refreshToken,
        email.prospect?.email,
        subject,
        body,
        fromEmail,
        email.gmail_thread_id // Reply in same thread
    );

    if (!trackingInfo) {
        console.error('Failed to send follow-up email');
        return false;
    }

    // Calculate next followup due time (only if this isn't the last followup)
    const nextFollowupDue = nextType === 'followup_2'
        ? null
        : new Date(Date.now() + FOLLOWUP_DELAY_MS).toISOString();

    // Record the new sent email
    await supabase.from('sent_emails').insert({
        user_id: userId,
        prospect_id: email.prospect_id,
        gmail_message_id: trackingInfo.messageId,
        gmail_thread_id: trackingInfo.threadId,
        email_type: nextType,
        subject,
        body,
        sent_at: new Date().toISOString(),
        followup_due_at: nextFollowupDue,
    });

    // Clear the followup_due_at on the original email (we've sent the followup)
    await supabase
        .from('sent_emails')
        .update({ followup_due_at: null })
        .eq('id', email.id);

    // Create notification
    await supabase.from('notifications').insert({
        user_id: userId,
        type: 'followup_sent',
        title: `Follow-up #${followupNumber} sent`,
        message: `Follow-up #${followupNumber} sent to ${email.prospect?.full_name || email.prospect?.email}`,
        prospect_id: email.prospect_id,
        campaign_id: email.prospect?.campaign_id,
    });

    // Send email alert to user
    await sendNotificationEmail(
        userId,
        `[Catalyst] Follow-up #${followupNumber} sent`,
        `
        <h2>Follow-up Sent</h2>
        <p>Values sent to: <strong>${email.prospect?.full_name || email.prospect?.email}</strong></p>
        <p>Subject: ${subject}</p>
        <p><em>This is an automated message.</em></p>
        `
    );

    console.log(`Follow-up #${followupNumber} sent to ${email.prospect?.email}`);
    return true;
}

/**
 * Process all users - called by cron job
 */
export async function processAllUsersInbox(): Promise<{
    usersProcessed: number;
    totalReplies: number;
    totalFollowups: number;
}> {
    const supabase = await createClient();

    // Get all users with Gmail tokens
    const { data: users } = await supabase
        .from('user_gmail_tokens')
        .select('user_id');

    if (!users || users.length === 0) {
        return { usersProcessed: 0, totalReplies: 0, totalFollowups: 0 };
    }

    let totalReplies = 0;
    let totalFollowups = 0;

    for (const user of users) {
        const result = await processInboxForUser(user.user_id);
        totalReplies += result.repliesFound;
        totalFollowups += result.followupsSent;
    }

    return {
        usersProcessed: users.length,
        totalReplies,
        totalFollowups,
    };
}

/**
 * Helper to send a notification email to the user
 */
async function sendNotificationEmail(userId: string, subject: string, htmlBody: string) {
    const supabase = await createClient();

    // Get user's email tokens
    const { data: tokens } = await supabase
        .from('user_gmail_tokens')
        .select('*')
        .eq('user_id', userId)
        .single();

    if (!tokens) return;

    // Refresh token if needed
    let accessToken = tokens.access_token;
    const tokenExpiry = new Date(tokens.token_expiry);

    if (tokenExpiry < new Date()) {
        const refreshed = await refreshAccessToken(tokens.refresh_token);
        if (refreshed) {
            accessToken = refreshed.access_token;
        } else {
            return;
        }
    }

    // Send email to SELF
    await sendEmailWithTracking(
        accessToken,
        tokens.refresh_token,
        tokens.email, // Send to self
        subject,
        htmlBody,
        tokens.email // From self
    );
}
