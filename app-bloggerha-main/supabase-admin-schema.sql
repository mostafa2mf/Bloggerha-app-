-- =====================================================
-- Bloggerha Admin Dashboard - Complete SQL Schema
-- =====================================================
-- RUN THIS ENTIRE SCRIPT IN SUPABASE SQL EDITOR
-- This updates/creates all tables needed for admin dashboard
-- =====================================================

-- =====================================================
-- 1. UPDATE PROFILES TABLE (add avatar_url, language)
-- =====================================================
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'profiles' AND column_name = 'avatar_url') THEN
        ALTER TABLE public.profiles ADD COLUMN avatar_url text;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'profiles' AND column_name = 'language') THEN
        ALTER TABLE public.profiles ADD COLUMN language text DEFAULT 'fa' CHECK (language IN ('en', 'fa'));
    END IF;
END $$;

-- =====================================================
-- 2. UPDATE BLOGGER_PROFILES TABLE
-- =====================================================
DO $$
BEGIN
    -- Add missing columns
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'blogger_profiles' AND column_name = 'profile_id') THEN
        ALTER TABLE public.blogger_profiles ADD COLUMN profile_id uuid REFERENCES public.profiles(id) ON DELETE CASCADE;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'blogger_profiles' AND column_name = 'display_name') THEN
        ALTER TABLE public.blogger_profiles ADD COLUMN display_name text;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'blogger_profiles' AND column_name = 'bio') THEN
        ALTER TABLE public.blogger_profiles ADD COLUMN bio text;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'blogger_profiles' AND column_name = 'city') THEN
        ALTER TABLE public.blogger_profiles ADD COLUMN city text;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'blogger_profiles' AND column_name = 'country') THEN
        ALTER TABLE public.blogger_profiles ADD COLUMN country text DEFAULT 'Iran';
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'blogger_profiles' AND column_name = 'is_active') THEN
        ALTER TABLE public.blogger_profiles ADD COLUMN is_active boolean DEFAULT false;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'blogger_profiles' AND column_name = 'is_verified') THEN
        ALTER TABLE public.blogger_profiles ADD COLUMN is_verified boolean DEFAULT false;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'blogger_profiles' AND column_name = 'admin_note') THEN
        ALTER TABLE public.blogger_profiles ADD COLUMN admin_note text;
    END IF;
END $$;

-- =====================================================
-- 3. UPDATE BUSINESS_PROFILES TABLE
-- =====================================================
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'business_profiles' AND column_name = 'profile_id') THEN
        ALTER TABLE public.business_profiles ADD COLUMN profile_id uuid REFERENCES public.profiles(id) ON DELETE CASCADE;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'business_profiles' AND column_name = 'description') THEN
        ALTER TABLE public.business_profiles ADD COLUMN description text;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'business_profiles' AND column_name = 'logo_url') THEN
        ALTER TABLE public.business_profiles ADD COLUMN logo_url text;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'business_profiles' AND column_name = 'city') THEN
        ALTER TABLE public.business_profiles ADD COLUMN city text;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'business_profiles' AND column_name = 'is_active') THEN
        ALTER TABLE public.business_profiles ADD COLUMN is_active boolean DEFAULT false;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'business_profiles' AND column_name = 'is_verified') THEN
        ALTER TABLE public.business_profiles ADD COLUMN is_verified boolean DEFAULT false;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'business_profiles' AND column_name = 'admin_note') THEN
        ALTER TABLE public.business_profiles ADD COLUMN admin_note text;
    END IF;
END $$;

-- =====================================================
-- 4. UPDATE REGISTRATION_REQUESTS TABLE
-- =====================================================
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'registration_requests' AND column_name = 'admin_id') THEN
        ALTER TABLE public.registration_requests ADD COLUMN admin_id uuid REFERENCES public.profiles(id);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'registration_requests' AND column_name = 'reviewed_at') THEN
        ALTER TABLE public.registration_requests ADD COLUMN reviewed_at timestamptz;
    END IF;
END $$;

