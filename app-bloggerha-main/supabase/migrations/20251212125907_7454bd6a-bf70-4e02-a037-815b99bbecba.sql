-- Add explicit deny policies for anonymous access on all tables with sensitive data

-- Profiles: Require authentication
CREATE POLICY "Require authentication for profiles"
ON public.profiles
FOR SELECT
TO anon
USING (false);

-- Blogger profiles: Require authentication  
CREATE POLICY "Require authentication for blogger_profiles"
ON public.blogger_profiles
FOR SELECT
TO anon
USING (false);

-- Business profiles: Require authentication
CREATE POLICY "Require authentication for business_profiles"
ON public.business_profiles
FOR SELECT
TO anon
USING (false);

-- User roles: Require authentication
CREATE POLICY "Require authentication for user_roles"
ON public.user_roles
FOR SELECT
TO anon
USING (false);

-- Campaigns: Require authentication
CREATE POLICY "Require authentication for campaigns"
ON public.campaigns
FOR SELECT
TO anon
USING (false);

-- Reviews: Require authentication
CREATE POLICY "Require authentication for reviews"
ON public.reviews
FOR SELECT
TO anon
USING (false);

-- Messages: Require authentication
CREATE POLICY "Require authentication for messages"
ON public.messages
FOR SELECT
TO anon
USING (false);

-- Add policy for businesses to view reviews on their campaigns
CREATE POLICY "Businesses can view reviews for own campaigns"
ON public.reviews
FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.campaigns 
    WHERE campaigns.id = reviews.campaign_id 
    AND campaigns.business_id = auth.uid()
  )
);