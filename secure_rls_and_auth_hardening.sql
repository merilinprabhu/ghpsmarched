-- =========================================================================
-- GHPS MARCHED PORTAL - SECURITY HARDENING, SCHOOL-SCOPED RLS & SAFE RPCS
-- Run this script in Supabase Dashboard -> SQL Editor.
--
-- What this script does:
-- 1. Adds SECURITY DEFINER helper functions for current user's role/school/UDISE.
-- 2. Adds safe pre-login RPCs so anon users CANNOT dump public.profiles or public.schools:
--      - get_public_schools()        -> Registration school dropdown
--      - school_udise_exists(udise)  -> Duplicate UDISE check on registration
--      - lookup_login_email(id)      -> Login / Reset Password email resolver
--      - find_account_hint(id)       -> Masked username + masked email hint
-- 3. Adds a BEFORE INSERT/UPDATE trigger on public.profiles to block privilege escalation
--    (prevents anyone from setting role='developer', changing their own role/school/is_approved).
-- 4. Drops ALL old permissive "USING (true)" policies across all project tables and
--    replaces them with strict school_id/UDISE-scoped RLS policies.
-- 5. Locks down Storage Buckets ('school-logo', 'school-assets') so public can READ logos,
--    while only authenticated Admins/Developers can INSERT/UPDATE/DELETE files.
-- =========================================================================

-- -------------------------------------------------------------------------
-- 1. AUTHORIZATION HELPER FUNCTIONS
-- -------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.current_user_role()
RETURNS TEXT
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT LOWER(p.role)
  FROM public.profiles p
  WHERE p.id = auth.uid()
  LIMIT 1;
$$;

CREATE OR REPLACE FUNCTION public.current_user_school_id()
RETURNS TEXT
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT p.school_id::text
  FROM public.profiles p
  WHERE p.id = auth.uid()
  LIMIT 1;
$$;

CREATE OR REPLACE FUNCTION public.current_user_udise()
RETURNS TEXT
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT s.udise_code::text
  FROM public.profiles p
  JOIN public.schools s ON s.id::text = p.school_id::text
  WHERE p.id = auth.uid()
  LIMIT 1;
$$;

CREATE OR REPLACE FUNCTION public.is_developer()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT COALESCE(public.current_user_role() = 'developer', false);
$$;

CREATE OR REPLACE FUNCTION public.is_school_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT COALESCE(public.current_user_role() IN ('admin', 'headmaster', 'developer'), false);
$$;

CREATE OR REPLACE FUNCTION public.is_my_school(row_school_id TEXT)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    public.is_developer()
    OR (
      auth.uid() IS NOT NULL
      AND row_school_id IS NOT NULL
      AND (
        row_school_id = public.current_user_school_id()
        OR (public.current_user_udise() IS NOT NULL AND row_school_id = public.current_user_udise())
      )
    );
$$;

GRANT EXECUTE ON FUNCTION public.current_user_role() TO authenticated;
GRANT EXECUTE ON FUNCTION public.current_user_school_id() TO authenticated;
GRANT EXECUTE ON FUNCTION public.current_user_udise() TO authenticated;
GRANT EXECUTE ON FUNCTION public.is_developer() TO authenticated;
GRANT EXECUTE ON FUNCTION public.is_school_admin() TO authenticated;
GRANT EXECUTE ON FUNCTION public.is_my_school(TEXT) TO authenticated;

-- -------------------------------------------------------------------------
-- 2. SAFE PRE-LOGIN RPCS (NO BULK SCRAPING OF PROFILES / SCHOOLS)
-- -------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.get_public_schools()
RETURNS TABLE (
  id UUID,
  school_name_en TEXT,
  school_name_kn TEXT,
  udise_code TEXT
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT s.id, s.school_name_en, s.school_name_kn, s.udise_code
  FROM public.schools s
  WHERE COALESCE(s.is_approved, true) = true
  ORDER BY s.school_name_en ASC;
$$;

CREATE OR REPLACE FUNCTION public.school_udise_exists(p_udise TEXT)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.schools s
    WHERE TRIM(s.udise_code) = TRIM(p_udise)
  );
