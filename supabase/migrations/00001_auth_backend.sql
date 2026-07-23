-- ====================================================================
-- HOMAGE LOGISTICS - COMPLETE AUTHENTICATION & USER BACKEND MIGRATION
-- Database: Supabase PostgreSQL
-- Version: 1.0.0
-- ====================================================================

-- Enable Required PostgreSQL Extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ====================================================================
-- 1. ENUMS
-- ====================================================================

DO $$ BEGIN
    CREATE TYPE user_role AS ENUM ('SHOP', 'RIDER', 'DISPATCHER');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE account_status AS ENUM (
        'PENDING_VERIFICATION',
        'APPROVED',
        'ACTIVE',
        'SUSPENDED',
        'REJECTED'
    );
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE otp_purpose AS ENUM (
        'REGISTRATION',
        'PASSWORD_RESET',
        'MFA',
        'PHONE_VERIFICATION'
    );
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE notification_status AS ENUM ('PENDING', 'DELIVERED', 'READ', 'FAILED');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE notification_channel AS ENUM ('EMAIL', 'PUSH', 'SMS');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE payment_model_enum AS ENUM ('COMMISSION', 'SALARY');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- ====================================================================
-- 2. TABLES
-- ====================================================================

-- --------------------------------------------------------------------
-- A. PROFILES (Extends auth.users)
-- --------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email VARCHAR(255) NOT NULL UNIQUE,
    phone VARCHAR(30) NOT NULL UNIQUE,
    full_name VARCHAR(150) NOT NULL,
    role user_role NOT NULL DEFAULT 'SHOP',
    account_status account_status NOT NULL DEFAULT 'ACTIVE',
    is_email_verified BOOLEAN NOT NULL DEFAULT FALSE,
    avatar_url TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT chk_email_format CHECK (email ~* '^[A-Za-z0-9._%-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,4}$'),
    CONSTRAINT chk_phone_format CHECK (length(phone) >= 10)
);

