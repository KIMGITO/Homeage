-- ====================================================================
-- HOMAGE LOGISTICS: PUBLIC REFERENCE NUMBERS STANDARDIZATION
-- Migration 00005: Public Reference Columns & Auto-Generator Triggers
-- Standard Format: PREFIX-XXXXX (where XXXXX is 5 uppercase alphanumeric chars)
-- ====================================================================

-- 1. Helper function to generate 5-character alphanumeric reference code
CREATE OR REPLACE FUNCTION public.generate_public_reference(prefix TEXT)
RETURNS TEXT AS $$
DECLARE
  chars TEXT := '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  result TEXT := '';
  i INT;
BEGIN
  result := upper(prefix) || '-';
  FOR i IN 1..5 LOOP
    result := result || substr(chars, floor(random() * length(chars) + 1)::int, 1);
  END LOOP;
  RETURN result;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 2. Trigger function to populate public_reference before insert
CREATE OR REPLACE FUNCTION public.set_public_reference_trigger()
RETURNS TRIGGER AS $$
DECLARE
  pref TEXT;
  candidate TEXT;
  attempts INT := 0;
BEGIN
  IF NEW.public_reference IS NULL OR NEW.public_reference = '' THEN
    pref := COALESCE(TG_ARGV[0], 'REF');
    LOOP
      candidate := public.generate_public_reference(pref);
      NEW.public_reference := candidate;
      attempts := attempts + 1;
      EXIT WHEN attempts > 50; -- Prevent infinite loops
    END LOOP;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 3. Add public_reference column to core tables if not existing
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS public_reference VARCHAR(20) UNIQUE;
ALTER TABLE public.shops ADD COLUMN IF NOT EXISTS public_reference VARCHAR(20) UNIQUE;
ALTER TABLE public.riders ADD COLUMN IF NOT EXISTS public_reference VARCHAR(20) UNIQUE;
ALTER TABLE public.conversations ADD COLUMN IF NOT EXISTS public_reference VARCHAR(20) UNIQUE;
ALTER TABLE public.messages ADD COLUMN IF NOT EXISTS public_reference VARCHAR(20) UNIQUE;
ALTER TABLE public.notifications ADD COLUMN IF NOT EXISTS public_reference VARCHAR(20) UNIQUE;

-- Create triggers for automatic reference generation
DROP TRIGGER IF EXISTS trg_profiles_public_ref ON public.profiles;
CREATE TRIGGER trg_profiles_public_ref
  BEFORE INSERT ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.set_public_reference_trigger('USR');

DROP TRIGGER IF EXISTS trg_shops_public_ref ON public.shops;
CREATE TRIGGER trg_shops_public_ref
  BEFORE INSERT ON public.shops
  FOR EACH ROW EXECUTE FUNCTION public.set_public_reference_trigger('SHP');

DROP TRIGGER IF EXISTS trg_riders_public_ref ON public.riders;
CREATE TRIGGER trg_riders_public_ref
  BEFORE INSERT ON public.riders
  FOR EACH ROW EXECUTE FUNCTION public.set_public_reference_trigger('RDR');

DROP TRIGGER IF EXISTS trg_conversations_public_ref ON public.conversations;
CREATE TRIGGER trg_conversations_public_ref
  BEFORE INSERT ON public.conversations
  FOR EACH ROW EXECUTE FUNCTION public.set_public_reference_trigger('CNV');

DROP TRIGGER IF EXISTS trg_messages_public_ref ON public.messages;
CREATE TRIGGER trg_messages_public_ref
  BEFORE INSERT ON public.messages
  FOR EACH ROW EXECUTE FUNCTION public.set_public_reference_trigger('MSG');

DROP TRIGGER IF EXISTS trg_notifications_public_ref ON public.notifications;
CREATE TRIGGER trg_notifications_public_ref
  BEFORE INSERT ON public.notifications
  FOR EACH ROW EXECUTE FUNCTION public.set_public_reference_trigger('NTF');