-- =====================================================
-- 5. CAMPAIGNS TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS public.campaigns (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    business_id uuid NOT NULL REFERENCES public.business_profiles(id) ON DELETE CASCADE,
    title text NOT NULL,
    description text,
    brief text,
    requirements text,
    platforms text[] DEFAULT ARRAY['instagram'],
    content_type text[],
    budget_min integer,
    budget_max integer,
    budget_currency text DEFAULT 'IRR',
    city text,
    country text DEFAULT 'Iran',
    target_followers_min integer,
    target_followers_max integer,
    target_niches text[],
    max_applications integer,
    application_deadline timestamptz,
    campaign_start_date timestamptz,
    campaign_end_date timestamptz,
    status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'pending', 'active', 'paused', 'completed', 'cancelled', 'rejected')),
    cover_image_url text,
    media_urls text[],
    is_featured boolean DEFAULT false,
    view_count integer DEFAULT 0,
    admin_note text,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_campaigns_business_id ON public.campaigns(business_id);
CREATE INDEX IF NOT EXISTS idx_campaigns_status ON public.campaigns(status);
CREATE INDEX IF NOT EXISTS idx_campaigns_created_at ON public.campaigns(created_at DESC);

-- =====================================================
-- 6. CAMPAIGN_APPLICATIONS TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS public.campaign_applications (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    campaign_id uuid NOT NULL REFERENCES public.campaigns(id) ON DELETE CASCADE,
    blogger_id uuid NOT NULL REFERENCES public.blogger_profiles(id) ON DELETE CASCADE,
    cover_letter text,
    proposed_rate integer,
    status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'rejected', 'completed', 'cancelled')),
    admin_note text,
    applied_at timestamptz NOT NULL DEFAULT now(),
    responded_at timestamptz,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    UNIQUE(campaign_id, blogger_id)
);

CREATE INDEX IF NOT EXISTS idx_campaign_applications_campaign_id ON public.campaign_applications(campaign_id);
CREATE INDEX IF NOT EXISTS idx_campaign_applications_blogger_id ON public.campaign_applications(blogger_id);
CREATE INDEX IF NOT EXISTS idx_campaign_applications_status ON public.campaign_applications(status);

-- =====================================================
-- 7. CAMPAIGN_MATCHES TABLE (AI/Algorithm suggested)
-- =====================================================
CREATE TABLE IF NOT EXISTS public.campaign_matches (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    campaign_id uuid NOT NULL REFERENCES public.campaigns(id) ON DELETE CASCADE,
    blogger_id uuid NOT NULL REFERENCES public.blogger_profiles(id) ON DELETE CASCADE,
    match_score decimal(5,2),
    match_reasons text[],
    status text DEFAULT 'suggested' CHECK (status IN ('suggested', 'viewed', 'contacted', 'accepted', 'rejected', 'dismissed')),
    admin_override boolean DEFAULT false,
    created_at timestamptz NOT NULL DEFAULT now(),
    UNIQUE(campaign_id, blogger_id)
);

CREATE INDEX IF NOT EXISTS idx_campaign_matches_campaign_id ON public.campaign_matches(campaign_id);
CREATE INDEX IF NOT EXISTS idx_campaign_matches_blogger_id ON public.campaign_matches(blogger_id);

