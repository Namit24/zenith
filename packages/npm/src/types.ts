// ==============================================================================
// Catalyst SDK - Type Definitions
// ==============================================================================

export type Platform =
  | 'linkedin'
  | 'twitter'
  | 'instagram'
  | 'github'
  | 'peerlist'
  | 'dribbble'
  | 'behance'
  | 'medium'
  | 'producthunt'
  | 'threads'
  | 'bluesky';

export interface CatalystConfig {
  geminiApiKey: string;
  serpApiKey?: string;
  hunterApiKey?: string;
  /** Gemini model to use (default: gemma-3-27b-it) */
  model?: string;
}

export interface GeneratedDorks {
  linkedin?: string;
  twitter?: string;
  instagram?: string;
  github?: string;
  peerlist?: string;
  dribbble?: string;
  behance?: string;
  medium?: string;
  producthunt?: string;
  threads?: string;
  bluesky?: string;
}

export interface SearchStrategy {
  platforms: Platform[];
  reasoning: string;
}

export interface SerpResult {
  title: string;
  link: string;
  snippet: string;
  position: number;
  thumbnail?: string;
}

export interface ExtractedProfile {
  platform: Platform;
  profile_url: string;
  username: string;
  full_name: string;
  snippet: string;
  photo_url?: string;
}

export interface HunterEmailResult {
  email: string;
  score: number;
  domain: string;
  first_name: string;
  last_name: string;
}

export interface GeneratedEmail {
  subject: string;
  body: string;
}

export interface ProspectInfo {
  full_name: string | null;
  platform?: Platform;
  snippet: string | null;
  email?: string;
}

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
    supportsDeeplink: false,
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
    supportsDeeplink: true,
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
