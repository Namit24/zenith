-- Add new platforms to prospects table constraint
-- Run this to allow dribbble, behance, medium, producthunt, threads, bluesky

ALTER TABLE prospects DROP CONSTRAINT IF EXISTS prospects_platform_check;
ALTER TABLE prospects ADD CONSTRAINT prospects_platform_check 
  CHECK (platform IN ('linkedin', 'twitter', 'instagram', 'github', 'peerlist', 'dribbble', 'behance', 'medium', 'producthunt', 'threads', 'bluesky'));
