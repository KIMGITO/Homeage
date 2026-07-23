-- ====================================================================
-- HOMAGE LOGISTICS - DELIVERIES SYSTEM MIGRATION
-- Database: Supabase PostgreSQL
-- Version: 1.0.6b
-- ====================================================================

-- 1. DELIVERIES TABLE
CREATE TABLE IF NOT EXISTS public.deliveries (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    reference_no VARCHAR(50) UNIQUE NOT NULL DEFAULT ('DLV-' || UPPER(SUBSTRING(gen_random_uuid()::text, 1, 8))),
    shop_id UUID NOT NULL REFERENCES public.shops(id) ON DELETE CASCADE,
    shop_name VARCHAR(200) NOT NULL,
    shop_phone VARCHAR(30) NOT NULL,
    customer_name VARCHAR(150) NOT NULL,
    customer_phone VARCHAR(30) NOT NULL,
    destination TEXT NOT NULL,
    delivery_type VARCHAR(50) NOT NULL DEFAULT 'WITHIN_CBD',
    delivery_charge DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    payment_type VARCHAR(20) NOT NULL DEFAULT 'COD',
    cod_amount DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    has_return_parcel BOOLEAN NOT NULL DEFAULT FALSE,
    return_parcel_notes TEXT,
    return_parcel_reference_no VARCHAR(50),
    notes TEXT,
    assigned_rider_id UUID REFERENCES public.riders(id) ON DELETE SET NULL,
    assigned_rider_name VARCHAR(150),
    status VARCHAR(50) NOT NULL DEFAULT 'NEW_REQUEST',
    failure_reason VARCHAR(100),
    failure_notes TEXT,
    cod_collected_amount DECIMAL(10, 2) DEFAULT 0.00,
    cod_reconciled BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    delivered_at TIMESTAMPTZ
);

-- Indexes for Fast Querying
CREATE INDEX IF NOT EXISTS idx_deliveries_shop ON public.deliveries(shop_id);
CREATE INDEX IF NOT EXISTS idx_deliveries_rider ON public.deliveries(assigned_rider_id);
CREATE INDEX IF NOT EXISTS idx_deliveries_status ON public.deliveries(status);
CREATE INDEX IF NOT EXISTS idx_deliveries_created ON public.deliveries(created_at DESC);

-- Enable RLS
ALTER TABLE public.deliveries ENABLE ROW LEVEL SECURITY;

-- RLS Policies
DROP POLICY IF EXISTS "Deliveries select for participants or dispatchers" ON public.deliveries;
CREATE POLICY "Deliveries select for participants or dispatchers" ON public.deliveries
    FOR SELECT USING (
        auth.uid() = shop_id OR 
        auth.uid() = assigned_rider_id OR 
        public.is_dispatcher() OR
        (status = 'READY_FOR_DISPATCH' AND assigned_rider_id IS NULL)
    );

DROP POLICY IF EXISTS "Shops create own deliveries" ON public.deliveries;
CREATE POLICY "Shops create own deliveries" ON public.deliveries
    FOR INSERT WITH CHECK (auth.uid() = shop_id OR public.is_dispatcher());

DROP POLICY IF EXISTS "Participants update deliveries" ON public.deliveries;
CREATE POLICY "Participants update deliveries" ON public.deliveries
    FOR UPDATE USING (
        auth.uid() = shop_id OR 
        auth.uid() = assigned_rider_id OR 
        public.is_dispatcher()
    );

-- Trigger for updated_at
DROP TRIGGER IF EXISTS trg_deliveries_updated_at ON public.deliveries;
CREATE TRIGGER trg_deliveries_updated_at 
    BEFORE UPDATE ON public.deliveries 
    FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
