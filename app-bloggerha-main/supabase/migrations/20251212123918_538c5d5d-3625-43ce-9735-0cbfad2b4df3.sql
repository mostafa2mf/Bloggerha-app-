-- Fix profiles table RLS: The current "Deny anonymous access to profiles" policy uses 
-- USING (false) which may conflict with other policies. Replace with proper user-scoped policies.

-- First, drop the potentially problematic policy
DROP POLICY IF EXISTS "Deny anonymous access to profiles" ON public.profiles;

-- Ensure the existing policies use the correct column (user_id, not id)
-- Drop and recreate the SELECT policies to use the correct column
DROP POLICY IF EXISTS "Users can view own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;

-- Recreate with correct user_id column reference
CREATE POLICY "Users can view own profile"
ON public.profiles
FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

CREATE POLICY "Users can update own profile"
ON public.profiles
FOR UPDATE
TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);