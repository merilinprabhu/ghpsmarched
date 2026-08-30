-- =========================================================================
-- FIX DEVELOPER ROLE IN SUPABASE PROFILES TABLE
-- Run this in your Supabase SQL Editor if your account was saved as 'Teacher'
-- =========================================================================

-- 1. Ensure the profiles table accepts 'developer' as a valid role
ALTER TABLE public.profiles DROP CONSTRAINT IF EXISTS profiles_role_check;
ALTER TABLE public.profiles ADD CONSTRAINT profiles_role_check 
  CHECK (role IN ('developer', 'Admin', 'Teacher', 'Headmaster', 'Staff'));

-- 2. Update any account matching developer emails / names to role = 'developer'
UPDATE public.profiles
SET 
  role = 'developer',
  is_approved = true
WHERE 
  LOWER(email) LIKE '%developer%' 
  OR LOWER(email) LIKE '%merilin%'
  OR LOWER(username) LIKE '%developer%'
  OR LOWER(username) LIKE '%merilin%';

-- 3. Verify the updated developer profile
SELECT id, email, username, name, role, is_approved, school_id 
FROM public.profiles 
WHERE role = 'developer';
