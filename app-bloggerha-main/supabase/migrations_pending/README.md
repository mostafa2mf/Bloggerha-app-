# Business Signup Fix - Migration & Code Changes

## Root Cause Analysis

The business signup flow was failing because **the database schema (from Supabase migrations) doesn't match the TypeScript types and application code**.

### Specific Issues Found:

| Issue | Impact |
|-------|--------|
| `profiles` table missing `role` column | Insert fails - column doesn't exist |
| `profiles` table missing `status` column | Insert fails - column doesn't exist |
| `profiles` has separate `user_id` but code only sets `id` | RLS policy `auth.uid() = user_id` fails |
| `business_profiles` uses `business_name` but code uses `brand_name` | Insert fails - column doesn't exist |
| `blogger_profiles` missing many columns | Insert fails for various fields |

### Why Business Signup Fails Silently:
1. Code tries to insert into `profiles` with `id = userId` but never sets `user_id`
2. RLS policy checks `auth.uid() = user_id` → fails because `user_id` is NULL
3. Even if profiles insert worked, `business_profiles.brand_name` doesn't exist
4. The `signUp()` function returns an error, but the error message may not be clear to users

---

## Migration Files Created

All migrations are **NON-DESTRUCTIVE** (ADD COLUMN, no DROP/DELETE):

### File: `/app/supabase/migrations_pending/001_fix_profiles_schema.sql`
- Creates `user_status` enum type
- Adds `role` column (app_role enum, NOT NULL, default 'blogger')
- Adds `status` column (user_status enum, default 'pending')
- Backfills role from `user_roles` table for existing users
- Updates RLS policies to allow both `id` and `user_id` patterns
- Creates trigger to auto-sync `id` ↔ `user_id`

### File: `/app/supabase/migrations_pending/002_fix_business_profiles_schema.sql`
- Adds `brand_name` column (synced with `business_name` via trigger)
- Adds missing columns: `industry`, `website_url`, `instagram_handle`, `company_size`, `contact_person_name`, `contact_person_role`, `contact_email`, `contact_phone`, `brand_description`
- Backfills new columns from existing columns where applicable
- Creates trigger to sync old/new column names

### File: `/app/supabase/migrations_pending/003_fix_blogger_profiles_schema.sql`
- Adds `display_name`, `city`, `country` columns
- Adds social handle columns: `instagram_handle`, `tiktok_handle`, `youtube_handle`
- Adds follower columns: `followers_instagram`, `followers_tiktok`, `followers_youtube`
- Adds `primary_platform`, `content_niche`, `engagement_rate`, `gender`, `birth_year`, `rate_card_min`, `rate_card_max`
- Backfills from existing columns
- Creates sync triggers

### File: `/app/supabase/migrations_pending/004_backfill_missing_profiles.sql`
- Creates `business_profiles` rows for existing business users without one
- Creates `blogger_profiles` rows for existing blogger users without one
- Syncs `user_roles` table with `profiles.role`

---

## Application Files Changed

### 1. `/app/src/integrations/supabase/types.ts`
- Added `user_id` field to `profiles.Row`, `profiles.Insert`, `profiles.Update`
- Added `user_id` to `ProfileInsert` interface

### 2. `/app/src/contexts/AuthContext.tsx`
- Modified `createBaseProfile()` to explicitly set `user_id: userId`
- This ensures RLS policy `auth.uid() = user_id` passes

### 3. `/app/src/components/BusinessRegisterForm.tsx`
- Added `data-testid="business-register-success"` for testing the success UI

---

## Manual Supabase Steps Required

**IMPORTANT: You must run these migrations in your Supabase Dashboard:**

1. Go to Supabase Dashboard → SQL Editor
2. Run migrations **in order**:
   - First: `001_fix_profiles_schema.sql`
   - Then: `002_fix_business_profiles_schema.sql`
   - Then: `003_fix_blogger_profiles_schema.sql`
   - Finally: `004_backfill_missing_profiles.sql`

3. Or copy the migrations to the official migrations folder and run:
```bash
# Copy migrations with timestamps
cp /app/supabase/migrations_pending/001_fix_profiles_schema.sql /app/supabase/migrations/$(date +%Y%m%d%H%M%S)_fix_profiles_schema.sql
cp /app/supabase/migrations_pending/002_fix_business_profiles_schema.sql /app/supabase/migrations/$(date +%Y%m%d%H%M%S)_fix_business_profiles_schema.sql
cp /app/supabase/migrations_pending/003_fix_blogger_profiles_schema.sql /app/supabase/migrations/$(date +%Y%m%d%H%M%S)_fix_blogger_profiles_schema.sql
cp /app/supabase/migrations_pending/004_backfill_missing_profiles.sql /app/supabase/migrations/$(date +%Y%m%d%H%M%S)_backfill_missing_profiles.sql
```

---

## Risks Before Applying Migrations

| Risk | Mitigation |
|------|------------|
| Existing data | All operations are ADD COLUMN, no data loss |
| RLS policy changes | New policies are OR-based (accept both patterns) |
| Trigger conflicts | All triggers use DROP IF EXISTS before CREATE |
| Enum type exists | Uses DO $$ BEGIN...EXCEPTION block for safety |
| Column already exists | All ALTERs use IF NOT EXISTS |

### Recommended Testing After Migration:
1. Verify existing users can still log in
2. Test new business registration end-to-end
3. Test new blogger registration end-to-end
4. Check admin dashboard still shows users correctly

---

## Expected Flow After Fix

### Business Signup:
1. User fills form → validates with Zod
2. `signUp("business", email, password, profileData)` called
3. Supabase auth creates user → returns `userId`
4. `createBaseProfile()` inserts into `profiles` with `id=userId`, `user_id=userId`, `role='business'`, `status='pending'`
5. `createBusinessProfile()` inserts into `business_profiles` with `brand_name`, etc.
6. If all succeed → `setIsSubmitted(true)` → shows success UI
7. If any fail → shows error toast

### Blogger Signup:
Similar flow, using `blogger_profiles` instead.
