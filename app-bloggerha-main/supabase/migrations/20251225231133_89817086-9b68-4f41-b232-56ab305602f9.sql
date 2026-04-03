-- Fix user_roles RLS policy: Prevent users from self-assigning admin role
-- Drop the current permissive policy
DROP POLICY IF EXISTS "Users can insert own role" ON public.user_roles;

-- Create new policy that only allows blogger and business roles (not admin)
CREATE POLICY "Users can insert own role as blogger or business only"
ON public.user_roles
FOR INSERT
WITH CHECK (
  auth.uid() = user_id 
  AND role IN ('blogger'::app_role, 'business'::app_role)
);

-- Fix notification RLS policy: Remove overly permissive system insert
DROP POLICY IF EXISTS "System can insert notifications" ON public.notifications;

-- Keep only admin insert policy (already exists)