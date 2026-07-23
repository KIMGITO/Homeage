-- ====================================================================
-- HOMAGE LOGISTICS: COMMUNICATION & NOTIFICATION SYSTEM MIGRATION
-- Migration 00002: Realtime messaging, notifications, FCM, presence
-- ====================================================================

-- Enable UUID extension if not already enabled
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- --------------------------------------------------------------------
-- 1. NOTIFICATION PREFERENCES TABLE
-- --------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.notification_preferences (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  master_enabled BOOLEAN NOT NULL DEFAULT true,
  messages_enabled BOOLEAN NOT NULL DEFAULT true,
  deliveries_enabled BOOLEAN NOT NULL DEFAULT true,
  wallet_enabled BOOLEAN NOT NULL DEFAULT true,
  bonuses_enabled BOOLEAN NOT NULL DEFAULT true,
  system_alerts_enabled BOOLEAN NOT NULL DEFAULT true,
  announcements_enabled BOOLEAN NOT NULL DEFAULT true,
  marketing_enabled BOOLEAN NOT NULL DEFAULT false,
  email_notifications BOOLEAN NOT NULL DEFAULT true,
  push_notifications BOOLEAN NOT NULL DEFAULT true,
  in_app_notifications BOOLEAN NOT NULL DEFAULT true,
  sound_enabled BOOLEAN NOT NULL DEFAULT true,
  vibration_enabled BOOLEAN NOT NULL DEFAULT true,
  quiet_hours_enabled BOOLEAN NOT NULL DEFAULT false,
  quiet_hours_start TIME DEFAULT '22:00:00',
  quiet_hours_end TIME DEFAULT '07:00:00',
  do_not_disturb BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- --------------------------------------------------------------------
-- 2. DEVICE TOKENS TABLE (FCM & Capacitor)
-- --------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.device_tokens (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  token TEXT NOT NULL,
  platform TEXT NOT NULL CHECK (platform IN ('ios', 'android', 'web')),
  device_model TEXT,
  os_version TEXT,
  app_version TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  last_used_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT unique_user_device_token UNIQUE (user_id, token)
);

CREATE INDEX IF NOT EXISTS idx_device_tokens_user ON public.device_tokens(user_id) WHERE is_active = true;

-- --------------------------------------------------------------------
-- 3. CONVERSATIONS TABLE
-- --------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.conversations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  type TEXT NOT NULL CHECK (type IN ('DIRECT', 'GROUP', 'DISPATCH_HUB')),
  title TEXT,
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  related_entity_type TEXT CHECK (related_entity_type IN ('DELIVERY', 'SHOP', 'RIDER', 'SYSTEM')),
  related_entity_id TEXT,
  last_message_at TIMESTAMPTZ DEFAULT NOW(),
  last_message_text TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_conversations_last_msg ON public.conversations(last_message_at DESC);

-- --------------------------------------------------------------------
-- 4. CONVERSATION MEMBERS TABLE
-- --------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.conversation_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id UUID NOT NULL REFERENCES public.conversations(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role TEXT NOT NULL DEFAULT 'MEMBER' CHECK (role IN ('MEMBER', 'ADMIN')),
  joined_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  last_read_at TIMESTAMPTZ DEFAULT NOW(),
  unread_count INT NOT NULL DEFAULT 0,
  muted BOOLEAN NOT NULL DEFAULT false,
  CONSTRAINT unique_conversation_member UNIQUE (conversation_id, user_id)
);

CREATE INDEX IF NOT EXISTS idx_conv_members_user ON public.conversation_members(user_id);
CREATE INDEX IF NOT EXISTS idx_conv_members_conv ON public.conversation_members(conversation_id);

-- --------------------------------------------------------------------
-- 5. MESSAGES TABLE
-- --------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id UUID NOT NULL REFERENCES public.conversations(id) ON DELETE CASCADE,
  sender_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  type TEXT NOT NULL DEFAULT 'TEXT' CHECK (type IN ('TEXT', 'IMAGE', 'DOCUMENT', 'SYSTEM', 'DELIVERY_UPDATE')),
  reply_to_message_id UUID REFERENCES public.messages(id) ON DELETE SET NULL,
  is_edited BOOLEAN NOT NULL DEFAULT false,
  is_deleted BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_messages_conv_created ON public.messages(conversation_id, created_at ASC);

-- --------------------------------------------------------------------
-- 6. MESSAGE ATTACHMENTS TABLE
-- --------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.message_attachments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  message_id UUID NOT NULL REFERENCES public.messages(id) ON DELETE CASCADE,
  file_name TEXT NOT NULL,
  file_url TEXT NOT NULL,
  file_type TEXT NOT NULL CHECK (file_type IN ('IMAGE', 'PDF', 'DOCUMENT', 'OTHER')),
  file_size INT NOT NULL DEFAULT 0,
  mime_type TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_message_attachments_msg ON public.message_attachments(message_id);

-- --------------------------------------------------------------------
-- 7. MESSAGE READS TABLE (Read Receipts)
-- --------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.message_reads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  message_id UUID NOT NULL REFERENCES public.messages(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  read_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT unique_message_user_read UNIQUE (message_id, user_id)
);

CREATE INDEX IF NOT EXISTS idx_message_reads_user ON public.message_reads(user_id);

-- --------------------------------------------------------------------
-- 8. NOTIFICATIONS TABLE
-- --------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  receiver_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  sender_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  icon TEXT DEFAULT 'bell',
  image_url TEXT,
  type TEXT NOT NULL DEFAULT 'SYSTEM' CHECK (
    type IN (
      'NEW_DELIVERY',
      'DELIVERY_ASSIGNED',
      'DELIVERY_COMPLETED',
      'DELIVERY_FAILED',
      'WALLET_UPDATED',
      'BONUS_AWARDED',
      'MESSAGE_RECEIVED',
      'ACCOUNT_APPROVED',
      'ACCOUNT_SUSPENDED',
      'SYSTEM_ALERT',
      'ANNOUNCEMENT'
    )
  ),
  priority TEXT NOT NULL DEFAULT 'NORMAL' CHECK (priority IN ('LOW', 'NORMAL', 'HIGH', 'URGENT')),
  deep_link TEXT,
  metadata JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  read_at TIMESTAMPTZ,
  archived_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_notifications_receiver ON public.notifications(receiver_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_notifications_unread ON public.notifications(receiver_id) WHERE read_at IS NULL;

-- --------------------------------------------------------------------
-- 9. USER PRESENCE TABLE
-- --------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.presence (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'OFFLINE' CHECK (status IN ('ONLINE', 'OFFLINE', 'AWAY', 'BUSY')),
  last_seen TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  "current_role" TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- --------------------------------------------------------------------
-- 10. TYPING STATUS TABLE
-- --------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.typing_status (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id UUID NOT NULL REFERENCES public.conversations(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  is_typing BOOLEAN NOT NULL DEFAULT false,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT unique_conversation_typing_user UNIQUE (conversation_id, user_id)
);

-- --------------------------------------------------------------------
-- 11. NOTIFICATION LOGS & QUEUE TABLES
-- --------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.notification_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notification_id UUID REFERENCES public.notifications(id) ON DELETE SET NULL,
  channel TEXT NOT NULL CHECK (channel IN ('IN_APP', 'PUSH', 'EMAIL', 'SMS')),
  status TEXT NOT NULL CHECK (status IN ('SENT', 'FAILED', 'QUEUED')),
  provider_response JSONB,
  error_message TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.notification_queue (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  type TEXT NOT NULL,
  payload JSONB NOT NULL DEFAULT '{}'::jsonb,
  status TEXT NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'PROCESSING', 'DELIVERED', 'FAILED')),
  attempts INT NOT NULL DEFAULT 0,
  scheduled_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- --------------------------------------------------------------------
-- 12. ROW LEVEL SECURITY (RLS) POLICIES
-- --------------------------------------------------------------------
ALTER TABLE public.notification_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.device_tokens ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.conversation_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.message_attachments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.message_reads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.presence ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.typing_status ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notification_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notification_queue ENABLE ROW LEVEL SECURITY;

-- Helper functions for RLS role checks
CREATE OR REPLACE FUNCTION public.get_current_user_role()
RETURNS TEXT AS $$
  SELECT role::text FROM public.profiles WHERE id = auth.uid();
$$ LANGUAGE sql STABLE SECURITY DEFINER;

-- Notifications RLS
CREATE POLICY "Users read own notifications"
  ON public.notifications FOR SELECT
  USING (receiver_id = auth.uid());

CREATE POLICY "Users update own notifications"
  ON public.notifications FOR UPDATE
  USING (receiver_id = auth.uid());

CREATE POLICY "Users delete own notifications"
  ON public.notifications FOR DELETE
  USING (receiver_id = auth.uid());

-- Preferences RLS
CREATE POLICY "Users access own notification preferences"
  ON public.notification_preferences FOR ALL
  USING (user_id = auth.uid());

-- Device Tokens RLS
CREATE POLICY "Users access own device tokens"
  ON public.device_tokens FOR ALL
  USING (user_id = auth.uid());

-- Conversations RLS
CREATE POLICY "Users access conversations they belong to"
  ON public.conversations FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.conversation_members cm
      WHERE cm.conversation_id = id AND cm.user_id = auth.uid()
    )
    OR public.get_current_user_role() = 'DISPATCHER'
  );

-- Conversation Members RLS
CREATE POLICY "Users access conversation members"
  ON public.conversation_members FOR SELECT
  USING (
    user_id = auth.uid()
    OR EXISTS (
      SELECT 1 FROM public.conversation_members cm
      WHERE cm.conversation_id = conversation_id AND cm.user_id = auth.uid()
    )
    OR public.get_current_user_role() = 'DISPATCHER'
  );

-- Messages RLS
CREATE POLICY "Users access messages in their conversations"
  ON public.messages FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.conversation_members cm
      WHERE cm.conversation_id = conversation_id AND cm.user_id = auth.uid()
    )
    OR public.get_current_user_role() = 'DISPATCHER'
  );