$$;

CREATE OR REPLACE FUNCTION public.normalize_indian_phone(p_phone TEXT)
RETURNS TEXT
LANGUAGE plpgsql
IMMUTABLE
AS $$
DECLARE
  v_digits TEXT;
BEGIN
  v_digits := regexp_replace(COALESCE(p_phone, ''), '\D', '', 'g');
  IF length(v_digits) = 12 AND left(v_digits, 2) = '91' THEN
    RETURN substr(v_digits, 3);
  ELSIF length(v_digits) = 11 AND left(v_digits, 1) = '0' THEN
    RETURN substr(v_digits, 2);
  END IF;
  RETURN v_digits;
END;
$$;

CREATE OR REPLACE FUNCTION public.lookup_login_email(p_identifier TEXT)
RETURNS TEXT
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_input TEXT := TRIM(COALESCE(p_identifier, ''));
  v_phone TEXT;
  v_email TEXT;
BEGIN
  IF v_input = '' THEN
    RETURN NULL;
  END IF;

  IF position('@' IN v_input) > 0 THEN
    SELECT p.email INTO v_email
    FROM public.profiles p
    WHERE LOWER(p.email) = LOWER(v_input)
    LIMIT 1;
    RETURN v_email;
  END IF;

  v_phone := public.normalize_indian_phone(v_input);
  IF length(v_phone) >= 10 AND v_input !~ '[a-zA-Z]' THEN
    SELECT p.email INTO v_email
    FROM public.profiles p
    WHERE public.normalize_indian_phone(p.phone) = v_phone
    LIMIT 1;
    IF v_email IS NOT NULL THEN
      RETURN v_email;
    END IF;
  END IF;

  SELECT p.email INTO v_email
  FROM public.profiles p
  WHERE LOWER(p.username) = LOWER(v_input)
  LIMIT 1;

  RETURN v_email;
END;
$$;

CREATE OR REPLACE FUNCTION public.find_account_hint(p_identifier TEXT)
RETURNS TABLE (
  masked_username TEXT,
  masked_email TEXT
)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_input TEXT := TRIM(COALESCE(p_identifier, ''));
  v_phone TEXT;
  v_username TEXT;
  v_email TEXT;
  v_local TEXT;
  v_domain TEXT;
  v_masked_u TEXT;
  v_masked_e TEXT;
BEGIN
  IF v_input = '' THEN
    RETURN;
  END IF;

  IF position('@' IN v_input) > 0 THEN
    SELECT p.username, p.email INTO v_username, v_email
    FROM public.profiles p
    WHERE LOWER(p.email) = LOWER(v_input)
    LIMIT 1;
  ELSE
    v_phone := public.normalize_indian_phone(v_input);
    IF length(v_phone) >= 10 AND v_input !~ '[a-zA-Z]' THEN
      SELECT p.username, p.email INTO v_username, v_email
      FROM public.profiles p
      WHERE public.normalize_indian_phone(p.phone) = v_phone
      LIMIT 1;
    END IF;
  END IF;

  IF v_email IS NULL AND v_username IS NULL THEN
    RETURN;
  END IF;

  -- Mask username
  IF v_username IS NULL OR TRIM(v_username) = '' THEN
    v_masked_u := NULL;
  ELSIF length(TRIM(v_username)) <= 2 THEN
    v_masked_u := left(TRIM(v_username), 1) || '*';
  ELSIF length(TRIM(v_username)) <= 4 THEN
    v_masked_u := left(TRIM(v_username), 1) || '**' || right(TRIM(v_username), 1);
  ELSE
    v_masked_u := left(TRIM(v_username), 2) || '***' || right(TRIM(v_username), 2);
  END IF;

  -- Mask email
  IF v_email IS NULL OR position('@' IN v_email) = 0 THEN
    v_masked_e := '****';
  ELSE
    v_local := split_part(v_email, '@', 1);
    v_domain := split_part(v_email, '@', 2);
    IF length(v_local) <= 2 THEN
      v_masked_e := left(v_local, 1) || '*@' || v_domain;
    ELSE
      v_masked_e := left(v_local, 2) || '****@' || v_domain;
    END IF;
  END IF;

  RETURN QUERY SELECT v_masked_u, v_masked_e;
