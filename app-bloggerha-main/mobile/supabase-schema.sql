-- =====================================================
-- Bloggerha Complete Database Schema
-- Supabase Project: ywcugpmswaistekqzszi
-- =====================================================
-- Run this ENTIRE script in Supabase SQL Editor
-- This is a CLEAN setup for the complete platform
-- =====================================================

-- =====================================================
-- 1. EXTENSIONS
-- =====================================================
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm"; -- For text search

-- =====================================================
-- 2. CUSTOM TYPES (ENUMS)
-- =====================================================
DO $$ BEGIN
    CREATE TYPE user_role AS ENUM ('admin', 'business', 'blogger');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE user_status AS ENUM ('pending', 'approved', 'rejected', 'blocked');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE campaign_status AS ENUM ('draft', 'active', 'paused', 'completed', 'cancelled');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE application_status AS ENUM ('pending', 'accepted', 'rejected', 'completed', 'cancelled');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE message_status AS ENUM ('sent', 'delivered', 'read');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE notification_type AS ENUM ('system', 'campaign', 'message', 'application', 'review', 'approval');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE platform_type AS ENUM ('instagram', 'tiktok', 'youtube', 'twitter', 'other');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- =====================================================
-- 3. PROFILES TABLE (Base User Identity)
-- =====================================================
CREATE TABLE IF NOT EXISTS public.profiles (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
    role text NOT NULL CHECK (role IN ('admin', 'business', 'blogger')),
    first_name text,
    last_name text,
    username text NOT NULL UNIQUE,
    national_id text NOT NULL UNIQUE,
    phone text NOT NULL UNIQUE,
    avatar_url text,
    status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'blocked')),
    language text DEFAULT 'fa' CHECK (language IN ('en', 'fa')),
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
);

-- Indexes for profiles
CREATE INDEX IF NOT EXISTS idx_profiles_user_id ON public.profiles(user_id);
CREATE INDEX IF NOT EXISTS idx_profiles_username ON public.profiles(username);
CREATE INDEX IF NOT EXISTS idx_profiles_phone ON public.profiles(phone);
CREATE INDEX IF NOT EXISTS idx_profiles_national_id ON public.profiles(national_id);
CREATE INDEX IF NOT EXISTS idx_profiles_status ON public.profiles(status);
CREATE INDEX IF NOT EXISTS idx_profiles_role ON public.profiles(role);

-- =====================================================
-- 4. BLOGGER PROFILES TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS public.blogger_profiles (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
    profile_id uuid REFERENCES public.profiles(id) ON DELETE CASCADE,
    display_name text,
    bio text,
    city text,
    country text DEFAULT 'Iran',
    instagram_handle text,
    instagram_link text,
    tiktok_handle text,
    youtube_handle text,
    twitter_handle text,
    followers_instagram integer DEFAULT 0,
    followers_tiktok integer DEFAULT 0,
    followers_youtube integer DEFAULT 0,
    followers_twitter integer DEFAULT 0,
    followers_range text,
    primary_platform text DEFAULT 'instagram',
    content_niche text[],
    engagement_rate decimal(5,2),
    gender text,
    birth_year integer,
    rate_card_min integer,
    rate_card_max integer,
    verified boolean DEFAULT false,
    portfolio_urls text[],
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
);

-- Indexes for blogger_profiles
CREATE INDEX IF NOT EXISTS idx_blogger_profiles_user_id ON public.blogger_profiles(user_id);
CREATE INDEX IF NOT EXISTS idx_blogger_profiles_city ON public.blogger_profiles(city);
CREATE INDEX IF NOT EXISTS idx_blogger_profiles_niche ON public.blogger_profiles USING GIN (content_niche);
CREATE INDEX IF NOT EXISTS idx_blogger_profiles_followers ON public.blogger_profiles(followers_instagram);