CREATE POLICY "Users send messages to their conversations"
  ON public.messages FOR INSERT
  WITH CHECK (
    sender_id = auth.uid()
    AND (
      EXISTS (
        SELECT 1 FROM public.conversation_members cm
        WHERE cm.conversation_id = conversation_id AND cm.user_id = auth.uid()
      )
      OR public.get_current_user_role() = 'DISPATCHER'
    )
  );

-- Presence RLS
CREATE POLICY "Everyone reads presence"
  ON public.presence FOR SELECT
  USING (true);

CREATE POLICY "Users update own presence"
  ON public.presence FOR ALL
  USING (user_id = auth.uid());

-- --------------------------------------------------------------------
-- 13. POSTGRESQL STORED PROCEDURES & FUNCTIONS
-- --------------------------------------------------------------------

-- Function: create_notification()
CREATE OR REPLACE FUNCTION public.create_notification(
  p_receiver_id UUID,
  p_sender_id UUID,
  p_title TEXT,
  p_body TEXT,
  p_type TEXT,
  p_icon TEXT DEFAULT 'bell',
  p_priority TEXT DEFAULT 'NORMAL',
  p_deep_link TEXT DEFAULT NULL,
  p_metadata JSONB DEFAULT '{}'::jsonb
)
RETURNS UUID AS $$
DECLARE
  v_notification_id UUID;
  v_prefs RECORD;