END;
$$;

GRANT EXECUTE ON FUNCTION public.get_public_schools() TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.school_udise_exists(TEXT) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.lookup_login_email(TEXT) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.find_account_hint(TEXT) TO anon, authenticated;

-- -------------------------------------------------------------------------
-- 3. PRIVILEGE ESCALATION GUARD TRIGGER ON public.profiles
-- -------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.prevent_profile_privilege_escalation()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Allow SQL Editor / service_role migrations
  IF auth.uid() IS NULL AND current_setting('role', true) IN ('postgres', 'service_role', 'supabase_admin') THEN
    RETURN NEW;
  END IF;

  IF TG_OP = 'INSERT' THEN
    -- Block self-signup or admin creation of 'developer' accounts
    IF LOWER(COALESCE(NEW.role, 'Teacher')) = 'developer' AND NOT public.is_developer() THEN
      RAISE EXCEPTION 'Unauthorized: cannot assign developer role';
    END IF;
    RETURN NEW;
  END IF;

  IF TG_OP = 'UPDATE' THEN
    IF public.is_developer() THEN
      RETURN NEW;
    END IF;

    -- Prevent non-developers from escalating anyone to 'developer'
    IF LOWER(COALESCE(NEW.role, '')) = 'developer' AND LOWER(COALESCE(OLD.role, '')) <> 'developer' THEN
      RAISE EXCEPTION 'Unauthorized: cannot promote user to developer role';
    END IF;

    -- Prevent non-admins from changing their own role, school_id, or approval flag
    IF NOT public.is_school_admin() THEN
      IF NEW.role IS DISTINCT FROM OLD.role
         OR NEW.school_id IS DISTINCT FROM OLD.school_id
         OR NEW.is_approved IS DISTINCT FROM OLD.is_approved THEN
        RAISE EXCEPTION 'Unauthorized: cannot modify role, school, or approval status';
      END IF;
    ELSE
      -- School admins cannot reassign profiles to another school
      IF NEW.school_id IS DISTINCT FROM OLD.school_id THEN
        RAISE EXCEPTION 'Unauthorized: cannot move profile to a different school';
      END IF;
    END IF;

    RETURN NEW;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_prevent_profile_privilege_escalation ON public.profiles;
CREATE TRIGGER trg_prevent_profile_privilege_escalation
BEFORE INSERT OR UPDATE ON public.profiles
FOR EACH ROW
EXECUTE FUNCTION public.prevent_profile_privilege_escalation();

