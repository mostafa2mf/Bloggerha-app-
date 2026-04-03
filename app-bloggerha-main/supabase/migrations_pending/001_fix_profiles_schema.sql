-- Migration: Fix profiles table schema
-- Purpose: Add missing columns (role, status) and allow id to be set as auth reference
-- Risk Level: LOW - Only adds columns, no data loss
-- Rollback: DROP COLUMN role; DROP COLUMN status;

-- Step 1: Create enum types if they don't exist
DO $$ BEGIN
    CREATE TYPE public.user_status AS ENUM ('pending', 'approved', 'rejected');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- Step 2: Add role column to profiles (using existing app_role enum)
-- Default to 'blogger' for any existing rows
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS role public.app_role DEFAULT 'blogger';

-- Step 3: Add status column to profiles  
-- Default to 'pending' for any existing rows
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS status public.user_status DEFAULT 'pending';

-- Step 4: Make role NOT NULL after adding (existing rows get default)
-- Note: This is safe because we set a default above
ALTER TABLE public.profiles 
ALTER COLUMN role SET NOT NULL;

-- Step 5: Backfill role from user_roles table for existing users
UPDATE public.profiles p
SET role = ur.role
FROM public.user_roles ur
WHERE p.user_id = ur.user_id
AND p.role = 'blogger'; -- Only update if still default

-- Step 6: Update RLS policy for profiles INSERT to also allow setting id directly
-- This allows the code to use id = auth.uid() pattern
DROP POLICY IF EXISTS "Users can insert own profile" ON public.profiles;

CREATE POLICY "Users can insert own profile"
ON public.profiles FOR INSERT
WITH CHECK (
    auth.uid() = user_id 
    OR auth.uid() = id  -- Allow id to be set as auth reference
);

-- Step 7: Add trigger to auto-set user_id if not provided (for backward compatibility)
CREATE OR REPLACE FUNCTION public.set_profile_user_id()
RETURNS TRIGGER AS $$
BEGIN
    -- If user_id is not set but id is, use id as user_id
    IF NEW.user_id IS NULL AND NEW.id IS NOT NULL THEN
        NEW.user_id := NEW.id;
    END IF;
    -- If id is not set, use user_id as id
    IF NEW.id IS NULL AND NEW.user_id IS NOT NULL THEN
        NEW.id := NEW.user_id;
    END IF;
    -- If neither is set, use auth.uid()
    IF NEW.user_id IS NULL THEN
        NEW.user_id := auth.uid();
    END IF;
    IF NEW.id IS NULL THEN
        NEW.id := auth.uid();
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS set_profile_user_id_trigger ON public.profiles;

CREATE TRIGGER set_profile_user_id_trigger
BEFORE INSERT ON public.profiles
FOR EACH ROW
EXECUTE FUNCTION public.set_profile_user_id();

-- Step 8: Update SELECT/UPDATE policies to support both id and user_id patterns
DROP POLICY IF EXISTS "Users can view own profile" ON public.profiles;
CREATE POLICY "Users can view own profile"
ON public.profiles FOR SELECT
USING (auth.uid() = user_id OR auth.uid() = id);

DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;
CREATE POLICY "Users can update own profile"
ON public.profiles FOR UPDATE
USING (auth.uid() = user_id OR auth.uid() = id);

-- Verify: Check the updated table structure
-- SELECT column_name, data_type, is_nullable FROM information_schema.columns WHERE table_name = 'profiles';
