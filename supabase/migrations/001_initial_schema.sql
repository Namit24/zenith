-- Zenith Catalyst: Initial Schema
-- Run this in Supabase SQL Editor to set up tables

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Campaigns (high-level goals)
CREATE TABLE campaigns (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    goal TEXT NOT NULL,
    status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'running', 'paused', 'completed', 'failed')),
    target_count INT DEFAULT 10,
    success_count INT DEFAULT 0,
    platform TEXT DEFAULT 'twitter' CHECK (platform IN ('twitter', 'linkedin', 'email')),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Prospects found/targeted
CREATE TABLE prospects (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    campaign_id UUID REFERENCES campaigns(id) ON DELETE CASCADE,
    platform TEXT NOT NULL CHECK (platform IN ('twitter', 'linkedin', 'email')),
    platform_id TEXT, -- username or profile URL
    name TEXT,
    headline TEXT,
    status TEXT DEFAULT 'discovered' CHECK (status IN ('discovered', 'filtered', 'queued', 'contacted', 'replied', 'converted')),
    filter_reason TEXT, -- why skipped (if filtered)
    profile_data JSONB DEFAULT '{}', -- raw scraped data
    score INT, -- prospect quality score (0-100)
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Messages sent
CREATE TABLE messages (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    prospect_id UUID REFERENCES prospects(id) ON DELETE CASCADE,
    content TEXT NOT NULL,
    sent_at TIMESTAMPTZ,
    status TEXT DEFAULT 'drafted' CHECK (status IN ('drafted', 'queued', 'sent', 'delivered', 'read', 'replied')),
    reply_content TEXT,
    replied_at TIMESTAMPTZ,
    message_type TEXT DEFAULT 'dm' CHECK (message_type IN ('dm', 'connection_note', 'email', 'inmail'))
);

-- Action log (full audit trail)
CREATE TABLE action_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    campaign_id UUID REFERENCES campaigns(id) ON DELETE CASCADE,
    action_type TEXT NOT NULL CHECK (action_type IN ('navigate', 'click', 'type', 'screenshot', 'llm_call', 'error')),
    details JSONB DEFAULT '{}',
    screenshot_url TEXT,
    duration_ms INT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for common queries
CREATE INDEX idx_campaigns_user ON campaigns(user_id);
CREATE INDEX idx_campaigns_status ON campaigns(status);
CREATE INDEX idx_prospects_campaign ON prospects(campaign_id);
CREATE INDEX idx_prospects_status ON prospects(status);
CREATE INDEX idx_messages_prospect ON messages(prospect_id);
CREATE INDEX idx_action_logs_campaign ON action_logs(campaign_id);
CREATE INDEX idx_action_logs_created ON action_logs(created_at DESC);

-- RLS Policies
ALTER TABLE campaigns ENABLE ROW LEVEL SECURITY;
ALTER TABLE prospects ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE action_logs ENABLE ROW LEVEL SECURITY;

-- Users can only see their own campaigns
CREATE POLICY "Users can view own campaigns" ON campaigns
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own campaigns" ON campaigns
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own campaigns" ON campaigns
    FOR UPDATE USING (auth.uid() = user_id);

-- Prospects/messages/logs follow campaign access
CREATE POLICY "Users can view prospects for own campaigns" ON prospects
    FOR SELECT USING (
        campaign_id IN (SELECT id FROM campaigns WHERE user_id = auth.uid())
    );

CREATE POLICY "Users can view messages for own campaigns" ON messages
    FOR SELECT USING (
        prospect_id IN (
            SELECT p.id FROM prospects p
            JOIN campaigns c ON p.campaign_id = c.id
            WHERE c.user_id = auth.uid()
        )
    );

CREATE POLICY "Users can view action logs for own campaigns" ON action_logs
    FOR SELECT USING (
        campaign_id IN (SELECT id FROM campaigns WHERE user_id = auth.uid())
    );

-- Updated_at trigger
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER campaigns_updated_at
    BEFORE UPDATE ON campaigns
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();