-- -------------------------------------------------------------------------
-- 4. DROP ALL OLD POLICIES & APPLY STRICT RLS ON public.profiles & public.schools
-- -------------------------------------------------------------------------
DO $$
DECLARE
  pol RECORD;
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'profiles') THEN
    ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
    FOR pol IN SELECT policyname FROM pg_policies WHERE schemaname = 'public' AND tablename = 'profiles' LOOP
      EXECUTE format('DROP POLICY IF EXISTS %I ON public.profiles;', pol.policyname);
    END LOOP;

    -- Users can view themselves, users in their school, or developer can view all
    CREATE POLICY "profiles_select_scoped"
      ON public.profiles FOR SELECT
      TO authenticated
      USING (
        id = auth.uid()
        OR public.is_my_school(school_id::text)
        OR public.is_developer()
      );

    -- Users can insert their own non-developer profile; school admins can insert into their school
    CREATE POLICY "profiles_insert_scoped"
      ON public.profiles FOR INSERT
      TO authenticated
      WITH CHECK (
        (id = auth.uid() AND LOWER(COALESCE(role, 'Teacher')) IN ('teacher', 'admin', 'staff', 'headmaster'))
        OR (
          public.is_school_admin()
          AND public.is_my_school(school_id::text)
          AND LOWER(COALESCE(role, 'Teacher')) <> 'developer'
        )
        OR public.is_developer()
      );

    -- Users can update their own safe fields (trigger blocks role/school/approval edits);
    -- admins can update profiles inside their own school
    CREATE POLICY "profiles_update_scoped"
      ON public.profiles FOR UPDATE
      TO authenticated
      USING (
        id = auth.uid()
        OR (public.is_school_admin() AND public.is_my_school(school_id::text))
        OR public.is_developer()
      )
      WITH CHECK (
        id = auth.uid()
        OR (public.is_school_admin() AND public.is_my_school(school_id::text))
        OR public.is_developer()
      );

    CREATE POLICY "profiles_delete_scoped"
      ON public.profiles FOR DELETE
      TO authenticated
      USING (
        public.is_developer()
        OR (
          public.is_school_admin()
          AND public.is_my_school(school_id::text)
          AND LOWER(COALESCE(role, '')) <> 'developer'
        )
      );
  END IF;

  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'schools') THEN
    ALTER TABLE public.schools ENABLE ROW LEVEL SECURITY;
    FOR pol IN SELECT policyname FROM pg_policies WHERE schemaname = 'public' AND tablename = 'schools' LOOP
      EXECUTE format('DROP POLICY IF EXISTS %I ON public.schools;', pol.policyname);
    END LOOP;

    -- Authenticated users see their own school; developer sees all
    -- (Unauthenticated registration dropdown uses get_public_schools() RPC)
    CREATE POLICY "schools_select_scoped"
      ON public.schools FOR SELECT
      TO authenticated
      USING (
        id::text = public.current_user_school_id()
        OR public.is_developer()
      );

    -- Allow new school registration (forced unapproved unless developer)
    CREATE POLICY "schools_insert_registration"
      ON public.schools FOR INSERT
      TO anon, authenticated
      WITH CHECK (
        COALESCE(is_approved, false) = false
        OR public.is_developer()
      );

    CREATE POLICY "schools_update_admin"
      ON public.schools FOR UPDATE
      TO authenticated
      USING (
        (public.is_school_admin() AND id::text = public.current_user_school_id())
        OR public.is_developer()
      )
      WITH CHECK (
        (public.is_school_admin() AND id::text = public.current_user_school_id())
        OR public.is_developer()
      );

    CREATE POLICY "schools_delete_developer"
      ON public.schools FOR DELETE
      TO authenticated
      USING (public.is_developer());
  END IF;
END $$;

-- -------------------------------------------------------------------------
-- 5. SCHOOL-SCOPED RLS ON ALL TENANT DATA TABLES
-- -------------------------------------------------------------------------
DO $$
DECLARE
  tbl TEXT;
  pol RECORD;
  has_school_id BOOLEAN;
  tenant_tables TEXT[] := ARRAY[
    'teachers',
    'school_settings',
    'admissions',
    'student_admissions',
    'student_documents',
    'attendance',
    'bridge_course_evaluations',
    'cce_evaluations',
    'fln_evaluations',
    'lba_evaluations',
    'mdm_daily_register',
    'mdm_daily_summary',
    'mdm_stock_entries',
    'mdm_cooks',
    'mdm_settings',
    'tc_register',
    'fee_collections',
    'student_incentives',
    'incentive_templates',
    'custom_templates',
    'custom_template_records',
    'udise_reports',
    'udise_sheet_data'
  ];
