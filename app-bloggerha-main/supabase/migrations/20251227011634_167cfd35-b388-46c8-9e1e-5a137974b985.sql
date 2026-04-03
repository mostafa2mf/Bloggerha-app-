-- 1. حذف دسترسی anonymous از campaigns
DROP POLICY IF EXISTS "Public can view active campaigns" ON public.campaigns;

-- 2. حذف دسترسی anonymous از blogger_profiles
DROP POLICY IF EXISTS "Public can view active blogger profiles" ON public.blogger_profiles;

-- 3. حذف دسترسی anonymous از business_profiles
DROP POLICY IF EXISTS "Public can view active business profiles" ON public.business_profiles;

-- 4. اضافه کردن DENY policy برای profiles (جلوگیری از دسترسی anonymous)
CREATE POLICY "Deny anonymous access to profiles"
ON public.profiles
FOR SELECT
TO anon
USING (false);

-- 5. اضافه کردن DENY policy برای messages (جلوگیری از دسترسی anonymous)
CREATE POLICY "Deny anonymous access to messages"
ON public.messages
FOR SELECT
TO anon
USING (false);

-- 6. بهبود پالیسی insert reviews - فقط بلاگرهایی که invitation قبول شده دارن می‌تونن review بذارن
DROP POLICY IF EXISTS "Bloggers can insert own reviews" ON public.reviews;

CREATE POLICY "Bloggers can insert reviews for accepted invitations"
ON public.reviews
FOR INSERT
WITH CHECK (
  auth.uid() = blogger_id 
  AND EXISTS (
    SELECT 1 FROM invitations 
    WHERE invitations.blogger_id = auth.uid() 
    AND invitations.campaign_id = reviews.campaign_id
    AND invitations.status = 'accepted'
  )
);