-- Update campaigns status check to include new orchestration steps
ALTER TABLE campaigns DROP CONSTRAINT IF EXISTS campaigns_status_check;

ALTER TABLE campaigns 
ADD CONSTRAINT campaigns_status_check 
CHECK (status IN ('pending', 'planning', 'searching', 'enriching', 'completed', 'failed'));
