-- =====================================================
-- Bloggerha Admin Dashboard - MISSING SQL Migration
-- =====================================================
-- Run this in Supabase SQL Editor after base schema exists
-- This adds admin-specific views, functions, and policies
-- =====================================================

-- =====================================================
-- 1. ADMIN HELPER FUNCTION
-- =====================================================
CREATE OR REPLACE FUNCTION public.is_admin(user_uuid uuid)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1 FROM public.profiles 
        WHERE user_id = user_uuid 
        AND role = 'admin'
    );
END;
$$;

GRANT EXECUTE ON FUNCTION public.is_admin TO authenticated;

-- =====================================================
-- 2. ADMIN DASHBOARD STATS VIEW
-- =====================================================
CREATE OR REPLACE VIEW public.admin_dashboard_stats AS
SELECT
    (SELECT COUNT(*) FROM public.profiles WHERE role = 'blogger') as total_bloggers,
    (SELECT COUNT(*) FROM public.blogger_profiles WHERE is_active = true) as active_bloggers,
    (SELECT COUNT(*) FROM public.blogger_profiles WHERE is_active = false) as inactive_bloggers,
    (SELECT COUNT(*) FROM public.profiles WHERE role = 'blogger' AND status = 'pending') as pending_bloggers,
    (SELECT COUNT(*) FROM public.profiles WHERE role = 'business') as total_businesses,
    (SELECT COUNT(*) FROM public.business_profiles WHERE is_active = true) as active_businesses,
    (SELECT COUNT(*) FROM public.business_profiles WHERE is_active = false) as inactive_businesses,
    (SELECT COUNT(*) FROM public.profiles WHERE role = 'business' AND status = 'pending') as pending_businesses,
    (SELECT COUNT(*) FROM public.campaigns) as total_campaigns,
    (SELECT COUNT(*) FROM public.campaigns WHERE status = 'active') as active_campaigns,
    (SELECT COUNT(*) FROM public.campaigns WHERE status = 'pending') as pending_campaigns,
    (SELECT COUNT(*) FROM public.campaigns WHERE status IN ('completed', 'cancelled')) as past_campaigns,
    (SELECT COUNT(*) FROM public.registration_requests WHERE status = 'pending') as pending_registrations,
    (SELECT COUNT(*) FROM public.review_submissions WHERE status = 'pending') as pending_reviews,
    (SELECT COUNT(*) FROM public.reports WHERE status = 'pending') as pending_reports,
    (SELECT COUNT(*) FROM public.messages WHERE is_read = false) as unread_messages,
    (SELECT COUNT(*) FROM public.invitations) as total_invitations,
    (SELECT COUNT(*) FROM public.invitations WHERE status = 'pending') as pending_invitations;

GRANT SELECT ON public.admin_dashboard_stats TO authenticated;

-- =====================================================
-- 3. ADMIN BLOGGER LIST VIEW
-- =====================================================
CREATE OR REPLACE VIEW public.admin_blogger_list_view AS
SELECT 
    bp.id,
    bp.user_id,
    p.first_name,
    p.last_name,
    p.username,
    p.phone,
    bp.instagram_link,
    bp.followers_range,
    bp.city,
    bp.is_active,
    bp.is_verified,
    p.status,
    bp.admin_note,
    bp.created_at,
    bp.updated_at,
    (SELECT COUNT(*) FROM public.campaign_applications ca WHERE ca.blogger_id = bp.id) as total_applications,
    (SELECT COUNT(*) FROM public.invitations i WHERE i.blogger_id = bp.id) as total_invitations
FROM public.blogger_profiles bp
JOIN public.profiles p ON p.user_id = bp.user_id;

GRANT SELECT ON public.admin_blogger_list_view TO authenticated;

-- =====================================================
-- 4. ADMIN BUSINESS LIST VIEW
-- =====================================================
CREATE OR REPLACE VIEW public.admin_business_list_view AS
SELECT 
    bp.id,
    bp.user_id,
    p.first_name,
    p.last_name,
    p.username,
    p.phone,
    bp.business_name,
    bp.business_address,
    bp.instagram_link,
    bp.city,
    bp.is_active,
    bp.is_verified,
    p.status,
    bp.admin_note,
    bp.created_at,
    bp.updated_at,
    (SELECT COUNT(*) FROM public.campaigns c WHERE c.business_id = bp.id) as total_campaigns,
    (SELECT COUNT(*) FROM public.invitations i WHERE i.business_id = bp.id) as total_invitations
FROM public.business_profiles bp
JOIN public.profiles p ON p.user_id = bp.user_id;

GRANT SELECT ON public.admin_business_list_view TO authenticated;

-- =====================================================
-- 5. ADMIN CAMPAIGN LIST VIEW
-- =====================================================
CREATE OR REPLACE VIEW public.admin_campaign_list_view AS
SELECT 
    c.*,
    bp.business_name,
    bp.logo_url as business_logo,
    (SELECT COUNT(*) FROM public.campaign_applications ca WHERE ca.campaign_id = c.id) as total_applications,
    (SELECT COUNT(*) FROM public.campaign_applications ca WHERE ca.campaign_id = c.id AND ca.status = 'pending') as pending_applications,
    (SELECT COUNT(*) FROM public.invitations i WHERE i.campaign_id = c.id) as total_invitations
