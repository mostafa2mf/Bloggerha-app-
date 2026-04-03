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

// Campaign
export interface Campaign {
  id: string;
  business_id: string;
  title: string;
  description: string | null;
  brief: string | null;
  requirements: string | null;
  platforms: string[];
  content_type: string[] | null;
  budget_min: number | null;
  budget_max: number | null;
  budget_currency: string;
  city: string | null;
  country: string | null;
  target_followers_min: number | null;
  target_followers_max: number | null;
  target_niches: string[] | null;
  target_gender: string | null;
  target_age_min: number | null;
  target_age_max: number | null;
  max_applications: number | null;
  application_deadline: string | null;
  campaign_start_date: string | null;
  campaign_end_date: string | null;
  status: CampaignStatus;
  cover_image_url: string | null;
  media_urls: string[] | null;
  is_featured: boolean;
  view_count: number;
  created_at: string;
  updated_at: string;
  // Joined data
  business?: BusinessProfile;
}

// Campaign Application
export interface CampaignApplication {
  id: string;
  campaign_id: string;
  blogger_id: string;
  cover_letter: string | null;
  proposed_rate: number | null;
  proposed_deliverables: string | null;
  portfolio_links: string[] | null;
  status: ApplicationStatus;
  business_note: string | null;
  blogger_note: string | null;
  applied_at: string;
  responded_at: string | null;
  completed_at: string | null;
  created_at: string;
  updated_at: string;
  // Joined data
  campaign?: Campaign;
  blogger?: BloggerProfile;
}

// Conversation
export interface Conversation {
  id: string;
  campaign_id: string | null;
  application_id: string | null;
  title: string | null;
  is_group: boolean;
  last_message_at: string | null;
  last_message_preview: string | null;
  created_at: string;
  updated_at: string;
  // Joined data
  participants?: ConversationParticipant[];
}

// Conversation Participant
export interface ConversationParticipant {
  id: string;
  conversation_id: string;
  profile_id: string;
  unread_count: number;
  last_read_at: string | null;
  is_muted: boolean;
  joined_at: string;
  // Joined data
  profile?: Profile;
}

// Message
export interface Message {
  id: string;
  conversation_id: string;
  sender_id: string;
  body: string | null;
  message_type: 'text' | 'image' | 'file' | 'system';
  status: MessageStatus;
  reply_to_id: string | null;
  is_edited: boolean;
  edited_at: string | null;
  created_at: string;
  // Joined data
  sender?: Profile;
  attachments?: MessageAttachment[];
}

// Message Attachment
export interface MessageAttachment {
  id: string;
  message_id: string;
  file_path: string;
  file_url: string | null;
  file_name: string | null;
  file_type: string | null;
  file_size: number | null;
  created_at: string;
}

// Notification
export interface Notification {
  id: string;
  recipient_id: string;
  type: NotificationType;
  title: string;
  body: string | null;
  data: Record<string, unknown>;
  is_read: boolean;
  read_at: string | null;
  action_url: string | null;
  created_at: string;
}

// Registration Request
export interface RegistrationRequest {
  id: string;
  user_id: string;
  role: 'business' | 'blogger';
  first_name: string | null;
  last_name: string | null;
  username: string;
  national_id: string;
  phone: string;
  business_name: string | null;
  business_address: string | null;
  instagram_link: string | null;
  followers_range: string | null;
  status: RequestStatus;
  admin_id: string | null;
  admin_note: string | null;
  reviewed_at: string | null;
  created_at: string;
  updated_at: string;
}

// Username Lookup
export interface UsernameLookup {
  id: string;
  user_id: string;
  username: string;
  created_at: string;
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

export interface CampaignInsert {
  business_id: string;
  title: string;
  description?: string | null;
  brief?: string | null;
  requirements?: string | null;
  platforms?: string[];
  content_type?: string[] | null;
  budget_min?: number | null;
  budget_max?: number | null;
  city?: string | null;
  target_followers_min?: number | null;
  target_followers_max?: number | null;
  target_niches?: string[] | null;
  application_deadline?: string | null;
  campaign_start_date?: string | null;
  campaign_end_date?: string | null;
  status?: CampaignStatus;
  cover_image_url?: string | null;
}

export interface MessageInsert {
  conversation_id: string;
  sender_id: string;
  body?: string | null;
  message_type?: 'text' | 'image' | 'file' | 'system';
  reply_to_id?: string | null;
}

// Database type for Supabase client
export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: Profile;
        Insert: ProfileInsert;
        Update: Partial<ProfileInsert>;
      };
      blogger_profiles: {
        Row: BloggerProfile;
        Insert: Omit<BloggerProfile, 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Omit<BloggerProfile, 'id' | 'created_at' | 'updated_at'>>;
      };
      business_profiles: {
        Row: BusinessProfile;
        Insert: Omit<BusinessProfile, 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Omit<BusinessProfile, 'id' | 'created_at' | 'updated_at'>>;
      };
      campaigns: {
        Row: Campaign;
        Insert: CampaignInsert;
        Update: Partial<CampaignInsert>;
      };
      campaign_applications: {
        Row: CampaignApplication;
        Insert: Omit<CampaignApplication, 'id' | 'created_at' | 'updated_at' | 'applied_at'>;
        Update: Partial<Omit<CampaignApplication, 'id' | 'created_at' | 'updated_at' | 'applied_at'>>;
      };
      conversations: {
        Row: Conversation;
        Insert: Omit<Conversation, 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Omit<Conversation, 'id' | 'created_at' | 'updated_at'>>;
      };
      conversation_participants: {
        Row: ConversationParticipant;
        Insert: Omit<ConversationParticipant, 'id' | 'joined_at'>;
        Update: Partial<Omit<ConversationParticipant, 'id' | 'joined_at'>>;
      };
      messages: {
        Row: Message;
        Insert: MessageInsert;
        Update: Partial<MessageInsert>;
      };
      message_attachments: {
        Row: MessageAttachment;
        Insert: Omit<MessageAttachment, 'id' | 'created_at'>;
        Update: Partial<Omit<MessageAttachment, 'id' | 'created_at'>>;
      };
      notifications: {
        Row: Notification;
        Insert: Omit<Notification, 'id' | 'created_at'>;
        Update: Partial<Omit<Notification, 'id' | 'created_at'>>;
      };
      registration_requests: {
        Row: RegistrationRequest;
        Insert: RegistrationRequestInsert;
        Update: Partial<RegistrationRequestInsert>;
      };
      username_lookup: {
        Row: UsernameLookup;
        Insert: Omit<UsernameLookup, 'id' | 'created_at'>;
        Update: Partial<Omit<UsernameLookup, 'id' | 'created_at'>>;
      };
    };
    Functions: {
      get_user_id_by_username: {
        Args: { p_username: string };
        Returns: string | null;
      };
      check_username_available: {
        Args: { p_username: string };
        Returns: boolean;
      };
      check_phone_available: {
        Args: { p_phone: string };
        Returns: boolean;
      };
      check_national_id_available: {
        Args: { p_national_id: string };
        Returns: boolean;
      };
    };
  };
};
