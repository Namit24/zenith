-- ==============================================================================
-- Add photo_url to prospects table
-- ==============================================================================

ALTER TABLE prospects
ADD COLUMN IF NOT EXISTS photo_url TEXT;
