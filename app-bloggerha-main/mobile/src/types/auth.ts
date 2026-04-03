// Auth-related types

import { User, Session } from '@supabase/supabase-js';
import { AppRole, UserStatus } from './database';

export interface UserProfile {
  firstName: string | null;
  lastName: string | null;
  username: string | null;
  avatarUrl: string | null;
  businessName: string | null;
  isActive: boolean;
  status: UserStatus;
}

export interface BloggerSignupData {
  firstName: string;
  lastName: string;
  username: string;
  nationalId: string;
  phone: string;
  instagramLink?: string;
  followersRange: string;
}

export interface BusinessSignupData {
  firstName: string;
  lastName: string;
  username: string;
  nationalId: string;
  phone: string;
  businessName: string;
  businessAddress?: string;
  instagramLink?: string;
}

export interface AuthState {
  user: User | null;
  session: Session | null;
  role: AppRole | null;
  profile: UserProfile | null;
  loading: boolean;
  initialized: boolean;
}

export interface AuthContextType extends AuthState {
  signUp: (
    role: 'business' | 'blogger',
    password: string,
    profileData: BloggerSignupData | BusinessSignupData
  ) => Promise<{ error: Error | null }>;
  signInWithUsername: (username: string, password: string) => Promise<{ error: Error | null }>;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

export type SignupRole = 'blogger' | 'business';
