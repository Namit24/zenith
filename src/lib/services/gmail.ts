// ==============================================================================
// Gmail Service - OAuth, Email Sending & Inbox Monitoring
// ==============================================================================

import { google } from 'googleapis';

// Remove trailing slash from APP_URL if present
const appUrl = (process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000').replace(/\/$/, '');

const oauth2Client = new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    `${appUrl}/api/auth/gmail/callback`
);

/**
 * Generate Gmail OAuth URL - includes readonly for inbox monitoring
 */
export function getGmailAuthUrl(): string {
    const scopes = [
        'https://www.googleapis.com/auth/gmail.send',
        'https://www.googleapis.com/auth/gmail.readonly', // For inbox monitoring
        'https://www.googleapis.com/auth/userinfo.email',
    ];

    return oauth2Client.generateAuthUrl({
        access_type: 'offline',
        scope: scopes,
        prompt: 'consent',
    });
}

/**
 * Exchange auth code for tokens
 */
export async function getTokensFromCode(code: string) {
    const { tokens } = await oauth2Client.getToken(code);
    return tokens;
}

/**
 * Send email using Gmail API (legacy - use sendEmailWithTracking for new emails)
 */
export async function sendEmail(
    accessToken: string,
    refreshToken: string,
    to: string,
    subject: string,
    body: string,
    fromEmail: string
): Promise<boolean> {
    try {
        oauth2Client.setCredentials({
            access_token: accessToken,
            refresh_token: refreshToken,
        });

        const gmail = google.gmail({ version: 'v1', auth: oauth2Client });

        // Create email message
        const message = [
            `From: ${fromEmail}`,
            `To: ${to}`,
            `Subject: ${subject}`,
            'Content-Type: text/html; charset=utf-8',
            '',
            body,
        ].join('\n');

        // Encode to base64
        const encodedMessage = Buffer.from(message)
            .toString('base64')
            .replace(/\+/g, '-')
            .replace(/\//g, '_')
            .replace(/=+$/, '');

        await gmail.users.messages.send({
            userId: 'me',
            requestBody: {
                raw: encodedMessage,
            },
        });

        return true;
    } catch (error) {
        console.error('Failed to send email:', error);
        return false;
    }
}

export interface EmailTrackingInfo {
    messageId: string;
    threadId: string;
}

/**
 * Send email and return tracking IDs for inbox monitoring
 */
export async function sendEmailWithTracking(
    accessToken: string,
    refreshToken: string,
    to: string,
    subject: string,
    body: string,
    fromEmail: string,
    threadId?: string // Optional: reply in existing thread
): Promise<EmailTrackingInfo | null> {
    try {
        oauth2Client.setCredentials({
            access_token: accessToken,
            refresh_token: refreshToken,
        });

        const gmail = google.gmail({ version: 'v1', auth: oauth2Client });

        // Create email message
        const headers = [
            `From: ${fromEmail}`,
            `To: ${to}`,
            `Subject: ${subject}`,
            'Content-Type: text/html; charset=utf-8',
        ];

        // If replying in thread, add References/In-Reply-To headers
        if (threadId) {
            headers.push(`In-Reply-To: ${threadId}`);
            headers.push(`References: ${threadId}`);
        }

        const message = [...headers, '', body].join('\n');

        // Encode to base64
        const encodedMessage = Buffer.from(message)
            .toString('base64')
            .replace(/\+/g, '-')
            .replace(/\//g, '_')
            .replace(/=+$/, '');

        const response = await gmail.users.messages.send({
            userId: 'me',
            requestBody: {
                raw: encodedMessage,
                threadId: threadId, // Keep in same thread if provided
            },
        });

        if (response.data.id && response.data.threadId) {
            return {
                messageId: response.data.id,
                threadId: response.data.threadId,
            };
        }

        return null;
    } catch (error) {
        console.error('Failed to send email with tracking:', error);
        return null;
    }
}

/**
 * Send email with audio attachment (MIME multipart)
 * Used for audio note emails
 */
export async function sendEmailWithAudioAttachment(
    accessToken: string,
    refreshToken: string,
    to: string,
    subject: string,
    body: string,
    fromEmail: string,
    audioBuffer: Buffer,
    audioFilename: string = 'audio_note.mp3'
): Promise<EmailTrackingInfo | null> {
    try {
        oauth2Client.setCredentials({
            access_token: accessToken,
            refresh_token: refreshToken,
        });

        const gmail = google.gmail({ version: 'v1', auth: oauth2Client });

        // Create boundary for MIME multipart
        const boundary = `boundary_${Date.now().toString(36)}`;

        // Build MIME multipart message
        const messageParts = [
            `From: ${fromEmail}`,
            `To: ${to}`,
            `Subject: ${subject}`,
            `MIME-Version: 1.0`,
            `Content-Type: multipart/mixed; boundary="${boundary}"`,
            '',
            `--${boundary}`,
            'Content-Type: text/plain; charset=utf-8',
            'Content-Transfer-Encoding: 7bit',
            '',
            body,
            '',
            `--${boundary}`,
            `Content-Type: audio/mpeg; name="${audioFilename}"`,
            'Content-Transfer-Encoding: base64',
            `Content-Disposition: attachment; filename="${audioFilename}"`,
            '',
            audioBuffer.toString('base64'),
            '',
            `--${boundary}--`,
        ];

        const message = messageParts.join('\r\n');

        // Encode to base64url
        const encodedMessage = Buffer.from(message)
            .toString('base64')
            .replace(/\+/g, '-')
            .replace(/\//g, '_')
            .replace(/=+$/, '');

        const response = await gmail.users.messages.send({
            userId: 'me',
            requestBody: {
                raw: encodedMessage,
            },
        });

        if (response.data.id && response.data.threadId) {
            console.log(`Audio email sent: ${response.data.id}`);
            return {
                messageId: response.data.id,
                threadId: response.data.threadId,
            };
        }

        return null;
    } catch (error) {
        console.error('Failed to send email with audio attachment:', error);
        return null;
    }
}

/**
 * Check if a thread has replies after a specific message was sent
 */
export async function checkThreadForReplies(
    accessToken: string,
    refreshToken: string,
    threadId: string,
    afterMessageId: string
): Promise<boolean> {
    try {
        oauth2Client.setCredentials({
            access_token: accessToken,
            refresh_token: refreshToken,
        });

        const gmail = google.gmail({ version: 'v1', auth: oauth2Client });

        // Get the thread
        const thread = await gmail.users.threads.get({
            userId: 'me',
            id: threadId,
            format: 'minimal',
        });

        const messages = thread.data.messages || [];

        // Find the position of our sent message
        const ourMessageIndex = messages.findIndex(m => m.id === afterMessageId);

        if (ourMessageIndex === -1) {
            // Message not found in thread - shouldn't happen
            return false;
        }

        // Check if there are messages after ours
        // Those would be replies from the recipient
        for (let i = ourMessageIndex + 1; i < messages.length; i++) {
            const msg = messages[i];
            // Check if the message is NOT from us (i.e., it's an incoming reply)
            const labelIds = msg.labelIds || [];
            if (labelIds.includes('INBOX') || labelIds.includes('UNREAD')) {
                return true; // Found a reply!
            }
        }

        return false;
    } catch (error) {
        console.error('Failed to check thread for replies:', error);
        return false;
    }
}

/**
 * Get all messages in a thread for context
 */
export async function getThreadMessages(
    accessToken: string,
    refreshToken: string,
    threadId: string
): Promise<Array<{ id: string; snippet: string; from: string; date: string }>> {
    try {
        oauth2Client.setCredentials({
            access_token: accessToken,
            refresh_token: refreshToken,
        });

        const gmail = google.gmail({ version: 'v1', auth: oauth2Client });

        const thread = await gmail.users.threads.get({
            userId: 'me',
            id: threadId,
            format: 'metadata',
            metadataHeaders: ['From', 'Date', 'Subject'],
        });

        const messages = thread.data.messages || [];

        return messages.map(msg => {
            const headers = msg.payload?.headers || [];
            const from = headers.find(h => h.name === 'From')?.value || '';
            const date = headers.find(h => h.name === 'Date')?.value || '';

            return {
                id: msg.id || '',
                snippet: msg.snippet || '',
                from,
                date,
            };
        });
    } catch (error) {
        console.error('Failed to get thread messages:', error);
        return [];
    }
}

/**
 * Refresh access token if expired
 */
export async function refreshAccessToken(refreshToken: string): Promise<{
    access_token: string;
    expiry_date: number;
} | null> {
    try {
        oauth2Client.setCredentials({
            refresh_token: refreshToken,
        });

        const { credentials } = await oauth2Client.refreshAccessToken();

        if (credentials.access_token && credentials.expiry_date) {
            return {
                access_token: credentials.access_token,
                expiry_date: credentials.expiry_date,
            };
        }

        return null;
    } catch (error) {
        console.error('Failed to refresh access token:', error);
        return null;
    }
}

/**
 * Get user's email from Google
 */
export async function getUserEmail(accessToken: string): Promise<string | null> {
    try {
        oauth2Client.setCredentials({
            access_token: accessToken,
        });

        const oauth2 = google.oauth2({ version: 'v2', auth: oauth2Client });
        const { data } = await oauth2.userinfo.get();

        return data.email || null;
    } catch (error) {
        console.error('Failed to get user email:', error);
        return null;
    }
}
