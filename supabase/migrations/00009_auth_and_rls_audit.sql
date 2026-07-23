-- ====================================================================
-- HOMAGE LOGISTICS - ROW LEVEL SECURITY (RLS) AUDIT & ENFORCEMENT
-- Database: Supabase PostgreSQL
-- Version: 1.0.8
-- ====================================================================

-- 1. Ensure RLS is Enabled on Every Core Table
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.shops ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.riders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.dispatchers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.otp_codes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.email_logs ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.presence ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.device_tokens ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.locations ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.calls ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.call_participants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.call_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.call_signalling ENABLE ROW LEVEL SECURITY;

-- 2. Audit & Add Missing RLS Policies for Specific Roles

-- Profiles: Allow Public/Anonymous lookup of public reference profiles if needed or strict authenticated
DROP POLICY IF EXISTS "Public check profile existence" ON public.profiles;
CREATE POLICY "Public check profile existence" ON public.profiles
    FOR SELECT TO anon
    USING (account_status = 'ACTIVE');

-- Locations: Allow Public lookup of locations for landing page / pricing estimates
DROP POLICY IF EXISTS "Public view active locations" ON public.locations;
CREATE POLICY "Public view active locations" ON public.locations
    FOR SELECT TO anon, authenticated
    USING (is_active = TRUE);

DROP POLICY IF EXISTS "Dispatchers manage locations" ON public.locations;
CREATE POLICY "Dispatchers manage locations" ON public.locations
    FOR ALL TO authenticated
    USING (public.is_dispatcher());
