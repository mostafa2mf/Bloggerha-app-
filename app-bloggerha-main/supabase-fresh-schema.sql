-- =====================================================
-- Bloggerha Fresh Database Schema
-- For NEW Supabase Project: tugtxhyikpobbtxoeuna
-- =====================================================
-- Run this ENTIRE script in Supabase SQL Editor
-- This is a CLEAN setup for a brand new database
-- =====================================================

-- =====================================================
-- 1. EXTENSIONS
-- =====================================================
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =====================================================
-- 2. PROFILES TABLE (Global Identity)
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
    status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'blocked')),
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
-- 3. REGISTRATION REQUESTS TABLE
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
    admin_note text,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
);

-- Indexes for registration_requests
CREATE INDEX IF NOT EXISTS idx_registration_requests_user_id ON public.registration_requests(user_id);
CREATE INDEX IF NOT EXISTS idx_registration_requests_status ON public.registration_requests(status);
CREATE INDEX IF NOT EXISTS idx_registration_requests_role ON public.registration_requests(role);

-- =====================================================
-- 4. REGISTRATION REQUEST PHOTOS TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS public.registration_request_photos (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    request_id uuid NOT NULL REFERENCES public.registration_requests(id) ON DELETE CASCADE,
    user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    file_path text NOT NULL,
    file_url text,
    sort_order integer NOT NULL DEFAULT 0,
    created_at timestamptz NOT NULL DEFAULT now()
);

-- Indexes for registration_request_photos
CREATE INDEX IF NOT EXISTS idx_registration_request_photos_request_id ON public.registration_request_photos(request_id);
CREATE INDEX IF NOT EXISTS idx_registration_request_photos_user_id ON public.registration_request_photos(user_id);

-- =====================================================
-- 5. BUSINESS PROFILES TABLE (Approved Only)
-- =====================================================
CREATE TABLE IF NOT EXISTS public.business_profiles (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
    first_name text,
    last_name text,
    username text NOT NULL UNIQUE,
    national_id text NOT NULL UNIQUE,
    phone text NOT NULL UNIQUE,
    business_name text NOT NULL,
    business_address text,
    instagram_link text,
    status text NOT NULL DEFAULT 'approved' CHECK (status IN ('approved')),
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
);

-- Indexes for business_profiles
CREATE INDEX IF NOT EXISTS idx_business_profiles_user_id ON public.business_profiles(user_id);
CREATE INDEX IF NOT EXISTS idx_business_profiles_username ON public.business_profiles(username);

-- =====================================================
-- 6. BLOGGER PROFILES TABLE (Approved Only)
-- =====================================================
CREATE TABLE IF NOT EXISTS public.blogger_profiles (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
    first_name text,
    last_name text,
    username text NOT NULL UNIQUE,
    national_id text NOT NULL UNIQUE,
    phone text NOT NULL UNIQUE,
    instagram_link text,
    followers_range text NOT NULL,
    status text NOT NULL DEFAULT 'approved' CHECK (status IN ('approved')),
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
);

-- Indexes for blogger_profiles
CREATE INDEX IF NOT EXISTS idx_blogger_profiles_user_id ON public.blogger_profiles(user_id);
CREATE INDEX IF NOT EXISTS idx_blogger_profiles_username ON public.blogger_profiles(username);

