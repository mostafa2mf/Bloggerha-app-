// App-wide constants

export const APP_NAME = 'Bloggerha';
export const APP_VERSION = '1.0.0';

export const STORAGE_KEYS = {
  AUTH_TOKEN: 'bloggerha_auth_token',
  USER_DATA: 'bloggerha_user_data',
  LANGUAGE: 'bloggerha_language',
  ONBOARDING_COMPLETE: 'bloggerha_onboarding_complete',
  PUSH_TOKEN: 'bloggerha_push_token',
} as const;

export const API_ENDPOINTS = {
  SUPABASE_URL: process.env.EXPO_PUBLIC_SUPABASE_URL || '',
  SUPABASE_ANON_KEY: process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || '',
} as const;

export const FOLLOWERS_RANGES = [
  { value: '1k-10k', label_en: '1K - 10K', label_fa: '\u06f1 \u0647\u0632\u0627\u0631 - \u06f1\u06f0 \u0647\u0632\u0627\u0631' },
  { value: '10k-50k', label_en: '10K - 50K', label_fa: '\u06f1\u06f0 \u0647\u0632\u0627\u0631 - \u06f5\u06f0 \u0647\u0632\u0627\u0631' },
  { value: '50k-100k', label_en: '50K - 100K', label_fa: '\u06f5\u06f0 \u0647\u0632\u0627\u0631 - \u06f1\u06f0\u06f0 \u0647\u0632\u0627\u0631' },
  { value: '100k-500k', label_en: '100K - 500K', label_fa: '\u06f1\u06f0\u06f0 \u0647\u0632\u0627\u0631 - \u06f5\u06f0\u06f0 \u0647\u0632\u0627\u0631' },
  { value: '500k+', label_en: '500K+', label_fa: '\u0628\u06cc\u0634 \u0627\u0632 \u06f5\u06f0\u06f0 \u0647\u0632\u0627\u0631' },
] as const;

export const PLATFORMS = [
  { value: 'instagram', label: 'Instagram', icon: 'logo-instagram' },
  { value: 'tiktok', label: 'TikTok', icon: 'logo-tiktok' },
  { value: 'youtube', label: 'YouTube', icon: 'logo-youtube' },
  { value: 'twitter', label: 'Twitter', icon: 'logo-twitter' },
] as const;

export const CONTENT_NICHES = [
  { value: 'fashion', label_en: 'Fashion', label_fa: '\u0641\u0634\u0646' },
  { value: 'beauty', label_en: 'Beauty', label_fa: '\u0632\u06cc\u0628\u0627\u06cc\u06cc' },
  { value: 'lifestyle', label_en: 'Lifestyle', label_fa: '\u0633\u0628\u06a9 \u0632\u0646\u062f\u06af\u06cc' },
  { value: 'food', label_en: 'Food', label_fa: '\u063a\u0630\u0627' },
  { value: 'travel', label_en: 'Travel', label_fa: '\u0633\u0641\u0631' },
  { value: 'fitness', label_en: 'Fitness', label_fa: '\u0648\u0631\u0632\u0634' },
  { value: 'tech', label_en: 'Technology', label_fa: '\u062a\u06a9\u0646\u0648\u0644\u0648\u0698\u06cc' },
  { value: 'gaming', label_en: 'Gaming', label_fa: '\u06af\u06cc\u0645\u06cc\u0646\u06af' },
  { value: 'entertainment', label_en: 'Entertainment', label_fa: '\u0633\u0631\u06af\u0631\u0645\u06cc' },
  { value: 'education', label_en: 'Education', label_fa: '\u0622\u0645\u0648\u0632\u0634' },
] as const;
