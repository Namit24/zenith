// ==============================================================================
// Zenith Catalyst - Type Definitions
// ==============================================================================

export type Platform = 'linkedin' | 'twitter' | 'instagram' | 'github' | 'peerlist' | 'dribbble' | 'behance' | 'medium' | 'producthunt' | 'threads' | 'bluesky';

export type CampaignStatus = 'pending' | 'searching' | 'completed' | 'failed';

export interface UserInfo {
    user_id: string;
    about_me: string;
    created_at: string;
    updated_at: string;
}

export interface Campaign {
    id: string;
    user_id: string;
    name: string;
    query: string;
    target_count: number;
    status: CampaignStatus;
    generated_dorks: GeneratedDorks | null;
    created_at: string;
    updated_at: string;
}

export interface Prospect {
    id: string;
    campaign_id: string;
    platform: Platform;
    profile_url: string;
    username: string | null;
    full_name: string | null;
    serp_snippet: string | null;
    photo_url?: string | null;
    email: string | null;
    email_confidence: number | null;
    email_sent: boolean;
    twitter_numeric_id: string | null;
    replied: boolean;
    created_at: string;
}

export interface GmailTokens {
    user_id: string;
    access_token: string;
    refresh_token: string;
    token_expiry: string;
    email: string;
}

// Inbox Monitoring - Sent Emails
export type EmailType = 'initial' | 'followup_1' | 'followup_2';

export interface SentEmail {
    id: string;
    user_id: string;
    prospect_id: string;
    gmail_message_id: string;
    gmail_thread_id: string;
    email_type: EmailType;
    subject: string;
    body: string;
    sent_at: string;
    replied_at: string | null;
    followup_due_at: string | null;
    created_at: string;
}

// Notifications
export type NotificationType = 'reply_received' | 'followup_sent' | 'followup_reminder';

export interface Notification {
    id: string;
    user_id: string;
    type: NotificationType;
    title: string;
    message: string;
    prospect_id: string | null;
    campaign_id: string | null;
    created_at: string;
}

// AI Generated Dorks
export interface GeneratedDorks {
    linkedin?: string;
    twitter?: string;
    instagram?: string;
    github?: string;
    peerlist?: string;
    [key: string]: string | undefined;
}

// SerpAPI Response
export interface SerpResult {
    title: string;
    link: string;
    snippet: string;
    position: number;
    thumbnail?: string | null;
}

export interface SerpAPIResponse {
    organic_results: SerpResult[];
}

// Extracted Profile from AI
export interface ExtractedProfile {
    platform: Platform;
    profile_url: string;
    username: string;
    full_name: string;
    snippet: string;
    photo_url?: string;
}

// Hunter.io Response
export interface HunterEmailResult {
    email: string;
    score: number;
    domain: string;
    first_name: string;
    last_name: string;
}

// Outreach Action
export interface OutreachAction {
    type: 'deeplink' | 'clipboard';
    url: string;
    message: string;
}

// Platform Configuration
export interface PlatformConfig {
    name: string;
    icon: string;
    supportsDeeplink: boolean;
    deeplinkTemplate?: string;
    profileUrlPattern: RegExp;
}

export const PLATFORM_CONFIGS: Record<Platform, PlatformConfig> = {
    linkedin: {
        name: 'LinkedIn',
        icon: 'linkedin',
        supportsDeeplink: false, // User requested clipboard for LinkedIn
        deeplinkTemplate: 'https://www.linkedin.com/messaging/thread/new/?recipient={username}',
        profileUrlPattern: /linkedin\.com\/in\/([^\/\?]+)/,
    },
    twitter: {
        name: 'Twitter/X',
        icon: 'twitter',
        supportsDeeplink: true,
        deeplinkTemplate: 'https://x.com/messages/compose?recipient_id={numericId}&text={message}',
        profileUrlPattern: /(?:twitter|x)\.com\/([^\/\?]+)/,
    },
    instagram: {
        name: 'Instagram',
        icon: 'instagram',
        supportsDeeplink: true, // User said Instagram accepts deep links
        deeplinkTemplate: 'instagram://library?AssetPath={message}', // Fallback, usually mobile only
        profileUrlPattern: /instagram\.com\/([^\/\?]+)/,
    },
    github: {
        name: 'GitHub',
        icon: 'github',
        supportsDeeplink: false,
        profileUrlPattern: /github\.com\/([^\/\?]+)/,
    },
    peerlist: {
        name: 'Peerlist',
        icon: 'peerlist',
        supportsDeeplink: false,
        profileUrlPattern: /peerlist\.io\/([^\/\?]+)/,
    },
    dribbble: {
        name: 'Dribbble',
        icon: 'dribbble',
        supportsDeeplink: false,
        profileUrlPattern: /dribbble\.com\/([^\/\?]+)/,
    },
    behance: {
        name: 'Behance',
        icon: 'behance',
        supportsDeeplink: false,
        profileUrlPattern: /behance\.net\/([^\/\?]+)/,
    },
    medium: {
        name: 'Medium',
        icon: 'medium',
        supportsDeeplink: false,
        profileUrlPattern: /medium\.com\/@?([^\/\?]+)/,
    },
    producthunt: {
        name: 'Product Hunt',
        icon: 'producthunt',
        supportsDeeplink: false,
        profileUrlPattern: /producthunt\.com\/@([^\/\?]+)/,
    },
    threads: {
        name: 'Threads',
        icon: 'threads',
        supportsDeeplink: false,
        profileUrlPattern: /threads\.net\/@([^\/\?]+)/,
    },
    bluesky: {
        name: 'Bluesky',
        icon: 'bluesky',
        supportsDeeplink: false,
        profileUrlPattern: /bsky\.app\/profile\/([^\/\?]+)/,
    },
};
