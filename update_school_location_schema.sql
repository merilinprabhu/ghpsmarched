-- =========================================================================
-- SUPABASE SQL MIGRATION: School Location & Postal Integration Schema
-- GHPS Management Portal (2026-27)
-- =========================================================================

-- 1. Ensure location columns exist on 'schools' table
DO $$ 
BEGIN
    -- Add state column
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'schools' AND column_name = 'state') THEN
        ALTER TABLE public.schools ADD COLUMN state TEXT DEFAULT 'ಕರ್ನಾಟಕ';
    END IF;

    -- Add district column
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'schools' AND column_name = 'district') THEN
        ALTER TABLE public.schools ADD COLUMN district TEXT DEFAULT 'ಕಲಬುರಗಿ';
    END IF;

    -- Add taluk column
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'schools' AND column_name = 'taluk') THEN
        ALTER TABLE public.schools ADD COLUMN taluk TEXT DEFAULT 'ಚಿಂಚೋಳಿ';
    END IF;

    -- Add village column
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'schools' AND column_name = 'village') THEN
        ALTER TABLE public.schools ADD COLUMN village TEXT DEFAULT 'ಮಾರ್ಚೆಡ್';
    END IF;

    -- Add pincode column
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'schools' AND column_name = 'pincode') THEN
        ALTER TABLE public.schools ADD COLUMN pincode TEXT DEFAULT '585306';
    END IF;
END $$;

-- 2. Ensure 'school_settings' table exists with settings_value JSONB
CREATE TABLE IF NOT EXISTS public.school_settings (
    id BIGSERIAL PRIMARY KEY,
    school_id UUID REFERENCES public.schools(id) ON DELETE CASCADE,
    settings_key TEXT NOT NULL,
    settings_value JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Fix primary key sequence synchronization for school_settings
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM pg_class WHERE relname = 'school_settings_id_seq') THEN
        PERFORM setval(
            'public.school_settings_id_seq',
            GREATEST(COALESCE((SELECT MAX(id) FROM public.school_settings), 0) + 1, 1),
            false
        );
    END IF;
END $$;

-- 4. Create index on settings_key and school_id for ultra-fast lookups
CREATE INDEX IF NOT EXISTS idx_school_settings_lookup 
ON public.school_settings (school_id, settings_key);

-- 5. Enable Row Level Security (RLS) & Policies
ALTER TABLE public.schools ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.school_settings ENABLE ROW LEVEL SECURITY;

-- Allow public / anon access for reading & updating school config (Development / Portal Access)
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'schools' AND policyname = 'Allow public access to schools') THEN
        CREATE POLICY "Allow public access to schools" ON public.schools FOR ALL USING (true) WITH CHECK (true);
    END IF;

    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'school_settings' AND policyname = 'Allow public access to school_settings') THEN
        CREATE POLICY "Allow public access to school_settings" ON public.school_settings FOR ALL USING (true) WITH CHECK (true);
    END IF;
END $$;

-- 6. Seed / Update Default School Location Details (GHPS Marched)
UPDATE public.schools
SET 
    state = COALESCE(state, 'ಕರ್ನಾಟಕ'),
    district = COALESCE(district, 'ಕಲಬುರಗಿ'),
    taluk = COALESCE(taluk, 'ಚಿಂಚೋಳಿ'),
    village = COALESCE(village, 'ಮಾರ್ಚೆಡ್'),
    pincode = COALESCE(pincode, '585306')
WHERE udise_code = '29060709801' OR id IS NOT NULL;
