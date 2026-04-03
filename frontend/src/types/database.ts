// Core types matching the Supabase database schema

export type AppRole = 'blogger' | 'business' | 'admin';
export type UserStatus = 'pending' | 'approved' | 'rejected' | 'blocked';
export type RequestStatus = 'pending' | 'approved' | 'rejected';
export type CampaignStatus = 'draft' | 'active' | 'paused' | 'completed' | 'cancelled';
export type ApplicationStatus = 'pending' | 'accepted' | 'rejected' | 'completed' | 'cancelled';
export type MessageStatus = 'sent' | 'delivered' | 'read';
export type NotificationType = 'system' | 'campaign' | 'message' | 'application' | 'review' | 'approval';
export type PlatformType = 'instagram' | 'tiktok' | 'youtube' | 'twitter' | 'other';

// Profile
export interface Profile {
  id: string;
  user_id: string;
  role: AppRole;
  first_name: string | null;
  last_name: string | null;
  username: string;
  national_id: string;
  phone: string;
  avatar_url: string | null;
  status: UserStatus;
  language: 'en' | 'fa';
  created_at: string;
  updated_at: string;
}

// Blogger Profile
export interface BloggerProfile {
  id: string;
  user_id: string;
  profile_id: string | null;
  display_name: string | null;
  bio: string | null;
  city: string | null;
  country: string | null;
  instagram_handle: string | null;
  instagram_link: string | null;
  tiktok_handle: string | null;
  youtube_handle: string | null;
  twitter_handle: string | null;
  followers_instagram: number;
  followers_tiktok: number;
  followers_youtube: number;
  followers_twitter: number;
  followers_range: string | null;
  primary_platform: string;
  content_niche: string[] | null;
  engagement_rate: number | null;
  gender: string | null;
  birth_year: number | null;
  rate_card_min: number | null;
  rate_card_max: number | null;
  verified: boolean;
  portfolio_urls: string[] | null;
  created_at: string;
  updated_at: string;
}

// Business Profile
export interface BusinessProfile {
  id: string;
  user_id: string;
  profile_id: string | null;
  business_name: string;
  business_type: string | null;
  industry: string | null;
  description: string | null;
  website_url: string | null;
  instagram_handle: string | null;
  instagram_link: string | null;
  company_size: string | null;
  contact_person_name: string | null;
  contact_person_role: string | null;
  contact_email: string | null;
  contact_phone: string | null;
  logo_url: string | null;
  cover_image_url: string | null;
  address: string | null;
  city: string | null;
  country: string | null;
  verified: boolean;
  created_at: string;
  updated_at: string;
}

// Insert types
export interface ProfileInsert {
  user_id: string;
  role: AppRole;
  first_name?: string | null;
  last_name?: string | null;
  username: string;
  national_id: string;
  phone: string;
  avatar_url?: string | null;
  status?: UserStatus;
  language?: 'en' | 'fa';
}

export interface RegistrationRequestInsert {
  user_id: string;
  role: 'business' | 'blogger';
  first_name?: string | null;
  last_name?: string | null;
  username: string;
  national_id: string;
  phone: string;
  business_name?: string | null;
  business_address?: string | null;
  instagram_link?: string | null;
  followers_range?: string | null;
  status?: RequestStatus;
  admin_note?: string | null;
}
