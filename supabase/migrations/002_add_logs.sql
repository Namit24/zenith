-- Add logs column to campaigns for AI thought streaming
ALTER TABLE campaigns 
ADD COLUMN IF NOT EXISTS logs JSONB DEFAULT '[]'::jsonb;
