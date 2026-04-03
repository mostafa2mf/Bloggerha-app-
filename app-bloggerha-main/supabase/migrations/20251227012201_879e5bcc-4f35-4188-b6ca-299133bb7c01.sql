-- Block anonymous access to all tables with explicit PERMISSIVE policies

-- 1. profiles - block anon
CREATE POLICY "Block anonymous access to profiles"
ON public.profiles
FOR SELECT
TO anon
USING (false);

-- 2. messages - block anon
CREATE POLICY "Block anonymous access to messages"
ON public.messages
FOR SELECT
TO anon
USING (false);

-- 3. blogger_profiles - block anon
CREATE POLICY "Block anonymous access to blogger_profiles"
ON public.blogger_profiles
FOR SELECT
TO anon
USING (false);

-- 4. business_profiles - block anon
CREATE POLICY "Block anonymous access to business_profiles"
ON public.business_profiles
FOR SELECT
TO anon
USING (false);

-- 5. campaigns - block anon
CREATE POLICY "Block anonymous access to campaigns"
ON public.campaigns
FOR SELECT
TO anon
USING (false);

-- 6. user_roles - block anon
CREATE POLICY "Block anonymous access to user_roles"
ON public.user_roles
FOR SELECT
TO anon
USING (false);

-- 7. invitations - block anon
CREATE POLICY "Block anonymous access to invitations"
ON public.invitations
FOR SELECT
TO anon
USING (false);

-- 8. reviews - block anon
CREATE POLICY "Block anonymous access to reviews"
ON public.reviews
FOR SELECT
TO anon
USING (false);

-- 9. notifications - block anon
CREATE POLICY "Block anonymous access to notifications"
ON public.notifications
FOR SELECT
TO anon
USING (false);