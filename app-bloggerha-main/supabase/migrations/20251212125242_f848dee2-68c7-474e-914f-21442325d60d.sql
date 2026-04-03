-- Fix profiles table: Remove overly permissive policy
DROP POLICY IF EXISTS "Only authenticated users can read profiles" ON profiles;

-- Add campaigns UPDATE policy for businesses
CREATE POLICY "Businesses can update own campaigns"
ON public.campaigns
FOR UPDATE
TO authenticated
USING (auth.uid() = business_id)
WITH CHECK (auth.uid() = business_id);