// Profile services

import { supabase } from './client';
import type { Profile, BloggerProfile, BusinessProfile } from '@/types';

/**
 * Get profile by user ID
 */
export const getProfileByUserId = async (userId: string): Promise<Profile | null> => {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('user_id', userId)
    .maybeSingle();

  if (error) {
    console.error('Error fetching profile:', error);
    return null;
  }

  return data;
};

/**
 * Get blogger profile by user ID
 */
export const getBloggerProfile = async (userId: string): Promise<BloggerProfile | null> => {
  const { data, error } = await supabase
    .from('blogger_profiles')
    .select('*')
    .eq('user_id', userId)
    .maybeSingle();

  if (error) {
    console.error('Error fetching blogger profile:', error);
    return null;
  }

  return data;
};

/**
 * Get business profile by user ID
 */
export const getBusinessProfile = async (userId: string): Promise<BusinessProfile | null> => {
  const { data, error } = await supabase
    .from('business_profiles')
    .select('*')
    .eq('user_id', userId)
    .maybeSingle();

  if (error) {
    console.error('Error fetching business profile:', error);
    return null;
  }

  return data;
};

/**
 * Update profile avatar URL
 */
export const updateProfileAvatar = async (
  userId: string,
  avatarUrl: string
): Promise<{ error: Error | null }> => {
  const { error } = await supabase
    .from('profiles')
    .update({ avatar_url: avatarUrl } as any)
    .eq('user_id', userId);

  if (error) {
    return { error: new Error(error.message) };
  }

  return { error: null };
};

/**
 * Update blogger profile
 */
export const updateBloggerProfile = async (
  userId: string,
  updates: Partial<BloggerProfile>
): Promise<{ error: Error | null }> => {
  const { error } = await supabase
    .from('blogger_profiles')
    .update(updates as any)
    .eq('user_id', userId);

  if (error) {
    return { error: new Error(error.message) };
  }

  return { error: null };
};

/**
 * Update business profile
 */
export const updateBusinessProfile = async (
  userId: string,
  updates: Partial<BusinessProfile>
): Promise<{ error: Error | null }> => {
  const { error } = await supabase
    .from('business_profiles')
    .update(updates as any)
    .eq('user_id', userId);

  if (error) {
    return { error: new Error(error.message) };
  }

  return { error: null };
};
