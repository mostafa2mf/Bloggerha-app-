-- Drop all blocking RESTRICTIVE policies that prevent any access
DROP POLICY IF EXISTS "Require authentication for profiles" ON public.profiles;
DROP POLICY IF EXISTS "Require authentication for messages" ON public.messages;
DROP POLICY IF EXISTS "Require authentication for blogger_profiles" ON public.blogger_profiles;
DROP POLICY IF EXISTS "Require authentication for business_profiles" ON public.business_profiles;
DROP POLICY IF EXISTS "Require authentication for user_roles" ON public.user_roles;
DROP POLICY IF EXISTS "Require authentication for campaigns" ON public.campaigns;
DROP POLICY IF EXISTS "Require authentication for reviews" ON public.reviews;
DROP POLICY IF EXISTS "Require authentication for invitations" ON public.invitations;
DROP POLICY IF EXISTS "Require authentication for notifications" ON public.notifications;

-- Add public read access for active campaigns (for homepage/explore)
CREATE POLICY "Public can view active campaigns"
ON public.campaigns
FOR SELECT
TO anon
USING (status = 'active');

-- Add public read access for active blogger profiles (for public showcase)
CREATE POLICY "Public can view active blogger profiles"
ON public.blogger_profiles
FOR SELECT
TO anon
USING (is_active = true);

-- Add public read access for active business profiles (for public showcase)
CREATE POLICY "Public can view active business profiles"
ON public.business_profiles
FOR SELECT
TO anon
USING (is_active = true);

-- Add public read access for approved reviews (for testimonials)
CREATE POLICY "Public can view approved reviews"
ON public.reviews
FOR SELECT
TO anon
USING (status = 'approved');