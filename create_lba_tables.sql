-- Supabase SQL Schema for LBA Assessment (Safe / Idempotent Script)

-- 1. Table for LBA Evaluations (Marks and Grades per Student, Class, and Subject)
CREATE TABLE IF NOT EXISTS public.lba_evaluations (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    school_id UUID,
    student_id TEXT NOT NULL,
    class_name TEXT NOT NULL,
    subject_name TEXT NOT NULL,
    marks JSONB DEFAULT '{}'::jsonb,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- Ensure unique constraint exists for upsert
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = 'lba_evaluations_student_class_sub_unique'
    ) THEN
        ALTER TABLE public.lba_evaluations 
        ADD CONSTRAINT lba_evaluations_student_class_sub_unique UNIQUE (student_id, class_name, subject_name);
    END IF;
END $$;

-- Index for fast lookup by class and subject
CREATE INDEX IF NOT EXISTS idx_lba_evaluations_class_sub ON public.lba_evaluations (class_name, subject_name);
CREATE INDEX IF NOT EXISTS idx_lba_evaluations_student ON public.lba_evaluations (student_id);

-- Enable RLS
ALTER TABLE public.lba_evaluations ENABLE ROW LEVEL SECURITY;

-- Drop policy if already exists, then recreate cleanly
DROP POLICY IF EXISTS "Allow all access to lba_evaluations" ON public.lba_evaluations;
CREATE POLICY "Allow all access to lba_evaluations"
ON public.lba_evaluations
FOR ALL
USING (true)
WITH CHECK (true);

-- 2. Ensure school_settings table exists for Lesson/Chapter configurations
CREATE TABLE IF NOT EXISTS public.school_settings (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    school_id UUID,
    settings_key TEXT NOT NULL,
    settings_value JSONB DEFAULT '{}'::jsonb,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()),
    UNIQUE (school_id, settings_key)
);

ALTER TABLE public.school_settings ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow all access to school_settings" ON public.school_settings;
CREATE POLICY "Allow all access to school_settings"
ON public.school_settings
FOR ALL
USING (true)
WITH CHECK (true);
