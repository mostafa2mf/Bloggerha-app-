// Auth service for Supabase authentication

import { supabase, isSupabaseConfigured } from './client';
import type { 
  AppRole, 
  ProfileInsert, 
  RegistrationRequestInsert,
  BloggerSignupData,
  BusinessSignupData,
  UserProfile,
  UserStatus,
} from '@/types';
import {
  normalizePhone,
  normalizeUsername,
  toNullableString,
  generateInternalEmail,
} from '@/utils';

// Error messages (bilingual)
const ERROR_MESSAGES = {
  NOT_CONFIGURED: 'Supabase not configured / سوپابیس پیکربندی نشده',
  ACCOUNT_CREATION_FAILED: 'Account creation failed / خطا در ایجاد حساب کاربری',
  PROFILE_SAVE_FAILED: 'Profile save failed / خطا در ذخیره اطلاعات پروفایل',
  USERNAME_TAKEN: 'This username is already taken / این نام کاربری قبلاً استفاده شده است.',
  PHONE_TAKEN: 'This phone is already registered / این شماره تلفن قبلاً ثبت شده است.',
  NATIONAL_ID_TAKEN: 'This national ID is already registered / این کد ملی قبلاً ثبت شده است.',
  USER_ALREADY_REGISTERED: 'User already registered / این نام کاربری قبلاً ثبت شده است.',
  LOGIN_FAILED: 'Invalid username or password / نام کاربری یا رمز عبور اشتباه است.',
  UNKNOWN_ERROR: 'Unknown error / خطای ناشناخته در ثبت‌نام',
};

/**
 * Sign up a new user (blogger or business)
 */
export const signUp = async (
  role: 'business' | 'blogger',
  password: string,
  profileData: BloggerSignupData | BusinessSignupData
): Promise<{ error: Error | null }> => {
  try {
    if (!isSupabaseConfigured()) {
      return { error: new Error(ERROR_MESSAGES.NOT_CONFIGURED) };
    }

    const normalizedUsername = normalizeUsername(profileData.username);
    const normalizedPhone = normalizePhone(profileData.phone);
    const internalEmail = generateInternalEmail(normalizedUsername);

    // 1. Create auth user with internal email
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email: internalEmail,
      password,
      options: {
        data: {
          role,
          username: normalizedUsername,
        },
      },
    });

    if (authError) {
      if (authError.message.includes('already registered')) {
        return { error: new Error(ERROR_MESSAGES.USER_ALREADY_REGISTERED) };
      }
      return { error: new Error(authError.message) };
    }

    if (!authData.user) {
      return { error: new Error(ERROR_MESSAGES.ACCOUNT_CREATION_FAILED) };
    }

    const authUserId = authData.user.id;

    // 2. Create base profile
    const profilePayload: ProfileInsert = {
      user_id: authUserId,
      role,
      first_name: toNullableString(profileData.firstName),
      last_name: toNullableString(profileData.lastName),
      username: normalizedUsername,
      national_id: profileData.nationalId.trim(),
      phone: normalizedPhone,
      status: 'pending',
    };

    const { error: profileError } = await supabase
      .from('profiles')
      .insert(profilePayload as any);

    if (profileError) {
      console.error('Profile insert error:', profileError);
      if (profileError.message.includes('duplicate') || profileError.code === '23505') {
        if (profileError.message.includes('username')) {
          return { error: new Error(ERROR_MESSAGES.USERNAME_TAKEN) };
        }
        if (profileError.message.includes('phone')) {
          return { error: new Error(ERROR_MESSAGES.PHONE_TAKEN) };
        }
        if (profileError.message.includes('national_id')) {
          return { error: new Error(ERROR_MESSAGES.NATIONAL_ID_TAKEN) };
        }
      }
      return { error: new Error(ERROR_MESSAGES.PROFILE_SAVE_FAILED) };
    }

    // 3. Create username lookup for login
    await supabase.from('username_lookup').insert({
      user_id: authUserId,
      username: normalizedUsername,
    } as any);

    // 4. Create registration request
    const requestPayload: RegistrationRequestInsert = {
      user_id: authUserId,
      role,
      first_name: toNullableString(profileData.firstName),
      last_name: toNullableString(profileData.lastName),
      username: normalizedUsername,
      national_id: profileData.nationalId.trim(),
      phone: normalizedPhone,
      business_name: role === 'business' ? (profileData as BusinessSignupData).businessName : null,
      business_address: role === 'business' ? toNullableString((profileData as BusinessSignupData).businessAddress) : null,
      instagram_link: toNullableString(profileData.instagramLink),
      followers_range: role === 'blogger' ? (profileData as BloggerSignupData).followersRange : null,
      status: 'pending',
    };

    const { error: requestError } = await supabase
      .from('registration_requests')
      .insert(requestPayload as any);

    if (requestError) {
      console.error('Registration request error:', requestError);
      // Continue anyway - profile is created
    }

    return { error: null };
  } catch (err) {
    console.error('signUp error:', err);
    return { error: err instanceof Error ? err : new Error(ERROR_MESSAGES.UNKNOWN_ERROR) };
  }
};

