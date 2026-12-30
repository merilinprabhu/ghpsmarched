-- =========================================================================
-- FIX DEVELOPER ROLE IN SUPABASE PROFILES TABLE
-- Run this in your Supabase SQL Editor if your account was saved as 'Teacher'
-- =========================================================================

-- 1. Ensure the profiles table accepts 'developer' as a valid role
ALTER TABLE public.profiles DROP CONSTRAINT IF EXISTS profiles_role_check;
ALTER TABLE public.profiles ADD CONSTRAINT profiles_role_check 
  CHECK (role IN ('developer', 'Admin', 'Teacher', 'Headmaster', 'Staff'));

-- 2. Safely promote ONLY the exact developer account email (never use wildcard LIKE!)
-- Replace 'YOUR_EXACT_DEVELOPER_EMAIL@EXAMPLE.COM' before running.
UPDATE public.profiles
SET 
  role = 'developer',
  is_approved = true
WHERE 
  LOWER(email) = LOWER('YOUR_EXACT_DEVELOPER_EMAIL@EXAMPLE.COM');

-- 3. Verify the updated developer profile
SELECT id, email, username, name, role, is_approved, school_id 
FROM public.profiles 
WHERE role = 'developer';