-- =====================================================
-- 8. CONVERSATIONS TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS public.conversations (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    campaign_id uuid REFERENCES public.campaigns(id) ON DELETE SET NULL,
    application_id uuid REFERENCES public.campaign_applications(id) ON DELETE SET NULL,
    title text,
    is_group boolean DEFAULT false,
    last_message_at timestamptz,
    last_message_preview text,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_conversations_last_message_at ON public.conversations(last_message_at DESC);

-- =====================================================
-- 9. CONVERSATION_PARTICIPANTS TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS public.conversation_participants (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    conversation_id uuid NOT NULL REFERENCES public.conversations(id) ON DELETE CASCADE,
    profile_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    unread_count integer DEFAULT 0,
    last_read_at timestamptz,
    is_muted boolean DEFAULT false,
    joined_at timestamptz NOT NULL DEFAULT now(),
    UNIQUE(conversation_id, profile_id)
);

CREATE INDEX IF NOT EXISTS idx_conversation_participants_conversation_id ON public.conversation_participants(conversation_id);
CREATE INDEX IF NOT EXISTS idx_conversation_participants_profile_id ON public.conversation_participants(profile_id);

-- =====================================================
-- 10. MESSAGES TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS public.messages (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    conversation_id uuid NOT NULL REFERENCES public.conversations(id) ON DELETE CASCADE,
    sender_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    body text,
    message_type text DEFAULT 'text' CHECK (message_type IN ('text', 'image', 'file', 'system')),
    status text DEFAULT 'sent' CHECK (status IN ('sent', 'delivered', 'read')),
    is_read boolean DEFAULT false,
    reply_to_id uuid REFERENCES public.messages(id) ON DELETE SET NULL,
    created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_messages_conversation_id ON public.messages(conversation_id);
CREATE INDEX IF NOT EXISTS idx_messages_sender_id ON public.messages(sender_id);
CREATE INDEX IF NOT EXISTS idx_messages_created_at ON public.messages(created_at DESC);

-- =====================================================
-- 11. MESSAGE_ATTACHMENTS TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS public.message_attachments (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    message_id uuid NOT NULL REFERENCES public.messages(id) ON DELETE CASCADE,
    file_path text NOT NULL,
    file_url text,
    file_name text,
    file_type text,
    file_size integer,
    created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_message_attachments_message_id ON public.message_attachments(message_id);

-- =====================================================
-- 12. NOTIFICATIONS TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS public.notifications (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    recipient_id uuid REFERENCES public.profiles(id) ON DELETE CASCADE,
    recipient_role text, -- 'blogger', 'business', 'admin', 'all'
    type text NOT NULL CHECK (type IN ('system', 'campaign', 'message', 'application', 'review', 'approval', 'broadcast')),
    title text NOT NULL,
    body text,
    data jsonb DEFAULT '{}',
    is_read boolean DEFAULT false,
    read_at timestamptz,
    action_url text,
    created_by uuid REFERENCES public.profiles(id),
    created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_notifications_recipient_id ON public.notifications(recipient_id);
CREATE INDEX IF NOT EXISTS idx_notifications_is_read ON public.notifications(is_read);
CREATE INDEX IF NOT EXISTS idx_notifications_created_at ON public.notifications(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_notifications_type ON public.notifications(type);

-- =====================================================
-- 13. REPORTS TABLE (Abuse/Issues)
-- =====================================================
CREATE TABLE IF NOT EXISTS public.reports (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    reporter_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    reported_user_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
    reported_campaign_id uuid REFERENCES public.campaigns(id) ON DELETE SET NULL,
    reported_message_id uuid REFERENCES public.messages(id) ON DELETE SET NULL,
    report_type text NOT NULL CHECK (report_type IN ('spam', 'harassment', 'inappropriate_content', 'fraud', 'other')),
    description text,
    status text DEFAULT 'pending' CHECK (status IN ('pending', 'reviewing', 'resolved', 'dismissed')),
    admin_id uuid REFERENCES public.profiles(id),
    admin_note text,
    resolved_at timestamptz,
    created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_reports_reporter_id ON public.reports(reporter_id);
CREATE INDEX IF NOT EXISTS idx_reports_status ON public.reports(status);

-- =====================================================
-- 14. REVIEW_SUBMISSIONS TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS public.review_submissions (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    application_id uuid REFERENCES public.campaign_applications(id) ON DELETE CASCADE,
    campaign_id uuid NOT NULL REFERENCES public.campaigns(id) ON DELETE CASCADE,
    blogger_id uuid NOT NULL REFERENCES public.blogger_profiles(id) ON DELETE CASCADE,
    business_id uuid NOT NULL REFERENCES public.business_profiles(id) ON DELETE CASCADE,
    content_url text,
    caption text,
    metrics jsonb DEFAULT '{}',
    status text DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'revision_requested')),
    admin_note text,
    business_feedback text,
    submitted_at timestamptz NOT NULL DEFAULT now(),
    reviewed_at timestamptz,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_review_submissions_campaign_id ON public.review_submissions(campaign_id);
CREATE INDEX IF NOT EXISTS idx_review_submissions_blogger_id ON public.review_submissions(blogger_id);
CREATE INDEX IF NOT EXISTS idx_review_submissions_status ON public.review_submissions(status);

-- =====================================================
-- 15. REVIEW_MEDIA TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS public.review_media (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    review_id uuid NOT NULL REFERENCES public.review_submissions(id) ON DELETE CASCADE,
    file_path text NOT NULL,
    file_url text,
    file_type text,
    file_name text,
    sort_order integer DEFAULT 0,
    created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_review_media_review_id ON public.review_media(review_id);

-- =====================================================
-- 16. ADMIN_TASKS TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS public.admin_tasks (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    title text NOT NULL,
    description text,
    priority text DEFAULT 'normal' CHECK (priority IN ('low', 'normal', 'high', 'urgent')),
    status text DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'completed', 'cancelled')),
    assigned_to uuid REFERENCES public.profiles(id),
    created_by uuid REFERENCES public.profiles(id),
    related_type text, -- 'blogger', 'business', 'campaign', 'report'
    related_id uuid,
    due_date timestamptz,
    completed_at timestamptz,
    notes text,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_admin_tasks_status ON public.admin_tasks(status);
CREATE INDEX IF NOT EXISTS idx_admin_tasks_assigned_to ON public.admin_tasks(assigned_to);
CREATE INDEX IF NOT EXISTS idx_admin_tasks_priority ON public.admin_tasks(priority);

-- =====================================================
-- 17. ADMIN_ACTIVITY_LOG TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS public.admin_activity_log (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    admin_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    action_type text NOT NULL, -- 'approve', 'reject', 'block', 'update', 'delete', 'create'
    target_type text NOT NULL, -- 'blogger', 'business', 'campaign', 'review', 'report'
    target_id uuid,
    details jsonb DEFAULT '{}',
    ip_address text,
    created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_admin_activity_log_admin_id ON public.admin_activity_log(admin_id);
CREATE INDEX IF NOT EXISTS idx_admin_activity_log_created_at ON public.admin_activity_log(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_admin_activity_log_target_type ON public.admin_activity_log(target_type);

-- =====================================================
-- 18. INVITATIONS TABLE (Campaign invites to bloggers)
-- =====================================================
CREATE TABLE IF NOT EXISTS public.invitations (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    campaign_id uuid NOT NULL REFERENCES public.campaigns(id) ON DELETE CASCADE,
    blogger_id uuid NOT NULL REFERENCES public.blogger_profiles(id) ON DELETE CASCADE,
    business_id uuid NOT NULL REFERENCES public.business_profiles(id) ON DELETE CASCADE,
    message text,
    status text DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'rejected', 'expired')),
    responded_at timestamptz,
    expires_at timestamptz,
    created_at timestamptz NOT NULL DEFAULT now(),
    UNIQUE(campaign_id, blogger_id)
);

CREATE INDEX IF NOT EXISTS idx_invitations_campaign_id ON public.invitations(campaign_id);
CREATE INDEX IF NOT EXISTS idx_invitations_blogger_id ON public.invitations(blogger_id);
CREATE INDEX IF NOT EXISTS idx_invitations_status ON public.invitations(status);

-- =====================================================
-- 19. UPDATED_AT TRIGGER
-- =====================================================
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply trigger to tables that have updated_at
DO $$
DECLARE
    tbl text;
BEGIN
    FOREACH tbl IN ARRAY ARRAY['profiles', 'blogger_profiles', 'business_profiles', 'registration_requests', 'campaigns', 'campaign_applications', 'conversations', 'review_submissions', 'admin_tasks']
    LOOP
        EXECUTE format('DROP TRIGGER IF EXISTS update_%s_updated_at ON public.%s', tbl, tbl);
        EXECUTE format('CREATE TRIGGER update_%s_updated_at BEFORE UPDATE ON public.%s FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column()', tbl, tbl);
    END LOOP;
END $$;

-- =====================================================
-- 20. UPDATE CONVERSATION LAST MESSAGE TRIGGER
-- =====================================================
CREATE OR REPLACE FUNCTION public.update_conversation_last_message()
RETURNS TRIGGER AS $$
BEGIN
    UPDATE public.conversations
    SET 
        last_message_at = NEW.created_at,
        last_message_preview = LEFT(NEW.body, 100),
        updated_at = now()
    WHERE id = NEW.conversation_id;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trigger_update_conversation_last_message ON public.messages;
CREATE TRIGGER trigger_update_conversation_last_message
    AFTER INSERT ON public.messages
    FOR EACH ROW
    EXECUTE FUNCTION public.update_conversation_last_message();

-- =====================================================
-- 21. ENABLE ROW LEVEL SECURITY
-- =====================================================
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.blogger_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.business_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.registration_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.campaigns ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.campaign_applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.campaign_matches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.conversation_participants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.message_attachments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.review_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.review_media ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_activity_log ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.invitations ENABLE ROW LEVEL SECURITY;

-- =====================================================
-- 22. ADMIN ACCESS POLICIES
-- =====================================================

-- Helper function to check if user is admin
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

-- PROFILES - Admin full access
DROP POLICY IF EXISTS "Admin full access to profiles" ON public.profiles;
CREATE POLICY "Admin full access to profiles"
ON public.profiles FOR ALL TO authenticated
USING (public.is_admin(auth.uid()) OR user_id = auth.uid())
WITH CHECK (public.is_admin(auth.uid()) OR user_id = auth.uid());

-- BLOGGER_PROFILES - Admin full access
DROP POLICY IF EXISTS "Admin full access to blogger_profiles" ON public.blogger_profiles;
CREATE POLICY "Admin full access to blogger_profiles"
ON public.blogger_profiles FOR ALL TO authenticated
USING (public.is_admin(auth.uid()) OR user_id = auth.uid());

-- BUSINESS_PROFILES - Admin full access
DROP POLICY IF EXISTS "Admin full access to business_profiles" ON public.business_profiles;
CREATE POLICY "Admin full access to business_profiles"
ON public.business_profiles FOR ALL TO authenticated
USING (public.is_admin(auth.uid()) OR user_id = auth.uid());

-- REGISTRATION_REQUESTS - Admin full access
DROP POLICY IF EXISTS "Admin full access to registration_requests" ON public.registration_requests;
CREATE POLICY "Admin full access to registration_requests"
ON public.registration_requests FOR ALL TO authenticated
USING (public.is_admin(auth.uid()) OR user_id = auth.uid());

-- CAMPAIGNS - Admin full access
DROP POLICY IF EXISTS "Admin full access to campaigns" ON public.campaigns;
CREATE POLICY "Admin full access to campaigns"
ON public.campaigns FOR ALL TO authenticated
USING (public.is_admin(auth.uid()));

DROP POLICY IF EXISTS "Businesses can manage own campaigns" ON public.campaigns;
CREATE POLICY "Businesses can manage own campaigns"
ON public.campaigns FOR ALL TO authenticated
USING (
    EXISTS (
        SELECT 1 FROM public.business_profiles 
        WHERE id = business_id 
        AND user_id = auth.uid()
    )
);

DROP POLICY IF EXISTS "Anyone can view active campaigns" ON public.campaigns;
CREATE POLICY "Anyone can view active campaigns"
ON public.campaigns FOR SELECT TO authenticated
USING (status = 'active');

-- CAMPAIGN_APPLICATIONS - Admin full access
DROP POLICY IF EXISTS "Admin full access to campaign_applications" ON public.campaign_applications;
CREATE POLICY "Admin full access to campaign_applications"
ON public.campaign_applications FOR ALL TO authenticated
USING (public.is_admin(auth.uid()));

-- CAMPAIGN_MATCHES - Admin full access
DROP POLICY IF EXISTS "Admin full access to campaign_matches" ON public.campaign_matches;
CREATE POLICY "Admin full access to campaign_matches"
ON public.campaign_matches FOR ALL TO authenticated
USING (public.is_admin(auth.uid()));

-- NOTIFICATIONS - Admin can create for anyone
DROP POLICY IF EXISTS "Admin full access to notifications" ON public.notifications;
CREATE POLICY "Admin full access to notifications"
ON public.notifications FOR ALL TO authenticated
USING (public.is_admin(auth.uid()));

DROP POLICY IF EXISTS "Users can view own notifications" ON public.notifications;
CREATE POLICY "Users can view own notifications"
ON public.notifications FOR SELECT TO authenticated
USING (
    recipient_id IN (SELECT id FROM public.profiles WHERE user_id = auth.uid())
    OR recipient_role = 'all'
    OR (recipient_role = 'blogger' AND EXISTS (SELECT 1 FROM public.profiles WHERE user_id = auth.uid() AND role = 'blogger'))
    OR (recipient_role = 'business' AND EXISTS (SELECT 1 FROM public.profiles WHERE user_id = auth.uid() AND role = 'business'))
);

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

-- ADMIN_TASKS - Admin only
DROP POLICY IF EXISTS "Admin only access to admin_tasks" ON public.admin_tasks;
CREATE POLICY "Admin only access to admin_tasks"
ON public.admin_tasks FOR ALL TO authenticated
USING (public.is_admin(auth.uid()));

-- ADMIN_ACTIVITY_LOG - Admin only
DROP POLICY IF EXISTS "Admin only access to admin_activity_log" ON public.admin_activity_log;
CREATE POLICY "Admin only access to admin_activity_log"
ON public.admin_activity_log FOR ALL TO authenticated
USING (public.is_admin(auth.uid()));

-- INVITATIONS - Admin full access
DROP POLICY IF EXISTS "Admin full access to invitations" ON public.invitations;
CREATE POLICY "Admin full access to invitations"
ON public.invitations FOR ALL TO authenticated
USING (public.is_admin(auth.uid()));

-- =====================================================
-- 23. ADMIN DASHBOARD VIEWS
-- =====================================================

-- Admin Dashboard Stats View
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

-- Admin Blogger List View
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

-- Admin Business List View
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

-- Admin Campaign List View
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

-- Admin Registration Requests View
CREATE OR REPLACE VIEW public.admin_registration_requests_view AS
SELECT 
    rr.*,
    p.status as profile_status,
    p.avatar_url,
    (SELECT array_agg(file_url) FROM public.registration_request_photos rrp WHERE rrp.request_id = rr.id) as photos
FROM public.registration_requests rr
JOIN public.profiles p ON p.user_id = rr.user_id;

-- =====================================================
-- 24. GRANT PERMISSIONS
-- =====================================================
GRANT USAGE ON SCHEMA public TO anon, authenticated;

GRANT SELECT ON public.admin_dashboard_stats TO authenticated;
GRANT SELECT ON public.admin_blogger_list_view TO authenticated;
GRANT SELECT ON public.admin_business_list_view TO authenticated;
GRANT SELECT ON public.admin_campaign_list_view TO authenticated;
GRANT SELECT ON public.admin_registration_requests_view TO authenticated;

GRANT ALL ON public.profiles TO authenticated;
GRANT ALL ON public.blogger_profiles TO authenticated;
GRANT ALL ON public.business_profiles TO authenticated;
GRANT ALL ON public.registration_requests TO authenticated;
GRANT ALL ON public.campaigns TO authenticated;
GRANT ALL ON public.campaign_applications TO authenticated;
GRANT ALL ON public.campaign_matches TO authenticated;
GRANT ALL ON public.conversations TO authenticated;
GRANT ALL ON public.conversation_participants TO authenticated;
GRANT ALL ON public.messages TO authenticated;
GRANT ALL ON public.message_attachments TO authenticated;
GRANT ALL ON public.notifications TO authenticated;
GRANT ALL ON public.reports TO authenticated;
GRANT ALL ON public.review_submissions TO authenticated;
GRANT ALL ON public.review_media TO authenticated;
GRANT ALL ON public.admin_tasks TO authenticated;
GRANT ALL ON public.admin_activity_log TO authenticated;
GRANT ALL ON public.invitations TO authenticated;
GRANT ALL ON public.username_lookup TO anon, authenticated;

GRANT EXECUTE ON FUNCTION public.is_admin TO authenticated;

-- =====================================================
-- 25. ADMIN SEED FUNCTION
-- Create initial admin account
-- Username: Tiamstyle.uk / Password: Mflove2314@
-- =====================================================
-- NOTE: Run this AFTER a user registers with username "tiamstyle.uk"
-- Then execute:
-- UPDATE public.profiles SET role = 'admin', status = 'approved' 
-- WHERE username = 'tiamstyle.uk';

-- Or create a function to promote a user to admin:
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
-- VERIFICATION QUERIES (Run to confirm setup)
-- =====================================================
-- SELECT table_name FROM information_schema.tables WHERE table_schema = 'public' ORDER BY table_name;
-- SELECT * FROM pg_policies WHERE schemaname = 'public' ORDER BY tablename, policyname;
-- SELECT routine_name FROM information_schema.routines WHERE routine_schema = 'public';
-- SELECT * FROM public.admin_dashboard_stats;
