-- ==============================================================================
-- Migration 006: Audio Email Settings
-- ==============================================================================

-- Add email_mode and selected_voice_id to user_info
ALTER TABLE user_info 
ADD COLUMN IF NOT EXISTS email_mode TEXT DEFAULT 'text' CHECK (email_mode IN ('text', 'audio')),
ADD COLUMN IF NOT EXISTS selected_voice_id TEXT DEFAULT 'JBFqnCBsd6RMkjVDRZzb';

-- Comment for clarity
COMMENT ON COLUMN user_info.email_mode IS 'text = normal emails, audio = voice note attachments';
COMMENT ON COLUMN user_info.selected_voice_id IS 'ElevenLabs voice ID for audio emails';