/**
 * Sign in with username and password
 */
export const signInWithUsername = async (
  username: string,
  password: string
): Promise<{ error: Error | null }> => {
  try {
    if (!isSupabaseConfigured()) {
      return { error: new Error(ERROR_MESSAGES.NOT_CONFIGURED) };
    }

    const normalizedUsername = normalizeUsername(username);
    const internalEmail = generateInternalEmail(normalizedUsername);

    const { error } = await supabase.auth.signInWithPassword({
      email: internalEmail,
      password,
    });

    if (error) {
      if (error.message.includes('Invalid login')) {
        return { error: new Error(ERROR_MESSAGES.LOGIN_FAILED) };
      }
      return { error: new Error(error.message) };
    }

    return { error: null };
  } catch (err) {
    console.error('signInWithUsername error:', err);
    return { error: err instanceof Error ? err : new Error('Login error / خطا در ورود') };
  }
};

/**
 * Sign out current user
 */
export const signOut = async (): Promise<void> => {
  await supabase.auth.signOut();
};

/**
 * Fetch user role from profiles table
 */
export const fetchUserRole = async (userId: string): Promise<AppRole | null> => {
  try {
    const { data, error } = await supabase
      .from('profiles')
      .select('role')
      .eq('user_id', userId)
      .maybeSingle();

    if (error) {
      console.error('Error fetching role:', error);
      return null;
    }
    return (data?.role as AppRole) ?? null;
  } catch (err) {
    console.error('fetchUserRole error:', err);
    return null;
  }
};

/**
 * Fetch user profile data
 */
export const fetchUserProfile = async (
  userId: string, 
  userRole: AppRole | null
): Promise<UserProfile> => {
  try {
    const { data: baseProfile, error: baseError } = await supabase
      .from('profiles')
      .select('first_name, last_name, username, status, avatar_url')
      .eq('user_id', userId)
      .maybeSingle();

    if (baseError) {
      console.error('Error fetching base profile:', baseError);
    }

    let businessName: string | null = null;
    if (userRole === 'business') {
      const { data: businessData } = await supabase
        .from('business_profiles')
        .select('business_name')
        .eq('user_id', userId)
        .maybeSingle();
      businessName = businessData?.business_name ?? null;
    }

    const status = (baseProfile?.status as UserStatus) ?? 'pending';

    return {
      firstName: baseProfile?.first_name ?? null,
      lastName: baseProfile?.last_name ?? null,
      username: baseProfile?.username ?? null,
      avatarUrl: baseProfile?.avatar_url ?? null,
      businessName,
      isActive: status === 'approved',
      status,
    };
  } catch (err) {
    console.error('fetchUserProfile error:', err);
    return {
      firstName: null,
      lastName: null,
      username: null,
      avatarUrl: null,
      businessName: null,
      isActive: false,
      status: 'pending',
    };
  }
};

/**
 * Request password reset
 */
export const requestPasswordReset = async (username: string): Promise<{ error: Error | null }> => {
  try {
    if (!isSupabaseConfigured()) {
      return { error: new Error(ERROR_MESSAGES.NOT_CONFIGURED) };
    }

    // Generate internal email from username
    const normalizedUsername = normalizeUsername(username);
    const internalEmail = generateInternalEmail(normalizedUsername);

    const { error } = await supabase.auth.resetPasswordForEmail(internalEmail, {
      redirectTo: 'bloggerha://reset-password',
    });

    if (error) {
      return { error: new Error(error.message) };
    }

    return { error: null };
  } catch (err) {
    console.error('requestPasswordReset error:', err);
    return { error: err instanceof Error ? err : new Error('Password reset error / خطا در ارسال لینک بازیابی') };
  }
};
