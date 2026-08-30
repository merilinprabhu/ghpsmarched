-- =========================================================================
-- COMPLETE SUPABASE FIX FOR MDM LOGO, SCHOOL LOGOS & SETTINGS TABLE
-- Run this script in your Supabase Dashboard -> SQL Editor
-- =========================================================================

-- 1. Add logo columns & new settings fields to 'schools' table if not present
DO $$ 
BEGIN
    -- Logo columns
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'schools' AND column_name = 'logo_url') THEN
        ALTER TABLE public.schools ADD COLUMN logo_url TEXT;
    END IF;

    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'schools' AND column_name = 'gov_logo_url') THEN
        ALTER TABLE public.schools ADD COLUMN gov_logo_url TEXT;
    END IF;

    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'schools' AND column_name = 'mdm_logo_url') THEN
        ALTER TABLE public.schools ADD COLUMN mdm_logo_url TEXT;
    END IF;

    -- New School Settings Fields
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'schools' AND column_name = 'phone') THEN
        ALTER TABLE public.schools ADD COLUMN phone TEXT;
    END IF;

    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'schools' AND column_name = 'email') THEN
        ALTER TABLE public.schools ADD COLUMN email TEXT;
    END IF;

    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'schools' AND column_name = 'academic_year') THEN
        ALTER TABLE public.schools ADD COLUMN academic_year TEXT DEFAULT '2026-27';
    END IF;

    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'schools' AND column_name = 'cluster_name') THEN
        ALTER TABLE public.schools ADD COLUMN cluster_name TEXT;
    END IF;

    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'schools' AND column_name = 'block_name') THEN
        ALTER TABLE public.schools ADD COLUMN block_name TEXT;
    END IF;

    -- Profiles Table Columns (Username, Phone, PIN/Password, Approval Status)
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'profiles' AND column_name = 'username') THEN
        ALTER TABLE public.profiles ADD COLUMN username TEXT;
    END IF;

    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'profiles' AND column_name = 'phone') THEN
        ALTER TABLE public.profiles ADD COLUMN phone TEXT;
    END IF;

    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'profiles' AND column_name = 'pin') THEN
        ALTER TABLE public.profiles ADD COLUMN pin TEXT;
    END IF;

    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'profiles' AND column_name = 'is_approved') THEN
        ALTER TABLE public.profiles ADD COLUMN is_approved BOOLEAN DEFAULT false;
    END IF;

    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'profiles' AND column_name = 'assigned_classes') THEN
        ALTER TABLE public.profiles ADD COLUMN assigned_classes JSONB DEFAULT '[]'::jsonb;
    END IF;
END $$;

-- 2. Create or ensure 'school-logo' storage bucket exists and is public
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
    'school-logo',
    'school-logo',
    true,
    5242880,
    ARRAY['image/png', 'image/jpeg', 'image/jpg', 'image/svg+xml', 'image/webp', 'image/gif']
)
ON CONFLICT (id) DO UPDATE SET 
    public = true,
    file_size_limit = 5242880,
    allowed_mime_types = ARRAY['image/png', 'image/jpeg', 'image/jpg', 'image/svg+xml', 'image/webp', 'image/gif'];

-- 3. Drop any conflicting storage policies and recreate open access policies
DROP POLICY IF EXISTS "Allow public read school-logo" ON storage.objects;
DROP POLICY IF EXISTS "Allow public insert school-logo" ON storage.objects;
DROP POLICY IF EXISTS "Allow public update school-logo" ON storage.objects;
DROP POLICY IF EXISTS "Allow public delete school-logo" ON storage.objects;
DROP POLICY IF EXISTS "Public Access school-logo" ON storage.objects;
DROP POLICY IF EXISTS "Allow authenticated uploads school-logo" ON storage.objects;

CREATE POLICY "Allow public read school-logo"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'school-logo');

CREATE POLICY "Allow public insert school-logo"
ON storage.objects FOR INSERT
TO public
WITH CHECK (bucket_id = 'school-logo');

CREATE POLICY "Allow public update school-logo"
ON storage.objects FOR UPDATE
TO public
USING (bucket_id = 'school-logo')
WITH CHECK (bucket_id = 'school-logo');

CREATE POLICY "Allow public delete school-logo"
ON storage.objects FOR DELETE
TO public
USING (bucket_id = 'school-logo');

-- 4. Ensure school_settings table exists
CREATE TABLE IF NOT EXISTS public.school_settings (
    id BIGSERIAL PRIMARY KEY,
    school_id UUID REFERENCES public.schools(id) ON DELETE CASCADE,
    settings_key TEXT NOT NULL,
    settings_value JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. Fix sequence synchronization for school_settings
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

-- 6. Enable Row Level Security and Open Access Policies for schools & school_settings
ALTER TABLE public.schools ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.school_settings ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow all access to schools" ON public.schools;
CREATE POLICY "Allow all access to schools"
ON public.schools FOR ALL
TO public
USING (true)
WITH CHECK (true);

DROP POLICY IF EXISTS "Allow all access to school_settings" ON public.school_settings;
CREATE POLICY "Allow all access to school_settings"
ON public.school_settings FOR ALL
TO public
USING (true)
WITH CHECK (true);
