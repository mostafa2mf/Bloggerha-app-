-- Migration: Backfill missing business_profiles for existing business users
-- Purpose: Create business_profiles rows for any users with role='business' who don't have one
-- Risk Level: LOW - Only inserts missing data
-- Rollback: DELETE FROM business_profiles WHERE created_at > [migration_timestamp];

-- Step 1: Insert business_profiles for business users that don't have one
INSERT INTO public.business_profiles (user_id, business_name, brand_name, created_at, updated_at)
SELECT 
    p.user_id,
    COALESCE(p.full_name, 'Unknown Business') as business_name,
    COALESCE(p.full_name, 'Unknown Business') as brand_name,
    p.created_at,
    NOW()
FROM public.profiles p
LEFT JOIN public.business_profiles bp ON bp.user_id = p.user_id
WHERE p.role = 'business'
AND bp.id IS NULL;

-- Step 2: Also check user_roles table for business users
INSERT INTO public.business_profiles (user_id, business_name, brand_name, created_at, updated_at)
SELECT 
    ur.user_id,
    COALESCE(p.full_name, 'Unknown Business') as business_name,
    COALESCE(p.full_name, 'Unknown Business') as brand_name,
    ur.created_at,
    NOW()
FROM public.user_roles ur
LEFT JOIN public.profiles p ON p.user_id = ur.user_id
LEFT JOIN public.business_profiles bp ON bp.user_id = ur.user_id
WHERE ur.role = 'business'
AND bp.id IS NULL
ON CONFLICT (user_id) DO NOTHING;

-- Step 3: Insert blogger_profiles for blogger users that don't have one
INSERT INTO public.blogger_profiles (user_id, display_name, created_at, updated_at)
SELECT 
    p.user_id,
    p.full_name as display_name,
    p.created_at,
    NOW()
FROM public.profiles p
LEFT JOIN public.blogger_profiles bp ON bp.user_id = p.user_id
WHERE p.role = 'blogger'
AND bp.id IS NULL;

-- Step 4: Also check user_roles table for blogger users
INSERT INTO public.blogger_profiles (user_id, display_name, created_at, updated_at)
SELECT 
    ur.user_id,
    p.full_name as display_name,
    ur.created_at,
    NOW()
FROM public.user_roles ur
LEFT JOIN public.profiles p ON p.user_id = ur.user_id
LEFT JOIN public.blogger_profiles bp ON bp.user_id = ur.user_id
WHERE ur.role = 'blogger'
AND bp.id IS NULL
ON CONFLICT (user_id) DO NOTHING;

-- Step 5: Ensure user_roles entries exist for all profile roles
INSERT INTO public.user_roles (user_id, role)
SELECT user_id, role
FROM public.profiles
WHERE role IS NOT NULL
ON CONFLICT (user_id, role) DO NOTHING;

-- Verify: Check for any orphaned profiles
-- SELECT p.user_id, p.role FROM profiles p 
-- LEFT JOIN blogger_profiles bp ON bp.user_id = p.user_id AND p.role = 'blogger'
-- LEFT JOIN business_profiles bsp ON bsp.user_id = p.user_id AND p.role = 'business'
-- WHERE (p.role = 'blogger' AND bp.id IS NULL) OR (p.role = 'business' AND bsp.id IS NULL);
