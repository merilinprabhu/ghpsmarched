-- =========================================================================
-- OFFICIAL LETTERS & OUTWARD REGISTER (ಜಾವಕ್ ವಹಿ) MODULE
-- Tables: letter_contacts, letter_templates, letters_register
-- Security: School-scoped RLS using public.is_my_school(school_id::text)
-- =========================================================================

-- Ensure helper exists even if this script is run before secure_rls_and_auth_hardening.sql
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_proc p
    JOIN pg_namespace n ON n.oid = p.pronamespace
    WHERE n.nspname = 'public' AND p.proname = 'is_my_school'
  ) THEN
    EXECUTE $fn$
      CREATE FUNCTION public.is_my_school(row_school_id TEXT)
      RETURNS BOOLEAN
      LANGUAGE sql
      STABLE
      SECURITY DEFINER
      SET search_path = public
      AS $body$
        SELECT EXISTS (
          SELECT 1
          FROM public.profiles p
          WHERE p.id = auth.uid()
            AND (
              LOWER(COALESCE(p.role, '')) = 'developer'
              OR (row_school_id IS NOT NULL AND p.school_id::text = row_school_id)
            )
        );
      $body$;
    $fn$;
  END IF;
END $$;

-- -------------------------------------------------------------------------
-- 1. SAVED ADDRESS BOOK (SENDERS & RECIPIENTS)
-- -------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.letter_contacts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id TEXT NOT NULL,
  contact_type TEXT NOT NULL DEFAULT 'recipient' CHECK (contact_type IN ('sender', 'recipient', 'both')),
  label TEXT NOT NULL,
  name TEXT,
  designation TEXT,
  office TEXT,
  address TEXT,
  phone TEXT,
  email TEXT,
  is_default BOOLEAN NOT NULL DEFAULT false,
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_letter_contacts_school ON public.letter_contacts(school_id);

-- -------------------------------------------------------------------------
-- 2. SAVED TEMPLATES (SUBJECTS, REFERENCES & BODY MATTER)
-- -------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.letter_templates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'official',
  letter_style TEXT NOT NULL DEFAULT 'official',
  language TEXT NOT NULL DEFAULT 'kn',
  title TEXT NOT NULL,
  subject TEXT NOT NULL,
  salutation TEXT DEFAULT 'ಮಾನ್ಯರೇ,',
  references_list JSONB NOT NULL DEFAULT '[]'::jsonb,
  body_matter TEXT NOT NULL,
  table_data JSONB,
  closing_text TEXT DEFAULT 'ವಂದನೆಗಳೊಂದಿಗೆ,\nತಮ್ಮ ವಿಶ್ವಾಸಿ,',
  enclosures_list JSONB NOT NULL DEFAULT '[]'::jsonb,
  copy_to_list JSONB NOT NULL DEFAULT '[]'::jsonb,
  is_favorite BOOLEAN NOT NULL DEFAULT false,
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_letter_templates_school ON public.letter_templates(school_id);

-- -------------------------------------------------------------------------
-- 3. TOTAL SAVED / PREPARED / ISSUED LETTERS REGISTER (ಜಾವಕ್ ವಹಿ)
-- -------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.letters_register (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id TEXT NOT NULL,
  academic_year TEXT NOT NULL DEFAULT '2026-27',
  letter_no TEXT,
  category TEXT NOT NULL DEFAULT 'official',
  letter_style TEXT NOT NULL DEFAULT 'official',
  heading_text TEXT,
  letter_date DATE NOT NULL DEFAULT CURRENT_DATE,
  place TEXT,
  sender_snapshot JSONB NOT NULL DEFAULT '{}'::jsonb,
  recipient_snapshot JSONB NOT NULL DEFAULT '{}'::jsonb,
  salutation TEXT DEFAULT 'ಮಾನ್ಯರೇ,',
  subject TEXT NOT NULL,
  references_list JSONB NOT NULL DEFAULT '[]'::jsonb,
  show_separator BOOLEAN NOT NULL DEFAULT true,
  body_matter TEXT NOT NULL,
  table_data JSONB,
  closing_text TEXT DEFAULT 'ವಂದನೆಗಳೊಂದಿಗೆ,\nತಮ್ಮ ವಿಶ್ವಾಸಿ,',
  signature_label TEXT,
  enclosures_list JSONB NOT NULL DEFAULT '[]'::jsonb,
  copy_to_list JSONB NOT NULL DEFAULT '[]'::jsonb,
  tearoff_note TEXT,
  status TEXT NOT NULL DEFAULT 'prepared' CHECK (status IN ('draft', 'prepared', 'issued')),
  issued_date DATE,
  remarks TEXT,
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_letters_register_school_date ON public.letters_register(school_id, letter_date DESC);
CREATE INDEX IF NOT EXISTS idx_letters_register_status ON public.letters_register(school_id, status);
CREATE INDEX IF NOT EXISTS idx_letters_register_year ON public.letters_register(school_id, academic_year);

-- -------------------------------------------------------------------------
-- 4. STRICT SCHOOL-SCOPED RLS POLICIES
-- -------------------------------------------------------------------------
ALTER TABLE public.letter_contacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.letter_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.letters_register ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "letter_contacts_school_scoped_all" ON public.letter_contacts;
CREATE POLICY "letter_contacts_school_scoped_all"
  ON public.letter_contacts FOR ALL
  TO authenticated
  USING (public.is_my_school(school_id::text))
  WITH CHECK (public.is_my_school(school_id::text));

DROP POLICY IF EXISTS "letter_templates_school_scoped_all" ON public.letter_templates;
CREATE POLICY "letter_templates_school_scoped_all"
  ON public.letter_templates FOR ALL
  TO authenticated
  USING (public.is_my_school(school_id::text))
  WITH CHECK (public.is_my_school(school_id::text));

DROP POLICY IF EXISTS "letters_register_school_scoped_all" ON public.letters_register;
CREATE POLICY "letters_register_school_scoped_all"
  ON public.letters_register FOR ALL
  TO authenticated
  USING (public.is_my_school(school_id::text))
  WITH CHECK (public.is_my_school(school_id::text));

-- -------------------------------------------------------------------------
-- 5. REUSABLE PER-SECTION SNIPPETS (HEADER, SUBJECT, REF, MATTER, TABLE, ETC.)
-- -------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.letter_snippets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id TEXT NOT NULL,
  part_type TEXT NOT NULL CHECK (part_type IN (
    'header', 'prefix', 'heading', 'salutation', 'subject',
    'reference', 'matter', 'table', 'closing', 'enclosure', 'copy_to', 'tearoff'
  )),
  label TEXT NOT NULL,
  content JSONB NOT NULL,
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_letter_snippets_school_type ON public.letter_snippets(school_id, part_type);

ALTER TABLE public.letter_snippets ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "letter_snippets_school_scoped_all" ON public.letter_snippets;
CREATE POLICY "letter_snippets_school_scoped_all"
  ON public.letter_snippets FOR ALL
  TO authenticated
  USING (public.is_my_school(school_id::text))
  WITH CHECK (public.is_my_school(school_id::text));