-- =====================================================
-- 5. BUSINESS PROFILES TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS public.business_profiles (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
    profile_id uuid REFERENCES public.profiles(id) ON DELETE CASCADE,
    business_name text NOT NULL,
    business_type text,
    industry text,
    description text,
    website_url text,
    instagram_handle text,
    instagram_link text,
    company_size text,
    contact_person_name text,
    contact_person_role text,
    contact_email text,
    contact_phone text,
    logo_url text,
    cover_image_url text,
    address text,
    city text,
    country text DEFAULT 'Iran',
    verified boolean DEFAULT false,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
);

-- Indexes for business_profiles
CREATE INDEX IF NOT EXISTS idx_business_profiles_user_id ON public.business_profiles(user_id);
CREATE INDEX IF NOT EXISTS idx_business_profiles_business_name ON public.business_profiles(business_name);
CREATE INDEX IF NOT EXISTS idx_business_profiles_industry ON public.business_profiles(industry);
CREATE INDEX IF NOT EXISTS idx_business_profiles_city ON public.business_profiles(city);

-- =====================================================
-- 6. BUSINESS LOCATIONS TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS public.business_locations (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    business_id uuid NOT NULL REFERENCES public.business_profiles(id) ON DELETE CASCADE,
    name text NOT NULL,
    address text,
    city text,
    country text DEFAULT 'Iran',
    latitude decimal(10,8),
    longitude decimal(11,8),
    is_primary boolean DEFAULT false,
    created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_business_locations_business_id ON public.business_locations(business_id);

-- =====================================================
-- 7. CAMPAIGNS TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS public.campaigns (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    business_id uuid NOT NULL REFERENCES public.business_profiles(id) ON DELETE CASCADE,
    title text NOT NULL,
    description text,
    brief text,
    requirements text,
    platforms text[] DEFAULT ARRAY['instagram'],
    content_type text[], -- e.g., 'post', 'story', 'reel', 'video'
    budget_min integer,
    budget_max integer,
    budget_currency text DEFAULT 'IRR',
    city text,
    country text DEFAULT 'Iran',
    target_followers_min integer,
    target_followers_max integer,
    target_niches text[],
    target_gender text,
    target_age_min integer,
    target_age_max integer,
    max_applications integer,
    application_deadline timestamptz,
    campaign_start_date timestamptz,
    campaign_end_date timestamptz,
    status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'active', 'paused', 'completed', 'cancelled')),
    cover_image_url text,
    media_urls text[],
    is_featured boolean DEFAULT false,
    view_count integer DEFAULT 0,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
);

-- Indexes for campaigns
CREATE INDEX IF NOT EXISTS idx_campaigns_business_id ON public.campaigns(business_id);
CREATE INDEX IF NOT EXISTS idx_campaigns_status ON public.campaigns(status);
CREATE INDEX IF NOT EXISTS idx_campaigns_city ON public.campaigns(city);
CREATE INDEX IF NOT EXISTS idx_campaigns_platforms ON public.campaigns USING GIN (platforms);
CREATE INDEX IF NOT EXISTS idx_campaigns_niches ON public.campaigns USING GIN (target_niches);
CREATE INDEX IF NOT EXISTS idx_campaigns_created_at ON public.campaigns(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_campaigns_deadline ON public.campaigns(application_deadline);

-- =====================================================
-- 8. CAMPAIGN APPLICATIONS TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS public.campaign_applications (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    campaign_id uuid NOT NULL REFERENCES public.campaigns(id) ON DELETE CASCADE,
    blogger_id uuid NOT NULL REFERENCES public.blogger_profiles(id) ON DELETE CASCADE,
    cover_letter text,
    proposed_rate integer,
    proposed_deliverables text,
    portfolio_links text[],
    status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'rejected', 'completed', 'cancelled')),
    business_note text,
    blogger_note text,
    applied_at timestamptz NOT NULL DEFAULT now(),
    responded_at timestamptz,
    completed_at timestamptz,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    UNIQUE(campaign_id, blogger_id)
);

-- Indexes for campaign_applications
CREATE INDEX IF NOT EXISTS idx_campaign_applications_campaign_id ON public.campaign_applications(campaign_id);
CREATE INDEX IF NOT EXISTS idx_campaign_applications_blogger_id ON public.campaign_applications(blogger_id);
CREATE INDEX IF NOT EXISTS idx_campaign_applications_status ON public.campaign_applications(status);