BEGIN
  -- Check user notification preferences
  SELECT * INTO v_prefs FROM public.notification_preferences WHERE user_id = p_receiver_id;
  
  IF v_prefs IS NOT NULL AND v_prefs.master_enabled = false THEN
    RETURN NULL;
  END IF;

  INSERT INTO public.notifications (
    receiver_id, sender_id, title, body, icon, type, priority, deep_link, metadata
  ) VALUES (
    p_receiver_id, p_sender_id, p_title, p_body, p_icon, p_type, p_priority, p_deep_link, p_metadata
  ) RETURNING id INTO v_notification_id;

  RETURN v_notification_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function: mark_notification_read()
CREATE OR REPLACE FUNCTION public.mark_notification_read(p_notification_id UUID, p_user_id UUID)
RETURNS BOOLEAN AS $$
BEGIN
  UPDATE public.notifications
  SET read_at = NOW()
  WHERE id = p_notification_id AND receiver_id = p_user_id;

  RETURN FOUND;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function: archive_notification()
CREATE OR REPLACE FUNCTION public.archive_notification(p_notification_id UUID, p_user_id UUID)
RETURNS BOOLEAN AS $$
BEGIN
  UPDATE public.notifications
  SET archived_at = NOW()
  WHERE id = p_notification_id AND receiver_id = p_user_id;

  RETURN FOUND;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function: register_device()
CREATE OR REPLACE FUNCTION public.register_device(
  p_user_id UUID,
  p_token TEXT,
  p_platform TEXT,
  p_device_model TEXT DEFAULT NULL,
  p_os_version TEXT DEFAULT NULL
)
RETURNS UUID AS $$
DECLARE
  v_id UUID;
