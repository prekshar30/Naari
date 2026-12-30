-- NAARI TARA Proactive Reminders, Preferences & Notification History Schema (Supabase PostgreSQL)
-- Links all records to the authenticated user (`user_id`) with RLS policies.

CREATE TABLE IF NOT EXISTS tara_notification_preferences (
  user_id TEXT PRIMARY KEY,
  opt_in BOOLEAN NOT NULL DEFAULT FALSE,
  pause_all BOOLEAN NOT NULL DEFAULT FALSE,
  lock_screen_privacy BOOLEAN NOT NULL DEFAULT TRUE,
  browser_push_enabled BOOLEAN NOT NULL DEFAULT FALSE,
  email_delivery_enabled BOOLEAN NOT NULL DEFAULT FALSE,
  email_address TEXT,
  quiet_hours_start TEXT NOT NULL DEFAULT '22:00',
  quiet_hours_end TEXT NOT NULL DEFAULT '07:30',
  max_per_day INTEGER NOT NULL DEFAULT 3 CHECK (max_per_day BETWEEN 1 AND 8),
  enabled_categories JSONB NOT NULL DEFAULT '{
    "daily_checkin": true,
    "period_symptom": true,
    "fitness": true,
    "nutrition_hydration": true,
    "health_reports": true,
    "weekly_wellness": true,
    "upcoming_cycle": true
  }'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS tara_scheduled_reminders (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  category TEXT NOT NULL CHECK (
    category IN (
      'daily_checkin',
      'period_symptom',
      'fitness',
      'nutrition_hydration',
      'health_reports',
      'weekly_wellness',
      'upcoming_cycle'
    )
  ),
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  target_page TEXT,
  action_tool TEXT,
  action_args JSONB DEFAULT '{}'::jsonb,
  due_at TIMESTAMPTZ NOT NULL,
  status TEXT NOT NULL DEFAULT 'scheduled' CHECK (
    status IN ('scheduled', 'dispatched', 'cancelled', 'failed')
  ),
  delivery_channels JSONB DEFAULT '[]'::jsonb,
  delivery_confirmed BOOLEAN NOT NULL DEFAULT FALSE,
  delivery_detail TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_tara_scheduled_user_due
  ON tara_scheduled_reminders (user_id, status, due_at);

CREATE TABLE IF NOT EXISTS tara_notification_history (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  reminder_id TEXT,
  category TEXT NOT NULL,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  lock_screen_preview TEXT NOT NULL DEFAULT 'Naari Companion: You have a gentle wellness check-in.',
  status TEXT NOT NULL CHECK (
    status IN ('unread', 'accepted', 'skipped', 'snoozed', 'delivered')
  ),
  user_action TEXT CHECK (user_action IN ('YES', 'NO', 'SKIP', 'LATER') OR user_action IS NULL),
  action_date TEXT NOT NULL,
  target_page TEXT,
  action_tool TEXT,
  action_args JSONB DEFAULT '{}'::jsonb,
  delivered_channels JSONB DEFAULT '[]'::jsonb,
  delivery_confirmed BOOLEAN NOT NULL DEFAULT FALSE,
  delivery_detail TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  responded_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_tara_history_user_date
  ON tara_notification_history (user_id, action_date, category);

-- Row Level Security (when using Supabase Auth JWT or user-scoped policies)
ALTER TABLE tara_notification_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE tara_scheduled_reminders ENABLE ROW LEVEL SECURITY;
ALTER TABLE tara_notification_history ENABLE ROW LEVEL SECURITY;

CREATE POLICY IF NOT EXISTS "Users manage own notification preferences"
  ON tara_notification_preferences FOR ALL
  USING (auth.uid()::text = user_id);

CREATE POLICY IF NOT EXISTS "Users manage own scheduled reminders"
  ON tara_scheduled_reminders FOR ALL
  USING (auth.uid()::text = user_id);

CREATE POLICY IF NOT EXISTS "Users view own notification history"
  ON tara_notification_history FOR ALL
  USING (auth.uid()::text = user_id);
