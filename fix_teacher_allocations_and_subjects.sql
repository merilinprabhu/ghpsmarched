-- =========================================================================
-- FIX TEACHER ALLOCATIONS AND SUBJECT PERSISTENCE IN SUPABASE
-- Run this in Supabase SQL Editor to ensure subject allocations save permanently
-- =========================================================================

-- 1. Add allocations JSONB column to profiles table
DO $$ 
BEGIN 
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_schema = 'public' 
        AND table_name = 'profiles' 
        AND column_name = 'allocations'
    ) THEN
        ALTER TABLE public.profiles ADD COLUMN allocations JSONB DEFAULT '{}'::jsonb;
    END IF;
END $$;

-- 2. Add allocations JSONB column to teachers table
DO $$ 
BEGIN 
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_schema = 'public' 
        AND table_name = 'teachers' 
        AND column_name = 'allocations'
    ) THEN
        ALTER TABLE public.teachers ADD COLUMN allocations JSONB DEFAULT '{}'::jsonb;
    END IF;
END $$;

-- 3. Ensure school_settings table exists with open RLS for teacher_allotments
CREATE TABLE IF NOT EXISTS public.school_settings (
    id BIGSERIAL PRIMARY KEY,
    school_id UUID REFERENCES public.schools(id) ON DELETE CASCADE,
    settings_key TEXT NOT NULL,
    settings_value JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.school_settings ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Allow all access to school_settings" ON public.school_settings;
CREATE POLICY "Allow all access to school_settings"
ON public.school_settings FOR ALL
USING (true)
WITH CHECK (true);

-- 4. Enable open RLS for profiles and teachers updates
DROP POLICY IF EXISTS "Allow all updates on profiles" ON public.profiles;
CREATE POLICY "Allow all updates on profiles"
ON public.profiles FOR ALL
USING (true)
WITH CHECK (true);

DROP POLICY IF EXISTS "Allow all updates on teachers" ON public.teachers;
CREATE POLICY "Allow all updates on teachers"
ON public.teachers FOR ALL
USING (true)
WITH CHECK (true);

SELECT 'Subject and Class Allocations Schema successfully updated!' AS status;