-- =====================================================
-- 9. CAMPAIGN MATCHES TABLE (AI/Algorithm suggested)
-- =====================================================
CREATE TABLE IF NOT EXISTS public.campaign_matches (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    campaign_id uuid NOT NULL REFERENCES public.campaigns(id) ON DELETE CASCADE,
    blogger_id uuid NOT NULL REFERENCES public.blogger_profiles(id) ON DELETE CASCADE,
    match_score decimal(5,2), -- 0-100 score
    match_reasons text[],
    status text DEFAULT 'suggested' CHECK (status IN ('suggested', 'viewed', 'contacted', 'dismissed')),
    created_at timestamptz NOT NULL DEFAULT now(),
    UNIQUE(campaign_id, blogger_id)
);

CREATE INDEX IF NOT EXISTS idx_campaign_matches_campaign_id ON public.campaign_matches(campaign_id);
CREATE INDEX IF NOT EXISTS idx_campaign_matches_blogger_id ON public.campaign_matches(blogger_id);
CREATE INDEX IF NOT EXISTS idx_campaign_matches_score ON public.campaign_matches(match_score DESC);

-- =====================================================
-- 10. CONVERSATIONS TABLE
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

CREATE INDEX IF NOT EXISTS idx_conversations_campaign_id ON public.conversations(campaign_id);
CREATE INDEX IF NOT EXISTS idx_conversations_last_message_at ON public.conversations(last_message_at DESC);

