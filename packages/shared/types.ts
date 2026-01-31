/**
 * Shared TypeScript types for the Zenith Catalyst monorepo.
 * Used by both frontend and can be referenced in API contracts.
 */

export type CampaignStatus = 'pending' | 'running' | 'paused' | 'completed' | 'failed';
export type Platform = 'twitter' | 'linkedin' | 'email';
export type ProspectStatus = 'discovered' | 'filtered' | 'queued' | 'contacted' | 'replied' | 'converted';
export type MessageStatus = 'drafted' | 'queued' | 'sent' | 'delivered' | 'read' | 'replied';

export interface Campaign {
    id: string;
    user_id: string;
    goal: string;
    status: CampaignStatus;
    target_count: number;
    success_count: number;
    platform: Platform;
    created_at: string;
    updated_at: string;
}

export interface Prospect {
    id: string;
    campaign_id: string;
    platform: Platform;
    platform_id: string | null;
    name: string | null;
    headline: string | null;
    status: ProspectStatus;
    filter_reason: string | null;
    profile_data: Record<string, unknown>;
    score: number | null;
    created_at: string;
}

export interface Message {
    id: string;
    prospect_id: string;
    content: string;
    sent_at: string | null;
    status: MessageStatus;
    reply_content: string | null;
    replied_at: string | null;
    message_type: 'dm' | 'connection_note' | 'email' | 'inmail';
}

export interface ActionLog {
    id: string;
    campaign_id: string;
    action_type: string;
    details: Record<string, unknown>;
    screenshot_url: string | null;
    duration_ms: number | null;
    created_at: string;
}

// Agent stream event types
export type ThoughtType = 'thinking' | 'action' | 'result' | 'error' | 'heartbeat';

export interface AgentThought {
    type: ThoughtType;
    content: string;
    timestamp: string;
}

export interface AgentStatus {
    campaign_id: string;
    status: 'idle' | 'running' | 'paused' | 'completed' | 'failed';
    current_task: string | null;
    progress: number;
}
