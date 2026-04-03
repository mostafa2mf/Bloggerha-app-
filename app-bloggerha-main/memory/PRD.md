# Bloggerha - Influencer Marketing Platform PRD

## Problem Statement
Refactor the authentication and registration flow for a React + Vite + Supabase influencer marketing platform.

## Architecture

### Tech Stack
- **Frontend**: React 18 + Vite + TypeScript
- **UI**: TailwindCSS + Radix UI components
- **Backend**: Supabase (Auth + Database)
- **Validation**: Zod
- **State**: React Context + TanStack Query

### Database Schema

#### profiles (base user profile)
| Column | Type | Description |
|--------|------|-------------|
| id | uuid | References auth.users.id |
| email | string | User email |
| role | enum | "blogger" \| "business" \| "admin" |
| full_name | string | User's full name |
| phone | string | Phone number |
| status | enum | "pending" \| "approved" \| "rejected" |
| created_at | timestamp | Creation timestamp |

#### blogger_profiles
| Column | Type |
|--------|------|
| user_id | uuid (FK to profiles) |
| display_name | string |
| bio | string |
| city | string |
| country | string |
| instagram_handle | string |
| tiktok_handle | string |
| youtube_handle | string |
| followers_instagram | number |
| followers_tiktok | number |
| followers_youtube | number |
| primary_platform | string |
| content_niche | string |
| engagement_rate | number |
| gender | string |
| birth_year | number |
| rate_card_min | number |
| rate_card_max | number |

#### business_profiles
| Column | Type |
|--------|------|
| user_id | uuid (FK to profiles) |
| brand_name | string |
| business_type | string |
| industry | string |
| website_url | string |
| instagram_handle | string |
| company_size | string |
| contact_person_name | string |
| contact_person_role | string |
| contact_email | string |
| contact_phone | string |
| brand_description | string |

## User Personas
1. **Bloggers/Influencers** - Content creators looking to collaborate with brands
2. **Businesses** - Companies seeking influencer partnerships
3. **Admins** - Platform moderators who approve/reject registrations

## Core Requirements (Static)
- [x] Blogger signup creates auth user in Supabase
- [x] Business signup creates auth user in Supabase
- [x] Base profile stored in profiles table
- [x] Role-specific data stored in blogger_profiles/business_profiles
- [x] New signups have status="pending"
- [x] UI shows admin approval message after registration
- [x] Dashboard button removed from header
- [x] Strong TypeScript typing throughout

## What's Been Implemented (Jan 2026)
- [x] Refactored AuthContext.tsx with typed signup flow
- [x] Updated BloggerRegisterForm.tsx with new schema mapping
- [x] Updated BusinessRegisterForm.tsx with new schema mapping
- [x] Updated types.ts with complete TypeScript definitions
- [x] Removed Dashboard dropdown from Header.tsx
- [x] Added data-testid attributes for testing

## Prioritized Backlog

### P0 (Critical)
- [ ] Create Supabase database tables with RLS policies
- [ ] Implement admin dashboard for user approval
- [ ] Add email verification flow

### P1 (High)
- [ ] Admin notification when new user registers
- [ ] User status checking on login (redirect pending users)
- [ ] Password reset functionality

### P2 (Medium)
- [ ] Profile editing for approved users
- [ ] Profile image upload
- [ ] Social media verification

## Next Tasks
1. Create Supabase tables matching the schema above
2. Set up RLS policies for secure data access
3. Build admin approval center page
4. Add login flow with status checking
