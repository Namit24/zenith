// ==============================================================================
// Gmail Service - OAuth & Email Sending
// ==============================================================================

import { google } from 'googleapis';

const oauth2Client = new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/api/auth/gmail/callback`
);

/**
 * Generate Gmail OAuth URL
 */
export function getGmailAuthUrl(): string {
    const scopes = [
        'https://www.googleapis.com/auth/gmail.send',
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
 * Send email using Gmail API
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