FROM public.campaigns c
JOIN public.business_profiles bp ON bp.id = c.business_id;

GRANT SELECT ON public.admin_campaign_list_view TO authenticated;

-- =====================================================
-- 6. ADMIN REGISTRATION REQUESTS VIEW
-- =====================================================
CREATE OR REPLACE VIEW public.admin_registration_requests_view AS
SELECT 
    rr.*,
    p.status as profile_status,
    p.avatar_url,
    (SELECT array_agg(file_url) FROM public.registration_request_media rrm WHERE rrm.request_id = rr.id) as photos
FROM public.registration_requests rr
JOIN public.profiles p ON p.user_id = rr.user_id;

GRANT SELECT ON public.admin_registration_requests_view TO authenticated;

-- =====================================================
-- 7. ADMIN RLS POLICIES (Admin-only access)
-- =====================================================

-- PROFILES - Admin full access
DROP POLICY IF EXISTS "Admin full access to profiles" ON public.profiles;
CREATE POLICY "Admin full access to profiles"
ON public.profiles FOR ALL TO authenticated
USING (public.is_admin(auth.uid()))
WITH CHECK (public.is_admin(auth.uid()));

-- BLOGGER_PROFILES - Admin full access
DROP POLICY IF EXISTS "Admin full access to blogger_profiles" ON public.blogger_profiles;
CREATE POLICY "Admin full access to blogger_profiles"
ON public.blogger_profiles FOR ALL TO authenticated
USING (public.is_admin(auth.uid()));

-- BUSINESS_PROFILES - Admin full access
DROP POLICY IF EXISTS "Admin full access to business_profiles" ON public.business_profiles;
CREATE POLICY "Admin full access to business_profiles"
ON public.business_profiles FOR ALL TO authenticated
USING (public.is_admin(auth.uid()));

-- REGISTRATION_REQUESTS - Admin full access
DROP POLICY IF EXISTS "Admin full access to registration_requests" ON public.registration_requests;
CREATE POLICY "Admin full access to registration_requests"
ON public.registration_requests FOR ALL TO authenticated
USING (public.is_admin(auth.uid()));

-- CAMPAIGNS - Admin full access
DROP POLICY IF EXISTS "Admin full access to campaigns" ON public.campaigns;
CREATE POLICY "Admin full access to campaigns"
ON public.campaigns FOR ALL TO authenticated
USING (public.is_admin(auth.uid()));

-- CAMPAIGN_APPLICATIONS - Admin full access
DROP POLICY IF EXISTS "Admin full access to campaign_applications" ON public.campaign_applications;
CREATE POLICY "Admin full access to campaign_applications"
ON public.campaign_applications FOR ALL TO authenticated
USING (public.is_admin(auth.uid()));

-- NOTIFICATIONS - Admin can create for anyone
DROP POLICY IF EXISTS "Admin full access to notifications" ON public.notifications;
CREATE POLICY "Admin full access to notifications"
ON public.notifications FOR ALL TO authenticated
USING (public.is_admin(auth.uid()));

-- REPORTS - Admin full access
DROP POLICY IF EXISTS "Admin full access to reports" ON public.reports;
CREATE POLICY "Admin full access to reports"
ON public.reports FOR ALL TO authenticated
USING (public.is_admin(auth.uid()));

-- REVIEW_SUBMISSIONS - Admin full access
DROP POLICY IF EXISTS "Admin full access to review_submissions" ON public.review_submissions;
CREATE POLICY "Admin full access to review_submissions"
ON public.review_submissions FOR ALL TO authenticated
USING (public.is_admin(auth.uid()));

-- INVITATIONS - Admin full access
DROP POLICY IF EXISTS "Admin full access to invitations" ON public.invitations;
CREATE POLICY "Admin full access to invitations"
ON public.invitations FOR ALL TO authenticated
USING (public.is_admin(auth.uid()));

-- =====================================================
-- 8. PROMOTE USER TO ADMIN FUNCTION
-- =====================================================
CREATE OR REPLACE FUNCTION public.promote_to_admin(target_username text)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    UPDATE public.profiles 
    SET role = 'admin', status = 'approved' 
    WHERE username = lower(trim(target_username));
    
    RETURN FOUND;
END;
$$;

GRANT EXECUTE ON FUNCTION public.promote_to_admin TO authenticated;

-- =====================================================
-- 9. MANUAL ADMIN PROMOTION (Alternative)
-- =====================================================
-- To promote username 'tiamstyle.uk' to admin, run:
-- UPDATE public.profiles SET role = 'admin', status = 'approved' WHERE username = 'tiamstyle.uk';

-- =====================================================
-- VERIFICATION QUERIES
-- =====================================================
-- SELECT * FROM public.admin_dashboard_stats;
-- SELECT * FROM public.admin_blogger_list_view LIMIT 10;
-- SELECT * FROM public.admin_business_list_view LIMIT 10;
-- SELECT * FROM public.admin_campaign_list_view LIMIT 10;
-- SELECT * FROM public.admin_registration_requests_view WHERE status = 'pending';
