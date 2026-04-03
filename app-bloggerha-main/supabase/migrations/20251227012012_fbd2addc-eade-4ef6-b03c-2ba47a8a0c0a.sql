-- 1. حذف پالیسی‌های DENY که مشکل‌ساز شدن
DROP POLICY IF EXISTS "Deny anonymous access to profiles" ON public.profiles;
DROP POLICY IF EXISTS "Deny anonymous access to messages" ON public.messages;

-- 2. حذف پالیسی عمومی reviews (blogger_id expose میشه)
DROP POLICY IF EXISTS "Public can view approved reviews" ON public.reviews;

-- 3. اضافه کردن DELETE policies برای GDPR compliance
-- Delete policy for blogger_profiles
CREATE POLICY "Bloggers can delete own profile"
ON public.blogger_profiles
FOR DELETE
USING (auth.uid() = user_id);

-- Delete policy for business_profiles  
CREATE POLICY "Businesses can delete own profile"
ON public.business_profiles
FOR DELETE
USING (auth.uid() = user_id);

-- Delete policy for reviews (فقط pending)
CREATE POLICY "Bloggers can delete own pending reviews"
ON public.reviews
FOR DELETE
USING (auth.uid() = blogger_id AND status = 'pending');

-- Delete policy for campaigns
CREATE POLICY "Businesses can delete own pending campaigns"
ON public.campaigns
FOR DELETE
USING (auth.uid() = business_id AND status = 'pending');

-- Admin can delete campaigns
CREATE POLICY "Admins can delete campaigns"
ON public.campaigns
FOR DELETE
USING (has_role(auth.uid(), 'admin'));

-- 4. Admin DELETE policies for profiles
CREATE POLICY "Admins can delete blogger profiles"
ON public.blogger_profiles
FOR DELETE
USING (has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can delete business profiles"
ON public.business_profiles
FOR DELETE
USING (has_role(auth.uid(), 'admin'));

-- 5. Admin UPDATE policy for blogger profiles
CREATE POLICY "Admins can update blogger profiles"
ON public.blogger_profiles
FOR UPDATE
USING (has_role(auth.uid(), 'admin'));

-- 6. Admin UPDATE policy for business profiles
CREATE POLICY "Admins can update business profiles"
ON public.business_profiles
FOR UPDATE
USING (has_role(auth.uid(), 'admin'));