BEGIN
  INSERT INTO public.device_tokens (user_id, token, platform, device_model, os_version, is_active, last_used_at)
  VALUES (p_user_id, p_token, p_platform, p_device_model, p_os_version, true, NOW())
  ON CONFLICT (user_id, token) 
  DO UPDATE SET is_active = true, last_used_at = NOW(), device_model = p_device_model, os_version = p_os_version
  RETURNING id INTO v_id;

  RETURN v_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function: update_presence()
CREATE OR REPLACE FUNCTION public.update_presence(
  p_user_id UUID,
  p_status TEXT,
  p_role TEXT DEFAULT NULL
)
RETURNS VOID AS $$
BEGIN
  INSERT INTO public.presence (user_id, status, last_seen, "current_role", updated_at)
  VALUES (p_user_id, p_status, NOW(), p_role, NOW())
  ON CONFLICT (user_id)
  DO UPDATE SET status = p_status, last_seen = NOW(), "current_role" = COALESCE(p_role, public.presence."current_role"), updated_at = NOW();
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function: start_typing()
CREATE OR REPLACE FUNCTION public.start_typing(p_conversation_id UUID, p_user_id UUID)
RETURNS VOID AS $$
BEGIN
  INSERT INTO public.typing_status (conversation_id, user_id, is_typing, updated_at)
  VALUES (p_conversation_id, p_user_id, true, NOW())
  ON CONFLICT (conversation_id, user_id)
  DO UPDATE SET is_typing = true, updated_at = NOW();
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function: stop_typing()
CREATE OR REPLACE FUNCTION public.stop_typing(p_conversation_id UUID, p_user_id UUID)
RETURNS VOID AS $$
BEGIN
  UPDATE public.typing_status
  SET is_typing = false, updated_at = NOW()
  WHERE conversation_id = p_conversation_id AND user_id = p_user_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function: send_message()
CREATE OR REPLACE FUNCTION public.send_message(
  p_conversation_id UUID,
  p_sender_id UUID,
  p_content TEXT,
  p_type TEXT DEFAULT 'TEXT',
  p_reply_to_id UUID DEFAULT NULL
)
RETURNS UUID AS $$
DECLARE
  v_message_id UUID;
BEGIN
  INSERT INTO public.messages (conversation_id, sender_id, content, type, reply_to_message_id)
  VALUES (p_conversation_id, p_sender_id, p_content, p_type, p_reply_to_id)
  RETURNING id INTO v_message_id;

  -- Update conversation last message preview
  UPDATE public.conversations
  SET last_message_at = NOW(),
      last_message_text = SUBSTRING(p_content FROM 1 FOR 100),
      updated_at = NOW()
  WHERE id = p_conversation_id;

  -- Increment unread count for other members
  UPDATE public.conversation_members
  SET unread_count = unread_count + 1
  WHERE conversation_id = p_conversation_id AND user_id != p_sender_id;

  RETURN v_message_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function: mark_message_read()
CREATE OR REPLACE FUNCTION public.mark_message_read(
  p_conversation_id UUID,
  p_user_id UUID,
  p_message_id UUID
)
RETURNS VOID AS $$
BEGIN
  INSERT INTO public.message_reads (message_id, user_id, read_at)
  VALUES (p_message_id, p_user_id, NOW())
  ON CONFLICT (message_id, user_id) DO NOTHING;

  -- Reset conversation member unread count
  UPDATE public.conversation_members
  SET unread_count = 0, last_read_at = NOW()
  WHERE conversation_id = p_conversation_id AND user_id = p_user_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- --------------------------------------------------------------------
-- 14. TRIGGERS
-- --------------------------------------------------------------------
-- Trigger function for updating updated_at timestamp
CREATE OR REPLACE FUNCTION public.trigger_set_timestamp()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE TRIGGER set_conversation_updated_at
  BEFORE UPDATE ON public.conversations
  FOR EACH ROW EXECUTE FUNCTION public.trigger_set_timestamp();

CREATE OR REPLACE TRIGGER set_message_updated_at
  BEFORE UPDATE ON public.messages
  FOR EACH ROW EXECUTE FUNCTION public.trigger_set_timestamp();

CREATE OR REPLACE TRIGGER set_prefs_updated_at
  BEFORE UPDATE ON public.notification_preferences
  FOR EACH ROW EXECUTE FUNCTION public.trigger_set_timestamp();
