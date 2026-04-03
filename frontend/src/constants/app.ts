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
  { value: '1k-10k', label_en: '1K - 10K', label_fa: '۱ هزار - ۱۰ هزار' },
  { value: '10k-50k', label_en: '10K - 50K', label_fa: '۱۰ هزار - ۵۰ هزار' },
  { value: '50k-100k', label_en: '50K - 100K', label_fa: '۵۰ هزار - ۱۰۰ هزار' },
  { value: '100k-500k', label_en: '100K - 500K', label_fa: '۱۰۰ هزار - ۵۰۰ هزار' },
  { value: '500k+', label_en: '500K+', label_fa: 'بیش از ۵۰۰ هزار' },
] as const;

export const PLATFORMS = [
  { value: 'instagram', label: 'Instagram', icon: 'logo-instagram' },
  { value: 'tiktok', label: 'TikTok', icon: 'logo-tiktok' },
  { value: 'youtube', label: 'YouTube', icon: 'logo-youtube' },
  { value: 'twitter', label: 'Twitter', icon: 'logo-twitter' },
] as const;

export const CONTENT_NICHES = [
  { value: 'fashion', label_en: 'Fashion', label_fa: 'فشن' },
  { value: 'beauty', label_en: 'Beauty', label_fa: 'زیبایی' },
  { value: 'lifestyle', label_en: 'Lifestyle', label_fa: 'سبک زندگی' },
  { value: 'food', label_en: 'Food', label_fa: 'غذا' },
  { value: 'travel', label_en: 'Travel', label_fa: 'سفر' },
  { value: 'fitness', label_en: 'Fitness', label_fa: 'ورزش' },
  { value: 'tech', label_en: 'Technology', label_fa: 'تکنولوژی' },
  { value: 'gaming', label_en: 'Gaming', label_fa: 'گیمینگ' },
  { value: 'entertainment', label_en: 'Entertainment', label_fa: 'سرگرمی' },
  { value: 'education', label_en: 'Education', label_fa: 'آموزش' },
] as const;
