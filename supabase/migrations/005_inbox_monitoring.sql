-- ==============================================================================
-- Inbox Monitoring & Follow-up Automation
-- ==============================================================================

-- Sent Emails - Track all emails sent to prospects for reply monitoring
CREATE TABLE IF NOT EXISTS sent_emails (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  prospect_id UUID NOT NULL REFERENCES prospects(id) ON DELETE CASCADE,
  
  -- Gmail tracking IDs
  gmail_message_id TEXT NOT NULL,
  gmail_thread_id TEXT NOT NULL,
  
  -- Email type (initial, followup_1, followup_2)
  email_type TEXT NOT NULL DEFAULT 'initial' CHECK (email_type IN ('initial', 'followup_1', 'followup_2')),
  
  -- Email content (stored for follow-up context)
  subject TEXT NOT NULL,
  body TEXT NOT NULL,
  
  -- Timestamps
  sent_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  replied_at TIMESTAMPTZ, -- NULL until prospect replies
  followup_due_at TIMESTAMPTZ, -- When follow-up should be sent (NULL if no more followups)
  
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Notifications - Persist user notifications for in-app display
CREATE TABLE IF NOT EXISTS notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  
  -- Notification type
  type TEXT NOT NULL CHECK (type IN ('reply_received', 'followup_sent', 'followup_reminder')),
  
  -- Content
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  
  -- Related entities (optional)
  prospect_id UUID REFERENCES prospects(id) ON DELETE SET NULL,
  campaign_id UUID REFERENCES campaigns(id) ON DELETE SET NULL,
  
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE sent_emails ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Users can CRUD their own sent_emails" ON sent_emails
  FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users can CRUD their own notifications" ON notifications
  FOR ALL USING (auth.uid() = user_id);

-- Indexes for efficient querying
CREATE INDEX IF NOT EXISTS idx_sent_emails_user_id ON sent_emails(user_id);
CREATE INDEX IF NOT EXISTS idx_sent_emails_prospect_id ON sent_emails(prospect_id);
CREATE INDEX IF NOT EXISTS idx_sent_emails_gmail_thread_id ON sent_emails(gmail_thread_id);
CREATE INDEX IF NOT EXISTS idx_sent_emails_followup_due ON sent_emails(followup_due_at) 
  WHERE replied_at IS NULL AND followup_due_at IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_created_at ON notifications(created_at DESC);