-- --------------------------------------------------------------------
-- B. SHOPS (Specific to SHOP role)
-- --------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.shops (
    id UUID PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
    business_name VARCHAR(200) NOT NULL,
    business_location TEXT NOT NULL,
    contact_person VARCHAR(150),
    tax_id VARCHAR(50),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- --------------------------------------------------------------------
-- C. RIDERS (Specific to RIDER role)
-- --------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.riders (
    id UUID PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
    vehicle VARCHAR(100) NOT NULL DEFAULT 'Motorbike',
    plate_number VARCHAR(30) NOT NULL UNIQUE,
    national_id VARCHAR(50) NOT NULL UNIQUE,
    emergency_contact VARCHAR(30) NOT NULL,
    payment_model payment_model_enum NOT NULL DEFAULT 'COMMISSION',
    commission_rate NUMERIC(5,2) DEFAULT 20.00 CHECK (commission_rate >= 0 AND commission_rate <= 100),
    base_salary NUMERIC(10,2) DEFAULT 0.00 CHECK (base_salary >= 0),
    is_on_duty BOOLEAN NOT NULL DEFAULT FALSE,
    cash_pouch_balance NUMERIC(12,2) NOT NULL DEFAULT 0.00,
    wallet_balance NUMERIC(12,2) NOT NULL DEFAULT 0.00,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- --------------------------------------------------------------------
-- D. DISPATCHERS (Specific to DISPATCHER role)
-- --------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.dispatchers (
    id UUID PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
    staff_number VARCHAR(50) NOT NULL UNIQUE,
    position VARCHAR(100) NOT NULL DEFAULT 'Senior Dispatcher',
    department VARCHAR(100) NOT NULL DEFAULT 'Central Logistics Control',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- --------------------------------------------------------------------
-- E. OTP CODES
-- --------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.otp_codes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) NOT NULL,
    phone VARCHAR(30),
    code VARCHAR(10) NOT NULL,
    purpose otp_purpose NOT NULL DEFAULT 'REGISTRATION',
    expires_at TIMESTAMPTZ NOT NULL,
    is_used BOOLEAN NOT NULL DEFAULT FALSE,
    attempts INT NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT chk_otp_attempts CHECK (attempts <= 5)
);

-- --------------------------------------------------------------------
-- F. USER SESSIONS
-- --------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.user_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    ip_address VARCHAR(45),
    user_agent TEXT,
    last_active_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- --------------------------------------------------------------------
-- G. AUDIT LOGS
-- --------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    action VARCHAR(100) NOT NULL,
    entity_type VARCHAR(100) NOT NULL,
    entity_id VARCHAR(100),
    details JSONB NOT NULL DEFAULT '{}'::jsonb,
    ip_address VARCHAR(45),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- --------------------------------------------------------------------
-- H. NOTIFICATION TOKENS
-- --------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.notification_tokens (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    fcm_token TEXT NOT NULL UNIQUE,
    device_type VARCHAR(50) NOT NULL DEFAULT 'MOBILE',
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- --------------------------------------------------------------------
-- I. USER PREFERENCES
-- --------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.user_preferences (
    id UUID PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
    push_enabled BOOLEAN NOT NULL DEFAULT TRUE,
    email_enabled BOOLEAN NOT NULL DEFAULT TRUE,
    sms_enabled BOOLEAN NOT NULL DEFAULT FALSE,
    theme VARCHAR(20) NOT NULL DEFAULT 'system',
    language VARCHAR(10) NOT NULL DEFAULT 'en',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- --------------------------------------------------------------------
-- J. EMAIL LOGS
-- --------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.email_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    recipient_email VARCHAR(255) NOT NULL,
    subject VARCHAR(255) NOT NULL,
    template_name VARCHAR(100) NOT NULL,
    status notification_status NOT NULL DEFAULT 'PENDING',
    error_message TEXT,
    smtp_provider VARCHAR(50) NOT NULL DEFAULT 'Resend',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ====================================================================
-- 3. INDEXES
-- ====================================================================

CREATE INDEX IF NOT EXISTS idx_profiles_role ON public.profiles(role);
CREATE INDEX IF NOT EXISTS idx_profiles_status ON public.profiles(account_status);
CREATE INDEX IF NOT EXISTS idx_profiles_email ON public.profiles(email);
CREATE INDEX IF NOT EXISTS idx_profiles_phone ON public.profiles(phone);

CREATE INDEX IF NOT EXISTS idx_otp_codes_email_purpose ON public.otp_codes(email, purpose);
CREATE INDEX IF NOT EXISTS idx_otp_codes_expires_at ON public.otp_codes(expires_at);

CREATE INDEX IF NOT EXISTS idx_user_sessions_user_id ON public.user_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_user_id ON public.audit_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_action ON public.audit_logs(action);

CREATE INDEX IF NOT EXISTS idx_notification_tokens_user ON public.notification_tokens(user_id);
CREATE INDEX IF NOT EXISTS idx_email_logs_recipient ON public.email_logs(recipient_email);

-- ====================================================================
-- 4. ROW-LEVEL SECURITY (RLS) POLICIES
-- ====================================================================

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.shops ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.riders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.dispatchers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.otp_codes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notification_tokens ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.email_logs ENABLE ROW LEVEL SECURITY;

-- --------------------------------------------------------------------
-- Helper Security Function: Check if auth user is a DISPATCHER
-- --------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.is_dispatcher()
RETURNS BOOLEAN AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1 FROM public.profiles
        WHERE id = auth.uid() AND role = 'DISPATCHER' AND account_status = 'ACTIVE'
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- PROFILES POLICIES
DROP POLICY IF EXISTS "Profiles view self or dispatcher" ON public.profiles;
CREATE POLICY "Profiles view self or dispatcher" ON public.profiles
    FOR SELECT USING (auth.uid() = id OR public.is_dispatcher());

DROP POLICY IF EXISTS "Profiles update self or dispatcher" ON public.profiles;
CREATE POLICY "Profiles update self or dispatcher" ON public.profiles
    FOR UPDATE USING (auth.uid() = id OR public.is_dispatcher());

-- SHOPS POLICIES
DROP POLICY IF EXISTS "Shops view self or dispatcher" ON public.shops;
CREATE POLICY "Shops view self or dispatcher" ON public.shops
    FOR SELECT USING (auth.uid() = id OR public.is_dispatcher());

DROP POLICY IF EXISTS "Shops update self" ON public.shops;
CREATE POLICY "Shops update self" ON public.shops
    FOR UPDATE USING (auth.uid() = id OR public.is_dispatcher());

-- RIDERS POLICIES
DROP POLICY IF EXISTS "Riders view self or dispatcher" ON public.riders;
CREATE POLICY "Riders view self or dispatcher" ON public.riders
    FOR SELECT USING (auth.uid() = id OR public.is_dispatcher());

DROP POLICY IF EXISTS "Riders update self or dispatcher" ON public.riders;
CREATE POLICY "Riders update self or dispatcher" ON public.riders
    FOR UPDATE USING (auth.uid() = id OR public.is_dispatcher());

-- DISPATCHERS POLICIES
DROP POLICY IF EXISTS "Dispatchers view self or dispatcher" ON public.dispatchers;
CREATE POLICY "Dispatchers view self or dispatcher" ON public.dispatchers
    FOR SELECT USING (auth.uid() = id OR public.is_dispatcher());

-- AUDIT LOGS POLICIES
DROP POLICY IF EXISTS "Audit logs view dispatcher only" ON public.audit_logs;
CREATE POLICY "Audit logs view dispatcher only" ON public.audit_logs
    FOR SELECT USING (public.is_dispatcher());

-- USER PREFERENCES POLICIES
DROP POLICY IF EXISTS "Preferences view & update self" ON public.user_preferences;
CREATE POLICY "Preferences view & update self" ON public.user_preferences
    FOR ALL USING (auth.uid() = id);

-- ====================================================================
-- 5. POSTGRESQL FUNCTIONS
-- ====================================================================

-- --------------------------------------------------------------------
-- Function 1: create_profile()
-- Auto-called when auth.users receives a new user
-- --------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.create_profile()
RETURNS TRIGGER AS $$
DECLARE
    v_role user_role;
    v_full_name TEXT;
    v_phone TEXT;
    v_status account_status;
BEGIN
    v_role := COALESCE((NEW.raw_user_meta_data->>'role')::user_role, 'SHOP');
    v_full_name := COALESCE(NEW.raw_user_meta_data->>'full_name', 'Homage User');
    v_phone := COALESCE(NEW.raw_user_meta_data->>'phone', '+254700000000');
    
    -- Riders require manual dispatcher approval
    IF v_role = 'RIDER' THEN
        v_status := 'PENDING_VERIFICATION';
    ELSE
        v_status := 'ACTIVE';
    END IF;

    INSERT INTO public.profiles (
        id,
        email,
        phone,
        full_name,
        role,
        account_status,
        is_email_verified
    ) VALUES (
        NEW.id,
        NEW.email,
        v_phone,
        v_full_name,
        v_role,
        v_status,
        FALSE
    );

    -- Create default user preferences
    INSERT INTO public.user_preferences (id) VALUES (NEW.id);

    -- Log action in audit table
    INSERT INTO public.audit_logs (user_id, action, entity_type, entity_id, details)
    VALUES (NEW.id, 'USER_REGISTERED', 'PROFILES', NEW.id::text, jsonb_build_object('role', v_role, 'status', v_status));

    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- --------------------------------------------------------------------
-- Function 2: generate_otp()
-- Generates a 6-digit numeric OTP code for email/phone verification
-- --------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.generate_otp(
    p_email TEXT,
    p_phone TEXT,
    p_purpose otp_purpose DEFAULT 'REGISTRATION'
)
RETURNS TABLE(otp_code TEXT, expires_at TIMESTAMPTZ) AS $$
DECLARE
    v_code TEXT;
    v_expires TIMESTAMPTZ;
BEGIN
    -- Expire previous unverified codes for this email and purpose
    UPDATE public.otp_codes
    SET is_used = TRUE
    WHERE email = p_email AND purpose = p_purpose AND is_used = FALSE;

    -- Generate random 6-digit string
    v_code := lpad(floor(random() * 900000 + 100000)::text, 6, '0');
    v_expires := NOW() + INTERVAL '10 minutes';

    INSERT INTO public.otp_codes (email, phone, code, purpose, expires_at)
    VALUES (p_email, p_phone, v_code, p_purpose, v_expires);

    RETURN QUERY SELECT v_code, v_expires;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- --------------------------------------------------------------------
-- Function 3: verify_otp()
-- Verifies the code and returns true if valid
-- --------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.verify_otp(
    p_email TEXT,
    p_code TEXT,
    p_purpose otp_purpose DEFAULT 'REGISTRATION'
)
RETURNS BOOLEAN AS $$
DECLARE
    v_otp_rec RECORD;
BEGIN
    SELECT * INTO v_otp_rec
    FROM public.otp_codes
    WHERE email = p_email
      AND purpose = p_purpose
      AND is_used = FALSE
      AND expires_at > NOW()
    ORDER BY created_at DESC
    LIMIT 1;

    IF NOT FOUND THEN
        RETURN FALSE;
    END IF;

    IF v_otp_rec.attempts >= 5 THEN
        UPDATE public.otp_codes SET is_used = TRUE WHERE id = v_otp_rec.id;
        RETURN FALSE;
    END IF;

    IF v_otp_rec.code = p_code THEN
        -- Mark as used
        UPDATE public.otp_codes SET is_used = TRUE WHERE id = v_otp_rec.id;
        
        -- If registration/email verification, update profile flag
        IF p_purpose = 'REGISTRATION' THEN
            UPDATE public.profiles SET is_email_verified = TRUE WHERE email = p_email;
        END IF;

        RETURN TRUE;
    ELSE
        -- Increment attempt count
        UPDATE public.otp_codes SET attempts = attempts + 1 WHERE id = v_otp_rec.id;
        RETURN FALSE;
    END IF;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- --------------------------------------------------------------------
-- Function 4: expire_otp()
-- Explicitly invalidates stale OTP codes
-- --------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.expire_otp(p_email TEXT, p_purpose otp_purpose)
RETURNS VOID AS $$
BEGIN
    UPDATE public.otp_codes
    SET is_used = TRUE, updated_at = NOW()
    WHERE email = p_email AND purpose = p_purpose AND is_used = FALSE;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- --------------------------------------------------------------------
-- Function 5: approve_rider()
-- Dispatcher approval for pending riders
-- --------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.approve_rider(
    p_rider_id UUID,
    p_dispatcher_id UUID
)
RETURNS BOOLEAN AS $$
BEGIN
    -- Ensure actor is active dispatcher
    IF NOT EXISTS (SELECT 1 FROM public.profiles WHERE id = p_dispatcher_id AND role = 'DISPATCHER' AND account_status = 'ACTIVE') THEN
        RAISE EXCEPTION 'Unauthorized: Only active Dispatchers can approve riders.';
    END IF;

    UPDATE public.profiles
    SET account_status = 'APPROVED', updated_at = NOW()
    WHERE id = p_rider_id AND role = 'RIDER';

    INSERT INTO public.audit_logs (user_id, action, entity_type, entity_id, details)
    VALUES (p_dispatcher_id, 'RIDER_APPROVED', 'RIDERS', p_rider_id::text, jsonb_build_object('approved_by', p_dispatcher_id));

    RETURN TRUE;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- --------------------------------------------------------------------
-- Function 6: suspend_user()
-- --------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.suspend_user(
    p_target_id UUID,
    p_dispatcher_id UUID,
    p_reason TEXT DEFAULT 'Account suspended by dispatcher'
)
RETURNS BOOLEAN AS $$
BEGIN
    UPDATE public.profiles
    SET account_status = 'SUSPENDED', updated_at = NOW()
    WHERE id = p_target_id;

    INSERT INTO public.audit_logs (user_id, action, entity_type, entity_id, details)
    VALUES (p_dispatcher_id, 'USER_SUSPENDED', 'PROFILES', p_target_id::text, jsonb_build_object('reason', p_reason));

    RETURN TRUE;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- --------------------------------------------------------------------
-- Function 7: activate_user()
-- --------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.activate_user(
    p_target_id UUID,
    p_dispatcher_id UUID
)
RETURNS BOOLEAN AS $$
BEGIN
    UPDATE public.profiles
    SET account_status = 'ACTIVE', updated_at = NOW()
    WHERE id = p_target_id;

    INSERT INTO public.audit_logs (user_id, action, entity_type, entity_id, details)
    VALUES (p_dispatcher_id, 'USER_ACTIVATED', 'PROFILES', p_target_id::text, jsonb_build_object('activated_by', p_dispatcher_id));

    RETURN TRUE;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- --------------------------------------------------------------------
-- Function 8: log_activity()
-- --------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.log_activity(
    p_user_id UUID,
    p_action TEXT,
    p_entity_type TEXT,
    p_entity_id TEXT,
    p_details JSONB DEFAULT '{}'::jsonb,
    p_ip_address TEXT DEFAULT NULL
)
RETURNS UUID AS $$
DECLARE
    v_log_id UUID;
BEGIN
    INSERT INTO public.audit_logs (user_id, action, entity_type, entity_id, details, ip_address)
    VALUES (p_user_id, p_action, p_entity_type, p_entity_id, p_details, p_ip_address)
    RETURNING id INTO v_log_id;

    RETURN v_log_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- --------------------------------------------------------------------
-- Function 9: send_notification_record()
-- --------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.send_notification_record(
    p_recipient_email TEXT,
    p_subject TEXT,
    p_template_name TEXT,
    p_provider TEXT DEFAULT 'Resend'
)
RETURNS UUID AS $$
DECLARE
    v_id UUID;
BEGIN
    INSERT INTO public.email_logs (recipient_email, subject, template_name, status, smtp_provider)
    VALUES (p_recipient_email, p_subject, p_template_name, 'PENDING', p_provider)
    RETURNING id INTO v_id;

    RETURN v_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ====================================================================
-- 6. TRIGGERS
-- ====================================================================

-- Trigger to auto-create profile on new user signup
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.create_profile();

-- Generic function for updated_at timestamps
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply updated_at triggers
DROP TRIGGER IF EXISTS trg_profiles_updated_at ON public.profiles;
CREATE TRIGGER trg_profiles_updated_at BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_shops_updated_at ON public.shops;
CREATE TRIGGER trg_shops_updated_at BEFORE UPDATE ON public.shops FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_riders_updated_at ON public.riders;
CREATE TRIGGER trg_riders_updated_at BEFORE UPDATE ON public.riders FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_dispatchers_updated_at ON public.dispatchers;
CREATE TRIGGER trg_dispatchers_updated_at BEFORE UPDATE ON public.dispatchers FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