-- =====================================================
-- 11. CONVERSATION PARTICIPANTS TABLE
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
-- 12. MESSAGES TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS public.messages (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    conversation_id uuid NOT NULL REFERENCES public.conversations(id) ON DELETE CASCADE,
    sender_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    body text,
    message_type text DEFAULT 'text' CHECK (message_type IN ('text', 'image', 'file', 'system')),
    status text DEFAULT 'sent' CHECK (status IN ('sent', 'delivered', 'read')),
    reply_to_id uuid REFERENCES public.messages(id) ON DELETE SET NULL,
    is_edited boolean DEFAULT false,
    edited_at timestamptz,
    created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_messages_conversation_id ON public.messages(conversation_id);
CREATE INDEX IF NOT EXISTS idx_messages_sender_id ON public.messages(sender_id);
CREATE INDEX IF NOT EXISTS idx_messages_created_at ON public.messages(created_at DESC);

-- =====================================================
-- 13. MESSAGE ATTACHMENTS TABLE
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
-- 14. NOTIFICATIONS TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS public.notifications (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    recipient_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    type text NOT NULL CHECK (type IN ('system', 'campaign', 'message', 'application', 'review', 'approval')),
    title text NOT NULL,
    body text,
    data jsonb DEFAULT '{}',
    is_read boolean DEFAULT false,
    read_at timestamptz,
    action_url text,
    created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_notifications_recipient_id ON public.notifications(recipient_id);
CREATE INDEX IF NOT EXISTS idx_notifications_is_read ON public.notifications(is_read);
CREATE INDEX IF NOT EXISTS idx_notifications_created_at ON public.notifications(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_notifications_type ON public.notifications(type);

-- =====================================================
-- 15. REGISTRATION REQUESTS TABLE (Admin Review)
-- =====================================================
CREATE TABLE IF NOT EXISTS public.registration_requests (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    role text NOT NULL CHECK (role IN ('business', 'blogger')),
    first_name text,
    last_name text,
    username text NOT NULL,
    national_id text NOT NULL,
    phone text NOT NULL,
    business_name text,
    business_address text,
    instagram_link text,
    followers_range text,
    status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
    admin_id uuid REFERENCES public.profiles(id),
    admin_note text,
    reviewed_at timestamptz,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_registration_requests_user_id ON public.registration_requests(user_id);
CREATE INDEX IF NOT EXISTS idx_registration_requests_status ON public.registration_requests(status);
CREATE INDEX IF NOT EXISTS idx_registration_requests_role ON public.registration_requests(role);

-- =====================================================
-- 16. REGISTRATION REQUEST MEDIA TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS public.registration_request_media (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    request_id uuid NOT NULL REFERENCES public.registration_requests(id) ON DELETE CASCADE,
    user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    file_path text NOT NULL,
    file_url text,
    file_type text,
    sort_order integer NOT NULL DEFAULT 0,
    created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_registration_request_media_request_id ON public.registration_request_media(request_id);

-- =====================================================
-- 17. REVIEW SUBMISSIONS TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS public.review_submissions (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    application_id uuid NOT NULL REFERENCES public.campaign_applications(id) ON DELETE CASCADE,
    campaign_id uuid NOT NULL REFERENCES public.campaigns(id) ON DELETE CASCADE,
    blogger_id uuid NOT NULL REFERENCES public.blogger_profiles(id) ON DELETE CASCADE,
    business_id uuid NOT NULL REFERENCES public.business_profiles(id) ON DELETE CASCADE,
    content_url text,
    caption text,
    metrics jsonb DEFAULT '{}', -- likes, comments, views, etc.
    status text DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'revision_requested')),
    business_feedback text,
    submitted_at timestamptz NOT NULL DEFAULT now(),
    reviewed_at timestamptz,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_review_submissions_application_id ON public.review_submissions(application_id);
CREATE INDEX IF NOT EXISTS idx_review_submissions_campaign_id ON public.review_submissions(campaign_id);
CREATE INDEX IF NOT EXISTS idx_review_submissions_blogger_id ON public.review_submissions(blogger_id);
CREATE INDEX IF NOT EXISTS idx_review_submissions_status ON public.review_submissions(status);

-- =====================================================
-- 18. REVIEW MEDIA TABLE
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
-- 19. REPORTS TABLE (Abuse/Issues)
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
-- 20. USERNAME LOOKUP TABLE (for login by username)
-- =====================================================
CREATE TABLE IF NOT EXISTS public.username_lookup (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
    username text NOT NULL UNIQUE,
    created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_username_lookup_username ON public.username_lookup(username);

-- =====================================================
-- 21. PUSH TOKENS TABLE (For Notifications)
-- =====================================================
CREATE TABLE IF NOT EXISTS public.push_tokens (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    profile_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    token text NOT NULL,
    device_type text CHECK (device_type IN ('ios', 'android', 'web')),
    is_active boolean DEFAULT true,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    UNIQUE(profile_id, token)
);

CREATE INDEX IF NOT EXISTS idx_push_tokens_profile_id ON public.push_tokens(profile_id);
CREATE INDEX IF NOT EXISTS idx_push_tokens_is_active ON public.push_tokens(is_active);

-- =====================================================
-- 22. UPDATED_AT TRIGGER FUNCTION
-- =====================================================
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- =====================================================
-- 23. TRIGGERS FOR UPDATED_AT
-- =====================================================
DROP TRIGGER IF EXISTS update_profiles_updated_at ON public.profiles;
CREATE TRIGGER update_profiles_updated_at
    BEFORE UPDATE ON public.profiles
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();

DROP TRIGGER IF EXISTS update_blogger_profiles_updated_at ON public.blogger_profiles;
CREATE TRIGGER update_blogger_profiles_updated_at
    BEFORE UPDATE ON public.blogger_profiles
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();

DROP TRIGGER IF EXISTS update_business_profiles_updated_at ON public.business_profiles;
CREATE TRIGGER update_business_profiles_updated_at
    BEFORE UPDATE ON public.business_profiles
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();

DROP TRIGGER IF EXISTS update_campaigns_updated_at ON public.campaigns;
CREATE TRIGGER update_campaigns_updated_at
    BEFORE UPDATE ON public.campaigns
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();

DROP TRIGGER IF EXISTS update_campaign_applications_updated_at ON public.campaign_applications;
CREATE TRIGGER update_campaign_applications_updated_at
    BEFORE UPDATE ON public.campaign_applications
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();

DROP TRIGGER IF EXISTS update_conversations_updated_at ON public.conversations;
CREATE TRIGGER update_conversations_updated_at
    BEFORE UPDATE ON public.conversations
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();

DROP TRIGGER IF EXISTS update_registration_requests_updated_at ON public.registration_requests;
CREATE TRIGGER update_registration_requests_updated_at
    BEFORE UPDATE ON public.registration_requests
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();

DROP TRIGGER IF EXISTS update_review_submissions_updated_at ON public.review_submissions;
CREATE TRIGGER update_review_submissions_updated_at
    BEFORE UPDATE ON public.review_submissions
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();

-- =====================================================
-- 24. UPDATE CONVERSATION LAST MESSAGE TRIGGER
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
-- 25. ENABLE ROW LEVEL SECURITY
-- =====================================================
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.blogger_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.business_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.business_locations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.campaigns ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.campaign_applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.campaign_matches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.conversation_participants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.message_attachments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.registration_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.registration_request_media ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.review_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.review_media ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.username_lookup ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.push_tokens ENABLE ROW LEVEL SECURITY;

-- =====================================================
-- 26. RLS POLICIES FOR PROFILES
-- =====================================================
DROP POLICY IF EXISTS "Users can insert own profile" ON public.profiles;
CREATE POLICY "Users can insert own profile"
ON public.profiles FOR INSERT TO authenticated
WITH CHECK (user_id = auth.uid());

DROP POLICY IF EXISTS "Users can view own profile" ON public.profiles;
CREATE POLICY "Users can view own profile"
ON public.profiles FOR SELECT TO authenticated
USING (user_id = auth.uid());

DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;
CREATE POLICY "Users can update own profile"
ON public.profiles FOR UPDATE TO authenticated
USING (user_id = auth.uid())
WITH CHECK (user_id = auth.uid());

-- =====================================================
-- 27. RLS POLICIES FOR BLOGGER PROFILES
-- =====================================================
DROP POLICY IF EXISTS "Users can insert own blogger profile" ON public.blogger_profiles;
CREATE POLICY "Users can insert own blogger profile"
ON public.blogger_profiles FOR INSERT TO authenticated
WITH CHECK (user_id = auth.uid());

DROP POLICY IF EXISTS "Approved blogger profiles are public" ON public.blogger_profiles;
CREATE POLICY "Approved blogger profiles are public"
ON public.blogger_profiles FOR SELECT TO authenticated
USING (
    user_id = auth.uid() OR
    EXISTS (
        SELECT 1 FROM public.profiles 
        WHERE profiles.user_id = blogger_profiles.user_id 
        AND profiles.status = 'approved'
    )
);

DROP POLICY IF EXISTS "Users can update own blogger profile" ON public.blogger_profiles;
CREATE POLICY "Users can update own blogger profile"
ON public.blogger_profiles FOR UPDATE TO authenticated
USING (user_id = auth.uid())
WITH CHECK (user_id = auth.uid());

-- =====================================================
-- 28. RLS POLICIES FOR BUSINESS PROFILES
-- =====================================================
DROP POLICY IF EXISTS "Users can insert own business profile" ON public.business_profiles;
CREATE POLICY "Users can insert own business profile"
ON public.business_profiles FOR INSERT TO authenticated
WITH CHECK (user_id = auth.uid());

DROP POLICY IF EXISTS "Approved business profiles are public" ON public.business_profiles;
CREATE POLICY "Approved business profiles are public"
ON public.business_profiles FOR SELECT TO authenticated
USING (
    user_id = auth.uid() OR
    EXISTS (
        SELECT 1 FROM public.profiles 
        WHERE profiles.user_id = business_profiles.user_id 
        AND profiles.status = 'approved'
    )
);

DROP POLICY IF EXISTS "Users can update own business profile" ON public.business_profiles;
CREATE POLICY "Users can update own business profile"
ON public.business_profiles FOR UPDATE TO authenticated
USING (user_id = auth.uid())
WITH CHECK (user_id = auth.uid());

-- =====================================================
-- 29. RLS POLICIES FOR CAMPAIGNS
-- =====================================================
DROP POLICY IF EXISTS "Businesses can insert own campaigns" ON public.campaigns;
CREATE POLICY "Businesses can insert own campaigns"
ON public.campaigns FOR INSERT TO authenticated
WITH CHECK (
    EXISTS (
        SELECT 1 FROM public.business_profiles 
        WHERE business_profiles.id = business_id 
        AND business_profiles.user_id = auth.uid()
    )
);

DROP POLICY IF EXISTS "Active campaigns are public" ON public.campaigns;
CREATE POLICY "Active campaigns are public"
ON public.campaigns FOR SELECT TO authenticated
USING (
    status = 'active' OR
    EXISTS (
        SELECT 1 FROM public.business_profiles 
        WHERE business_profiles.id = business_id 
        AND business_profiles.user_id = auth.uid()
    )
);

DROP POLICY IF EXISTS "Businesses can update own campaigns" ON public.campaigns;
CREATE POLICY "Businesses can update own campaigns"
ON public.campaigns FOR UPDATE TO authenticated
USING (
    EXISTS (
        SELECT 1 FROM public.business_profiles 
        WHERE business_profiles.id = business_id 
        AND business_profiles.user_id = auth.uid()
    )
);

DROP POLICY IF EXISTS "Businesses can delete own campaigns" ON public.campaigns;
CREATE POLICY "Businesses can delete own campaigns"
ON public.campaigns FOR DELETE TO authenticated
USING (
    EXISTS (
        SELECT 1 FROM public.business_profiles 
        WHERE business_profiles.id = business_id 
        AND business_profiles.user_id = auth.uid()
    )
);

-- =====================================================
-- 30. RLS POLICIES FOR CAMPAIGN APPLICATIONS
-- =====================================================
DROP POLICY IF EXISTS "Bloggers can apply to campaigns" ON public.campaign_applications;
CREATE POLICY "Bloggers can apply to campaigns"
ON public.campaign_applications FOR INSERT TO authenticated
WITH CHECK (
    EXISTS (
        SELECT 1 FROM public.blogger_profiles 
        WHERE blogger_profiles.id = blogger_id 
        AND blogger_profiles.user_id = auth.uid()
    )
);

DROP POLICY IF EXISTS "Users can view relevant applications" ON public.campaign_applications;
CREATE POLICY "Users can view relevant applications"
ON public.campaign_applications FOR SELECT TO authenticated
USING (
    -- Blogger can see their own applications
    EXISTS (
        SELECT 1 FROM public.blogger_profiles 
        WHERE blogger_profiles.id = blogger_id 
        AND blogger_profiles.user_id = auth.uid()
    ) OR
    -- Business can see applications to their campaigns
    EXISTS (
        SELECT 1 FROM public.campaigns c
        JOIN public.business_profiles bp ON bp.id = c.business_id
        WHERE c.id = campaign_id 
        AND bp.user_id = auth.uid()
    )
);

DROP POLICY IF EXISTS "Users can update relevant applications" ON public.campaign_applications;
CREATE POLICY "Users can update relevant applications"
ON public.campaign_applications FOR UPDATE TO authenticated
USING (
    EXISTS (
        SELECT 1 FROM public.blogger_profiles 
        WHERE blogger_profiles.id = blogger_id 
        AND blogger_profiles.user_id = auth.uid()
    ) OR
    EXISTS (
        SELECT 1 FROM public.campaigns c
        JOIN public.business_profiles bp ON bp.id = c.business_id
        WHERE c.id = campaign_id 
        AND bp.user_id = auth.uid()
    )
);

-- =====================================================
-- 31. RLS POLICIES FOR CONVERSATIONS & MESSAGES
-- =====================================================
DROP POLICY IF EXISTS "Participants can view conversations" ON public.conversations;
CREATE POLICY "Participants can view conversations"
ON public.conversations FOR SELECT TO authenticated
USING (
    EXISTS (
        SELECT 1 FROM public.conversation_participants cp
        JOIN public.profiles p ON p.id = cp.profile_id
        WHERE cp.conversation_id = id 
        AND p.user_id = auth.uid()
    )
);

DROP POLICY IF EXISTS "Participants can create conversations" ON public.conversations;
CREATE POLICY "Participants can create conversations"
ON public.conversations FOR INSERT TO authenticated
WITH CHECK (true);

DROP POLICY IF EXISTS "Participants can view messages" ON public.messages;
CREATE POLICY "Participants can view messages"
ON public.messages FOR SELECT TO authenticated
USING (
    EXISTS (
        SELECT 1 FROM public.conversation_participants cp
        JOIN public.profiles p ON p.id = cp.profile_id
        WHERE cp.conversation_id = conversation_id 
        AND p.user_id = auth.uid()
    )
);

DROP POLICY IF EXISTS "Participants can send messages" ON public.messages;
CREATE POLICY "Participants can send messages"
ON public.messages FOR INSERT TO authenticated
WITH CHECK (
    EXISTS (
        SELECT 1 FROM public.profiles 
        WHERE profiles.id = sender_id 
        AND profiles.user_id = auth.uid()
    )
);

DROP POLICY IF EXISTS "Users can manage their participation" ON public.conversation_participants;
CREATE POLICY "Users can manage their participation"
ON public.conversation_participants FOR ALL TO authenticated
USING (
    EXISTS (
        SELECT 1 FROM public.profiles 
        WHERE profiles.id = profile_id 
        AND profiles.user_id = auth.uid()
    )
);

-- =====================================================
-- 32. RLS POLICIES FOR NOTIFICATIONS
-- =====================================================
DROP POLICY IF EXISTS "Users can view own notifications" ON public.notifications;
CREATE POLICY "Users can view own notifications"
ON public.notifications FOR SELECT TO authenticated
USING (
    EXISTS (
        SELECT 1 FROM public.profiles 
        WHERE profiles.id = recipient_id 
        AND profiles.user_id = auth.uid()
    )
);

DROP POLICY IF EXISTS "Users can update own notifications" ON public.notifications;
CREATE POLICY "Users can update own notifications"
ON public.notifications FOR UPDATE TO authenticated
USING (
    EXISTS (
        SELECT 1 FROM public.profiles 
        WHERE profiles.id = recipient_id 
        AND profiles.user_id = auth.uid()
    )
);

-- =====================================================
-- 33. RLS POLICIES FOR REGISTRATION REQUESTS
-- =====================================================
DROP POLICY IF EXISTS "Users can insert own registration request" ON public.registration_requests;
CREATE POLICY "Users can insert own registration request"
ON public.registration_requests FOR INSERT TO authenticated
WITH CHECK (user_id = auth.uid());

DROP POLICY IF EXISTS "Users can view own registration requests" ON public.registration_requests;
CREATE POLICY "Users can view own registration requests"
ON public.registration_requests FOR SELECT TO authenticated
USING (user_id = auth.uid());

-- =====================================================
-- 34. RLS POLICIES FOR USERNAME LOOKUP
-- =====================================================
DROP POLICY IF EXISTS "Users can insert own username lookup" ON public.username_lookup;
CREATE POLICY "Users can insert own username lookup"
ON public.username_lookup FOR INSERT TO authenticated
WITH CHECK (user_id = auth.uid());

DROP POLICY IF EXISTS "Anyone can lookup username" ON public.username_lookup;
CREATE POLICY "Anyone can lookup username"
ON public.username_lookup FOR SELECT TO anon, authenticated
USING (true);

-- =====================================================
-- 35. RLS POLICIES FOR PUSH TOKENS
-- =====================================================
DROP POLICY IF EXISTS "Users can manage own push tokens" ON public.push_tokens;
CREATE POLICY "Users can manage own push tokens"
ON public.push_tokens FOR ALL TO authenticated
USING (
    EXISTS (
        SELECT 1 FROM public.profiles 
        WHERE profiles.id = profile_id 
        AND profiles.user_id = auth.uid()
    )
);

-- =====================================================
-- 36. HELPER FUNCTIONS
-- =====================================================

-- Get user_id by username (for login)
CREATE OR REPLACE FUNCTION public.get_user_id_by_username(p_username text)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    v_user_id uuid;
BEGIN
    SELECT user_id INTO v_user_id
    FROM public.username_lookup
    WHERE username = lower(trim(p_username));
    
    RETURN v_user_id;
END;
$$;

-- Check username availability
CREATE OR REPLACE FUNCTION public.check_username_available(p_username text)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    RETURN NOT EXISTS (
        SELECT 1 FROM public.profiles WHERE username = lower(trim(p_username))
    );
END;
$$;

-- Check phone availability
CREATE OR REPLACE FUNCTION public.check_phone_available(p_phone text)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    RETURN NOT EXISTS (
        SELECT 1 FROM public.profiles WHERE phone = p_phone
    );
END;
$$;

-- Check national_id availability
CREATE OR REPLACE FUNCTION public.check_national_id_available(p_national_id text)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    RETURN NOT EXISTS (
        SELECT 1 FROM public.profiles WHERE national_id = p_national_id
    );
END;
$$;

-- Get profile by user_id
CREATE OR REPLACE FUNCTION public.get_profile_by_user_id(p_user_id uuid)
RETURNS public.profiles
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    v_profile public.profiles;
BEGIN
    SELECT * INTO v_profile
    FROM public.profiles
    WHERE user_id = p_user_id;
    
    RETURN v_profile;
END;
$$;

-- =====================================================
-- 37. GRANT PERMISSIONS
-- =====================================================
GRANT USAGE ON SCHEMA public TO anon, authenticated;

-- Tables
GRANT ALL ON public.profiles TO authenticated;
GRANT ALL ON public.blogger_profiles TO authenticated;
GRANT ALL ON public.business_profiles TO authenticated;
GRANT ALL ON public.business_locations TO authenticated;
GRANT ALL ON public.campaigns TO authenticated;
GRANT ALL ON public.campaign_applications TO authenticated;
GRANT ALL ON public.campaign_matches TO authenticated;
GRANT ALL ON public.conversations TO authenticated;
GRANT ALL ON public.conversation_participants TO authenticated;
GRANT ALL ON public.messages TO authenticated;
GRANT ALL ON public.message_attachments TO authenticated;
GRANT ALL ON public.notifications TO authenticated;
GRANT ALL ON public.registration_requests TO authenticated;
GRANT ALL ON public.registration_request_media TO authenticated;
GRANT ALL ON public.review_submissions TO authenticated;
GRANT ALL ON public.review_media TO authenticated;
GRANT ALL ON public.reports TO authenticated;
GRANT ALL ON public.username_lookup TO anon, authenticated;
GRANT ALL ON public.push_tokens TO authenticated;

-- Functions
GRANT EXECUTE ON FUNCTION public.get_user_id_by_username TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.check_username_available TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.check_phone_available TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.check_national_id_available TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_profile_by_user_id TO authenticated;

-- =====================================================
-- 38. STORAGE BUCKETS (Run via Dashboard or use these policies)
-- =====================================================
-- Create these buckets in Supabase Dashboard > Storage:
-- 1. avatars (public)
-- 2. campaign-media (public)
-- 3. message-attachments (private)
-- 4. registration-media (private)
-- 5. review-media (private)

-- Sample storage policies (apply via Dashboard):
-- INSERT: (bucket_id = 'avatars' AND auth.uid()::text = (storage.foldername(name))[1])
-- SELECT: (bucket_id = 'avatars')
-- UPDATE: (bucket_id = 'avatars' AND auth.uid()::text = (storage.foldername(name))[1])
-- DELETE: (bucket_id = 'avatars' AND auth.uid()::text = (storage.foldername(name))[1])

-- =====================================================
-- VERIFICATION QUERIES (Run to confirm setup)
-- =====================================================
-- SELECT table_name FROM information_schema.tables WHERE table_schema = 'public' ORDER BY table_name;
-- SELECT * FROM pg_policies WHERE schemaname = 'public' ORDER BY tablename, policyname;
-- SELECT routine_name FROM information_schema.routines WHERE routine_schema = 'public';