-- =====================================================
-- 7. USERNAME LOOKUP TABLE (for login by username)
-- =====================================================
CREATE TABLE IF NOT EXISTS public.username_lookup (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
    username text NOT NULL UNIQUE,
    created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_username_lookup_username ON public.username_lookup(username);

-- =====================================================
-- 8. UPDATED_AT TRIGGER FUNCTION
-- =====================================================
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- =====================================================
-- 9. TRIGGERS FOR UPDATED_AT
-- =====================================================
DROP TRIGGER IF EXISTS update_profiles_updated_at ON public.profiles;
CREATE TRIGGER update_profiles_updated_at
    BEFORE UPDATE ON public.profiles
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();

DROP TRIGGER IF EXISTS update_registration_requests_updated_at ON public.registration_requests;
CREATE TRIGGER update_registration_requests_updated_at
    BEFORE UPDATE ON public.registration_requests
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();

DROP TRIGGER IF EXISTS update_business_profiles_updated_at ON public.business_profiles;
CREATE TRIGGER update_business_profiles_updated_at
    BEFORE UPDATE ON public.business_profiles
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();

DROP TRIGGER IF EXISTS update_blogger_profiles_updated_at ON public.blogger_profiles;
CREATE TRIGGER update_blogger_profiles_updated_at
    BEFORE UPDATE ON public.blogger_profiles
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();

-- =====================================================
-- 10. ENABLE ROW LEVEL SECURITY
-- =====================================================
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.registration_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.registration_request_photos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.business_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.blogger_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.username_lookup ENABLE ROW LEVEL SECURITY;

-- =====================================================
-- 11. RLS POLICIES FOR PROFILES
-- =====================================================
DROP POLICY IF EXISTS "Users can insert own profile" ON public.profiles;
CREATE POLICY "Users can insert own profile"
ON public.profiles FOR INSERT TO authenticated
WITH CHECK (user_id = auth.uid());

DROP POLICY IF EXISTS "Users can view own profile" ON public.profiles;
CREATE POLICY "Users can view own profile"
ON public.profiles FOR SELECT TO authenticated
USING (user_id = auth.uid());

DROP POLICY IF EXISTS "Users can update own profile limited" ON public.profiles;
CREATE POLICY "Users can update own profile limited"
ON public.profiles FOR UPDATE TO authenticated
USING (user_id = auth.uid())
WITH CHECK (user_id = auth.uid());

-- =====================================================
-- 12. RLS POLICIES FOR REGISTRATION REQUESTS
-- =====================================================
DROP POLICY IF EXISTS "Users can insert own registration request" ON public.registration_requests;
CREATE POLICY "Users can insert own registration request"
ON public.registration_requests FOR INSERT TO authenticated
WITH CHECK (user_id = auth.uid());

DROP POLICY IF EXISTS "Users can view own registration requests" ON public.registration_requests;
CREATE POLICY "Users can view own registration requests"
ON public.registration_requests FOR SELECT TO authenticated
USING (user_id = auth.uid());

DROP POLICY IF EXISTS "Users can update own pending requests" ON public.registration_requests;
CREATE POLICY "Users can update own pending requests"
ON public.registration_requests FOR UPDATE TO authenticated
USING (user_id = auth.uid() AND status = 'pending')
WITH CHECK (user_id = auth.uid());

-- =====================================================
-- 13. RLS POLICIES FOR REGISTRATION REQUEST PHOTOS
-- =====================================================
DROP POLICY IF EXISTS "Users can insert own photos" ON public.registration_request_photos;
CREATE POLICY "Users can insert own photos"
ON public.registration_request_photos FOR INSERT TO authenticated
WITH CHECK (user_id = auth.uid());

DROP POLICY IF EXISTS "Users can view own photos" ON public.registration_request_photos;
CREATE POLICY "Users can view own photos"
ON public.registration_request_photos FOR SELECT TO authenticated
USING (user_id = auth.uid());

DROP POLICY IF EXISTS "Users can delete own photos" ON public.registration_request_photos;
CREATE POLICY "Users can delete own photos"
ON public.registration_request_photos FOR DELETE TO authenticated
USING (user_id = auth.uid());

-- =====================================================
-- 14. RLS POLICIES FOR BUSINESS PROFILES
-- =====================================================
DROP POLICY IF EXISTS "Users can view own business profile" ON public.business_profiles;
CREATE POLICY "Users can view own business profile"
ON public.business_profiles FOR SELECT TO authenticated
USING (user_id = auth.uid());

DROP POLICY IF EXISTS "Users can update own business profile" ON public.business_profiles;
CREATE POLICY "Users can update own business profile"
ON public.business_profiles FOR UPDATE TO authenticated
USING (user_id = auth.uid())
WITH CHECK (user_id = auth.uid());

-- =====================================================
-- 15. RLS POLICIES FOR BLOGGER PROFILES
-- =====================================================
DROP POLICY IF EXISTS "Users can view own blogger profile" ON public.blogger_profiles;
CREATE POLICY "Users can view own blogger profile"
ON public.blogger_profiles FOR SELECT TO authenticated
USING (user_id = auth.uid());

DROP POLICY IF EXISTS "Users can update own blogger profile" ON public.blogger_profiles;
CREATE POLICY "Users can update own blogger profile"
ON public.blogger_profiles FOR UPDATE TO authenticated
USING (user_id = auth.uid())
WITH CHECK (user_id = auth.uid());

-- =====================================================
-- 16. RLS POLICIES FOR USERNAME LOOKUP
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
-- 17. FUNCTION: Get user_id by username (for login)
-- =====================================================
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

-- =====================================================
-- 18. FUNCTION: Check username availability
-- =====================================================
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

-- =====================================================
-- 19. FUNCTION: Check phone availability
-- =====================================================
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

-- =====================================================
-- 20. FUNCTION: Check national_id availability
-- =====================================================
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

-- =====================================================
-- 21. GRANT PERMISSIONS
-- =====================================================
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT ALL ON public.profiles TO authenticated;
GRANT ALL ON public.registration_requests TO authenticated;
GRANT ALL ON public.registration_request_photos TO authenticated;
GRANT ALL ON public.business_profiles TO authenticated;
GRANT ALL ON public.blogger_profiles TO authenticated;
GRANT ALL ON public.username_lookup TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_user_id_by_username TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.check_username_available TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.check_phone_available TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.check_national_id_available TO anon, authenticated;

-- =====================================================
-- 22. STORAGE BUCKET (Run in Supabase Dashboard > Storage)
-- =====================================================
-- Create bucket: registration-media
-- Make it private (not public)
-- Add policy: Users can upload to their own folder
-- Add policy: Users can view their own files

-- Storage policies (run in SQL or set via dashboard):
-- INSERT policy for authenticated users:
--   (bucket_id = 'registration-media' AND auth.uid()::text = (storage.foldername(name))[1])
-- SELECT policy for authenticated users:
--   (bucket_id = 'registration-media' AND auth.uid()::text = (storage.foldername(name))[1])
-- DELETE policy for authenticated users:
--   (bucket_id = 'registration-media' AND auth.uid()::text = (storage.foldername(name))[1])

-- =====================================================
-- VERIFICATION (run these after setup to confirm)
-- =====================================================
-- SELECT table_name FROM information_schema.tables WHERE table_schema = 'public';
-- SELECT * FROM pg_policies WHERE schemaname = 'public';
