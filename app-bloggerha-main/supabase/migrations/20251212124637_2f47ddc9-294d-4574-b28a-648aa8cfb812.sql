-- Fix profiles table: Ensure only authenticated users can read profiles

-- Drop any potential public access policies
DROP POLICY IF EXISTS "Public can read profiles" ON public.profiles;
DROP POLICY IF EXISTS "Anyone can read profiles" ON public.profiles;

-- Add a base permissive policy requiring authentication for SELECT
-- This ensures unauthenticated users cannot query the profiles table
CREATE POLICY "Only authenticated users can read profiles"
ON public.profiles
FOR SELECT
TO authenticated
USING (true);

-- The existing restrictive policies will further limit what authenticated users can see:
-- - Users can only see their own profile (auth.uid() = user_id)
-- - Admins can see all profiles (has_role check)