BEGIN
  FOREACH tbl IN ARRAY tenant_tables LOOP
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = tbl) THEN
      EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY;', tbl);

      -- Drop EVERY existing policy on this table so no legacy USING (true) policy remains
      FOR pol IN SELECT policyname FROM pg_policies WHERE schemaname = 'public' AND tablename = tbl LOOP
        EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I;', pol.policyname, tbl);
      END LOOP;

      SELECT EXISTS (
        SELECT 1
        FROM information_schema.columns
        WHERE table_schema = 'public'
          AND table_name = tbl
          AND column_name = 'school_id'
      ) INTO has_school_id;

      IF has_school_id THEN
        EXECUTE format(
          'CREATE POLICY %I ON public.%I FOR ALL TO authenticated USING (public.is_my_school(school_id::text)) WITH CHECK (public.is_my_school(school_id::text));',
          tbl || '_school_scoped_all',
          tbl
        );
      ELSE
        -- Fallback if a legacy table has no school_id column yet: require authenticated user
        EXECUTE format(
          'CREATE POLICY %I ON public.%I FOR ALL TO authenticated USING (auth.uid() IS NOT NULL) WITH CHECK (auth.uid() IS NOT NULL);',
          tbl || '_authenticated_only',
          tbl
        );
      END IF;
    END IF;
  END LOOP;
END $$;

-- -------------------------------------------------------------------------
-- 6. HARDEN STORAGE BUCKETS ('school-logo' & 'school-assets')
-- Public can READ logos; only authenticated School Admins / Developers can WRITE/DELETE.
-- -------------------------------------------------------------------------
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'storage' AND table_name = 'objects') THEN
    -- Drop old permissive policies for both buckets
    DROP POLICY IF EXISTS "Allow public read school-logo" ON storage.objects;
    DROP POLICY IF EXISTS "Allow public insert school-logo" ON storage.objects;
    DROP POLICY IF EXISTS "Allow public update school-logo" ON storage.objects;
    DROP POLICY IF EXISTS "Allow public delete school-logo" ON storage.objects;
    DROP POLICY IF EXISTS "Public Access school-logo" ON storage.objects;
    DROP POLICY IF EXISTS "Allow authenticated uploads school-logo" ON storage.objects;

    DROP POLICY IF EXISTS "Allow public read access to school assets" ON storage.objects;
    DROP POLICY IF EXISTS "Allow authenticated upload to school assets" ON storage.objects;
    DROP POLICY IF EXISTS "Allow update and delete to school assets" ON storage.objects;
    DROP POLICY IF EXISTS "Allow delete to school assets" ON storage.objects;

    CREATE POLICY "public_read_school_media"
      ON storage.objects FOR SELECT
      TO anon, authenticated
      USING (bucket_id IN ('school-logo', 'school-assets'));

    CREATE POLICY "admin_insert_school_media"
      ON storage.objects FOR INSERT
      TO authenticated
      WITH CHECK (
        bucket_id IN ('school-logo', 'school-assets')
        AND public.is_school_admin()
      );

    CREATE POLICY "admin_update_school_media"
      ON storage.objects FOR UPDATE
      TO authenticated
      USING (
        bucket_id IN ('school-logo', 'school-assets')
        AND public.is_school_admin()
      )
      WITH CHECK (
        bucket_id IN ('school-logo', 'school-assets')
        AND public.is_school_admin()
      );

    CREATE POLICY "admin_delete_school_media"
      ON storage.objects FOR DELETE
      TO authenticated
      USING (
        bucket_id IN ('school-logo', 'school-assets')
        AND public.is_school_admin()
      );
  END IF;
END $$;

-- -------------------------------------------------------------------------
-- 7. OPTIONAL: CLEAR PLAINTEXT PASSWORDS FROM public.profiles.pin
-- Uncomment ONLY after verifying your users log in via Supabase Auth normally.
-- -------------------------------------------------------------------------
-- UPDATE public.profiles SET pin = NULL WHERE pin IS NOT NULL;
