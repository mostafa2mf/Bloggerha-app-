-- Migration: Fix business_profiles table schema
-- Purpose: Add missing columns and create aliases for renamed columns
-- Risk Level: LOW - Only adds columns, preserves existing data
-- Rollback: DROP the added columns

-- Step 1: Add brand_name as alias for business_name (keep both for compatibility)
-- This allows code using 'brand_name' to work while preserving 'business_name'
ALTER TABLE public.business_profiles
ADD COLUMN IF NOT EXISTS brand_name TEXT;

-- Step 2: Backfill brand_name from business_name for existing rows
UPDATE public.business_profiles
SET brand_name = business_name
WHERE brand_name IS NULL AND business_name IS NOT NULL;

-- Step 3: Create trigger to sync brand_name <-> business_name
CREATE OR REPLACE FUNCTION public.sync_business_names()
RETURNS TRIGGER AS $$
BEGIN
    -- If brand_name is set but business_name is not, copy it
    IF NEW.brand_name IS NOT NULL AND (NEW.business_name IS NULL OR NEW.business_name = '') THEN
        NEW.business_name := NEW.brand_name;
    END IF;
    -- If business_name is set but brand_name is not, copy it
    IF NEW.business_name IS NOT NULL AND (NEW.brand_name IS NULL OR NEW.brand_name = '') THEN
        NEW.brand_name := NEW.business_name;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS sync_business_names_trigger ON public.business_profiles;

CREATE TRIGGER sync_business_names_trigger
BEFORE INSERT OR UPDATE ON public.business_profiles
FOR EACH ROW
EXECUTE FUNCTION public.sync_business_names();

-- Step 4: Add missing columns for business profile details
ALTER TABLE public.business_profiles
ADD COLUMN IF NOT EXISTS industry TEXT;

ALTER TABLE public.business_profiles
ADD COLUMN IF NOT EXISTS website_url TEXT;

ALTER TABLE public.business_profiles
ADD COLUMN IF NOT EXISTS instagram_handle TEXT;

ALTER TABLE public.business_profiles
ADD COLUMN IF NOT EXISTS company_size TEXT;

ALTER TABLE public.business_profiles
ADD COLUMN IF NOT EXISTS contact_person_name TEXT;

ALTER TABLE public.business_profiles
ADD COLUMN IF NOT EXISTS contact_person_role TEXT;

ALTER TABLE public.business_profiles
ADD COLUMN IF NOT EXISTS contact_email TEXT;

ALTER TABLE public.business_profiles
ADD COLUMN IF NOT EXISTS contact_phone TEXT;

ALTER TABLE public.business_profiles
ADD COLUMN IF NOT EXISTS brand_description TEXT;

-- Step 5: Backfill from existing columns where applicable
UPDATE public.business_profiles
SET website_url = website
WHERE website_url IS NULL AND website IS NOT NULL;

UPDATE public.business_profiles
SET instagram_handle = instagram_url
WHERE instagram_handle IS NULL AND instagram_url IS NOT NULL;

UPDATE public.business_profiles
SET brand_description = description
WHERE brand_description IS NULL AND description IS NOT NULL;

-- Step 6: Create trigger to sync old/new column names on insert/update
CREATE OR REPLACE FUNCTION public.sync_business_profile_columns()
RETURNS TRIGGER AS $$
BEGIN
    -- Sync website_url <-> website
    IF NEW.website_url IS NOT NULL AND NEW.website IS NULL THEN
        NEW.website := NEW.website_url;
    ELSIF NEW.website IS NOT NULL AND NEW.website_url IS NULL THEN
        NEW.website_url := NEW.website;
    END IF;
    
    -- Sync instagram_handle <-> instagram_url
    IF NEW.instagram_handle IS NOT NULL AND NEW.instagram_url IS NULL THEN
        NEW.instagram_url := NEW.instagram_handle;
    ELSIF NEW.instagram_url IS NOT NULL AND NEW.instagram_handle IS NULL THEN
        NEW.instagram_handle := NEW.instagram_url;
    END IF;
    
    -- Sync brand_description <-> description
    IF NEW.brand_description IS NOT NULL AND NEW.description IS NULL THEN
        NEW.description := NEW.brand_description;
    ELSIF NEW.description IS NOT NULL AND NEW.brand_description IS NULL THEN
        NEW.brand_description := NEW.description;
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS sync_business_profile_columns_trigger ON public.business_profiles;

CREATE TRIGGER sync_business_profile_columns_trigger
BEFORE INSERT OR UPDATE ON public.business_profiles
FOR EACH ROW
EXECUTE FUNCTION public.sync_business_profile_columns();

-- Verify: Check the updated table structure
-- SELECT column_name, data_type FROM information_schema.columns WHERE table_name = 'business_profiles' ORDER BY ordinal_position;
