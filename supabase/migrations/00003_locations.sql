-- ====================================================================
-- HOMAGE LOGISTICS - LOCATIONS & PRICING MODULE MIGRATION
-- Database: Supabase PostgreSQL
-- ====================================================================

CREATE TABLE IF NOT EXISTS public.locations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    location_name VARCHAR(255) NOT NULL,
    price NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
    is_cbd BOOLEAN NOT NULL DEFAULT FALSE,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_by TEXT DEFAULT 'Dispatcher'
);

-- Optimization Indexes for high volume search, sorting & filtering
CREATE INDEX IF NOT EXISTS idx_locations_name ON public.locations USING btree (location_name);
CREATE INDEX IF NOT EXISTS idx_locations_price ON public.locations USING btree (price);
CREATE INDEX IF NOT EXISTS idx_locations_is_cbd ON public.locations USING btree (is_cbd);
CREATE INDEX IF NOT EXISTS idx_locations_is_active ON public.locations USING btree (is_active);
CREATE INDEX IF NOT EXISTS idx_locations_created_at ON public.locations USING btree (created_at DESC);

-- Enable Row Level Security (RLS)
ALTER TABLE public.locations ENABLE ROW LEVEL SECURITY;

-- Allow read access to all authenticated users & public
CREATE POLICY "Allow read access to locations"
    ON public.locations FOR SELECT
    USING (true);

-- Allow full management access to Dispatcher profiles
CREATE POLICY "Allow full dispatcher access to locations"
    ON public.locations FOR ALL
    USING (
        EXISTS (
            SELECT 1 FROM public.profiles
            WHERE id = auth.uid() AND role = 'DISPATCHER'
        )
    );
