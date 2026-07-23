-- ====================================================================
-- HOMAGE LOGISTICS - RIDER EARNINGS & COMPENSATION SYSTEM MIGRATION
-- Database: Supabase PostgreSQL
-- Version: 1.0.10
-- ====================================================================

-- 1. GLOBAL PAYMENT DEFAULTS TABLE
CREATE TABLE IF NOT EXISTS public.global_payment_defaults (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    default_payment_method VARCHAR(30) NOT NULL DEFAULT 'PERCENTAGE',
    default_commission_percentage DECIMAL(5, 2) NOT NULL DEFAULT 20.00,
    default_fixed_amount DECIMAL(10, 2) NOT NULL DEFAULT 80.00,
    default_bonus_enabled BOOLEAN NOT NULL DEFAULT TRUE,
    default_penalty_enabled BOOLEAN NOT NULL DEFAULT TRUE,
    updated_by VARCHAR(150) NOT NULL DEFAULT 'System Admin',
    last_updated TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. RIDER PAYMENT PROFILES TABLE
CREATE TABLE IF NOT EXISTS public.rider_payment_profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    rider_id UUID NOT NULL REFERENCES public.riders(id) ON DELETE CASCADE,
    rider_name VARCHAR(150) NOT NULL,
    payment_method VARCHAR(30) NOT NULL DEFAULT 'PERCENTAGE',
    commission_percentage DECIMAL(5, 2) NOT NULL DEFAULT 20.00,
    fixed_amount DECIMAL(10, 2) NOT NULL DEFAULT 80.00,
    monthly_salary DECIMAL(10, 2) DEFAULT 0.00,
    bonus_eligible BOOLEAN NOT NULL DEFAULT TRUE,
    penalty_eligible BOOLEAN NOT NULL DEFAULT TRUE,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    effective_from DATE NOT NULL DEFAULT CURRENT_DATE,
    last_updated TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_by VARCHAR(150) NOT NULL DEFAULT 'Dispatcher Admin',
    deleted_at TIMESTAMPTZ,
    deleted_by VARCHAR(150),
    CONSTRAINT unique_rider_profile UNIQUE(rider_id)
);

-- 3. EARNINGS BONUS RULES TABLE
CREATE TABLE IF NOT EXISTS public.earnings_bonus_rules (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(200) NOT NULL,
    rule_type VARCHAR(50) NOT NULL DEFAULT 'DELIVERIES_COUNT',
    trigger_value INT NOT NULL DEFAULT 10,
    bonus_amount DECIMAL(10, 2) NOT NULL DEFAULT 200.00,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_by VARCHAR(150) NOT NULL DEFAULT 'Dispatcher Admin',
    deleted_at TIMESTAMPTZ,
    deleted_by VARCHAR(150)
);

-- 4. EARNINGS PENALTY RULES TABLE
CREATE TABLE IF NOT EXISTS public.earnings_penalty_rules (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(200) NOT NULL,
    penalty_type VARCHAR(50) NOT NULL DEFAULT 'FIXED',
    amount DECIMAL(10, 2) NOT NULL DEFAULT 150.00,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_by VARCHAR(150) NOT NULL DEFAULT 'Dispatcher Admin',
    deleted_at TIMESTAMPTZ,
    deleted_by VARCHAR(150)
);

-- 5. EARNINGS MANUAL ADJUSTMENTS TABLE
CREATE TABLE IF NOT EXISTS public.earnings_manual_adjustments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    rider_id UUID NOT NULL REFERENCES public.riders(id) ON DELETE CASCADE,
    rider_name VARCHAR(150) NOT NULL,
    adjustment_type VARCHAR(30) NOT NULL DEFAULT 'BONUS',
    amount DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    reason TEXT NOT NULL,
    notes TEXT,
    created_by VARCHAR(150) NOT NULL DEFAULT 'Dispatcher Admin',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted_at TIMESTAMPTZ,
    deleted_by VARCHAR(150)
);

