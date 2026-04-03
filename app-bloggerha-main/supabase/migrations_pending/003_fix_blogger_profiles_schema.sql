-- Migration: Fix blogger_profiles table schema
-- Purpose: Add missing columns for enhanced blogger profiles
-- Risk Level: LOW - Only adds columns, preserves existing data
-- Rollback: DROP the added columns

-- Step 1: Add display_name column
ALTER TABLE public.blogger_profiles
ADD COLUMN IF NOT EXISTS display_name TEXT;

-- Step 2: Add location columns
ALTER TABLE public.blogger_profiles
ADD COLUMN IF NOT EXISTS city TEXT;

ALTER TABLE public.blogger_profiles
ADD COLUMN IF NOT EXISTS country TEXT DEFAULT 'Iran';

-- Step 3: Add social media handle columns (aliases for existing url columns)
ALTER TABLE public.blogger_profiles
ADD COLUMN IF NOT EXISTS instagram_handle TEXT;

ALTER TABLE public.blogger_profiles
ADD COLUMN IF NOT EXISTS tiktok_handle TEXT;

ALTER TABLE public.blogger_profiles
ADD COLUMN IF NOT EXISTS youtube_handle TEXT;

-- Step 4: Add follower count columns for each platform
ALTER TABLE public.blogger_profiles
ADD COLUMN IF NOT EXISTS followers_instagram INTEGER;

ALTER TABLE public.blogger_profiles
ADD COLUMN IF NOT EXISTS followers_tiktok INTEGER;

ALTER TABLE public.blogger_profiles
ADD COLUMN IF NOT EXISTS followers_youtube INTEGER;

-- Step 5: Add platform and niche columns
ALTER TABLE public.blogger_profiles
ADD COLUMN IF NOT EXISTS primary_platform TEXT DEFAULT 'instagram';

ALTER TABLE public.blogger_profiles
ADD COLUMN IF NOT EXISTS content_niche TEXT;

-- Step 6: Add engagement and demographic columns
ALTER TABLE public.blogger_profiles
ADD COLUMN IF NOT EXISTS engagement_rate NUMERIC;

ALTER TABLE public.blogger_profiles
ADD COLUMN IF NOT EXISTS gender TEXT;

ALTER TABLE public.blogger_profiles
ADD COLUMN IF NOT EXISTS birth_year INTEGER;

-- Step 7: Add rate card columns
ALTER TABLE public.blogger_profiles
ADD COLUMN IF NOT EXISTS rate_card_min NUMERIC;

ALTER TABLE public.blogger_profiles
ADD COLUMN IF NOT EXISTS rate_card_max NUMERIC;

-- Step 8: Backfill from existing columns
-- Sync instagram_handle from instagram_url
UPDATE public.blogger_profiles
SET instagram_handle = instagram_url
WHERE instagram_handle IS NULL AND instagram_url IS NOT NULL;

-- Sync followers_instagram from followers_count
UPDATE public.blogger_profiles
SET followers_instagram = followers_count
WHERE followers_instagram IS NULL AND followers_count IS NOT NULL;

-- Sync content_niche from category
UPDATE public.blogger_profiles
SET content_niche = category
WHERE content_niche IS NULL AND category IS NOT NULL;

-- Calculate birth_year from age (approximate)
UPDATE public.blogger_profiles
SET birth_year = EXTRACT(YEAR FROM CURRENT_DATE)::INTEGER - age
WHERE birth_year IS NULL AND age IS NOT NULL;

-- Step 9: Create trigger to sync old/new column names
CREATE OR REPLACE FUNCTION public.sync_blogger_profile_columns()
RETURNS TRIGGER AS $$
BEGIN
    -- Sync instagram_handle <-> instagram_url
    IF NEW.instagram_handle IS NOT NULL AND NEW.instagram_url IS NULL THEN
        NEW.instagram_url := NEW.instagram_handle;
    ELSIF NEW.instagram_url IS NOT NULL AND NEW.instagram_handle IS NULL THEN
        NEW.instagram_handle := NEW.instagram_url;
    END IF;
    
    -- Sync followers_instagram <-> followers_count
    IF NEW.followers_instagram IS NOT NULL AND NEW.followers_count IS NULL THEN
        NEW.followers_count := NEW.followers_instagram;
    ELSIF NEW.followers_count IS NOT NULL AND NEW.followers_instagram IS NULL THEN
        NEW.followers_instagram := NEW.followers_count;
    END IF;
    
    -- Sync content_niche <-> category
    IF NEW.content_niche IS NOT NULL AND NEW.category IS NULL THEN
        NEW.category := NEW.content_niche;
    ELSIF NEW.category IS NOT NULL AND NEW.content_niche IS NULL THEN
        NEW.content_niche := NEW.category;
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS sync_blogger_profile_columns_trigger ON public.blogger_profiles;

CREATE TRIGGER sync_blogger_profile_columns_trigger
BEFORE INSERT OR UPDATE ON public.blogger_profiles
FOR EACH ROW
EXECUTE FUNCTION public.sync_blogger_profile_columns();

-- Verify: Check the updated table structure
-- SELECT column_name, data_type FROM information_schema.columns WHERE table_name = 'blogger_profiles' ORDER BY ordinal_position;