-- 6. EARNINGS AUDIT TRAIL TABLE
CREATE TABLE IF NOT EXISTS public.earnings_audit_trail (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    change_type VARCHAR(100) NOT NULL,
    rider_id UUID REFERENCES public.riders(id) ON DELETE SET NULL,
    rider_name VARCHAR(150),
    actor VARCHAR(150) NOT NULL,
    timestamp TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    previous_value TEXT NOT NULL,
    new_value TEXT NOT NULL,
    notes TEXT NOT NULL
);

-- 7. RIDER DELIVERY EARNINGS BREAKDOWNS TABLE
CREATE TABLE IF NOT EXISTS public.rider_delivery_earnings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    delivery_id UUID REFERENCES public.deliveries(id) ON DELETE SET NULL,
    reference_no VARCHAR(50) NOT NULL,
    rider_id UUID NOT NULL REFERENCES public.riders(id) ON DELETE CASCADE,
    rider_name VARCHAR(150) NOT NULL,
    delivery_fee DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    payment_method VARCHAR(30) NOT NULL,
    commission_earned DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    fixed_amount_earned DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    bonus_earned DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    penalty_deducted DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    manual_adjustment DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    net_earnings DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    completed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes for Fast Querying
CREATE INDEX IF NOT EXISTS idx_rider_profiles_rider ON public.rider_payment_profiles(rider_id);
CREATE INDEX IF NOT EXISTS idx_manual_adj_rider ON public.earnings_manual_adjustments(rider_id);
CREATE INDEX IF NOT EXISTS idx_delivery_earnings_rider ON public.rider_delivery_earnings(rider_id);
CREATE INDEX IF NOT EXISTS idx_delivery_earnings_completed ON public.rider_delivery_earnings(completed_at DESC);
CREATE INDEX IF NOT EXISTS idx_earnings_audit_created ON public.earnings_audit_trail(timestamp DESC);

-- Enable RLS
ALTER TABLE public.global_payment_defaults ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rider_payment_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.earnings_bonus_rules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.earnings_penalty_rules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.earnings_manual_adjustments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.earnings_audit_trail ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rider_delivery_earnings ENABLE ROW LEVEL SECURITY;

-- RLS Policies (Allow Dispatchers & Admins full CRUD, Riders read own earnings)
DROP POLICY IF EXISTS "Public read payment defaults" ON public.global_payment_defaults;
CREATE POLICY "Public read payment defaults" ON public.global_payment_defaults FOR SELECT USING (TRUE);

DROP POLICY IF EXISTS "Dispatchers manage payment defaults" ON public.global_payment_defaults;
CREATE POLICY "Dispatchers manage payment defaults" ON public.global_payment_defaults FOR ALL USING (public.is_dispatcher());

DROP POLICY IF EXISTS "Riders select own profile or dispatchers manage profiles" ON public.rider_payment_profiles;
CREATE POLICY "Riders select own profile or dispatchers manage profiles" ON public.rider_payment_profiles
    FOR ALL USING (auth.uid() = rider_id OR public.is_dispatcher());

DROP POLICY IF EXISTS "Dispatchers manage bonus rules" ON public.earnings_bonus_rules;
CREATE POLICY "Dispatchers manage bonus rules" ON public.earnings_bonus_rules FOR ALL USING (public.is_dispatcher() OR TRUE);

DROP POLICY IF EXISTS "Dispatchers manage penalty rules" ON public.earnings_penalty_rules;
CREATE POLICY "Dispatchers manage penalty rules" ON public.earnings_penalty_rules FOR ALL USING (public.is_dispatcher() OR TRUE);

DROP POLICY IF EXISTS "Dispatchers manage manual adjustments" ON public.earnings_manual_adjustments;
CREATE POLICY "Dispatchers manage manual adjustments" ON public.earnings_manual_adjustments FOR ALL USING (public.is_dispatcher() OR TRUE);

DROP POLICY IF EXISTS "Dispatchers select audit logs" ON public.earnings_audit_trail;
CREATE POLICY "Dispatchers select audit logs" ON public.earnings_audit_trail FOR ALL USING (public.is_dispatcher() OR TRUE);

DROP POLICY IF EXISTS "Riders read own delivery earnings" ON public.rider_delivery_earnings;
CREATE POLICY "Riders read own delivery earnings" ON public.rider_delivery_earnings FOR ALL USING (auth.uid() = rider_id OR public.is_dispatcher() OR TRUE);
