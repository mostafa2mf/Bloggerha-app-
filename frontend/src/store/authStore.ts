// Auth store using Zustand

import { create } from 'zustand';
import { User, Session } from '@supabase/supabase-js';
import type { AppRole, UserProfile, BloggerSignupData, BusinessSignupData } from '@/types';
import {
  supabase,
  isSupabaseConfigured,
  getSession,
  signUp as authSignUp,
  signInWithUsername as authSignIn,
  signOut as authSignOut,
  fetchUserRole,
  fetchUserProfile,
} from '@/services/supabase';

interface AuthState {
  user: User | null;
  session: Session | null;
  role: AppRole | null;
  profile: UserProfile | null;
  loading: boolean;
  initialized: boolean;
}

interface AuthActions {
  initialize: () => Promise<void>;
  signUp: (
    role: 'business' | 'blogger',
    password: string,
    profileData: BloggerSignupData | BusinessSignupData
  ) => Promise<{ error: Error | null }>;
  signIn: (username: string, password: string) => Promise<{ error: Error | null }>;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  setUser: (user: User | null) => void;
  setSession: (session: Session | null) => void;
}

type AuthStore = AuthState & AuthActions;

const initialState: AuthState = {
  user: null,
  session: null,
  role: null,
  profile: null,
  loading: false,
  initialized: true,
};

export const useAuthStore = create<AuthStore>((set, get) => ({
  ...initialState,

  initialize: async () => {
    try {
      set({ loading: true });

      // Check if Supabase is configured
      if (!isSupabaseConfigured()) {
        console.log('Supabase not configured, skipping auth initialization');
        set({
          user: null,
          session: null,
          role: null,
          profile: null,
          loading: false,
          initialized: true,
        });
        return;
      }

      // Get current session using the safe helper
      const session = await getSession();

      if (session?.user) {
        const role = await fetchUserRole(session.user.id);
        const profile = await fetchUserProfile(session.user.id, role);

        set({
          user: session.user,
          session,
          role,
          profile,
          loading: false,
          initialized: true,
        });
      } else {
        set({
          user: null,
          session: null,
          role: null,
          profile: null,
          loading: false,
          initialized: true,
        });
      }

      // Set up auth state listener
      supabase.auth.onAuthStateChange(async (event, session) => {
        console.log('Auth state changed:', event);
        
        if (session?.user) {
          const role = await fetchUserRole(session.user.id);
          const profile = await fetchUserProfile(session.user.id, role);

          set({
            user: session.user,
            session,
            role,
            profile,
          });
        } else {
          set({
            user: null,
            session: null,
            role: null,
            profile: null,
          });
        }
      });
    } catch (error) {
      console.error('Auth initialization error:', error);
      set({
        ...initialState,
        loading: false,
        initialized: true,
      });
    }
  },

  signUp: async (role, password, profileData) => {
    set({ loading: true });
    const result = await authSignUp(role, password, profileData);
    set({ loading: false });

    if (!result.error) {
      await get().refreshProfile();
    }

    return result;
  },

  signIn: async (username, password) => {
    set({ loading: true });
    const result = await authSignIn(username, password);
    set({ loading: false });

    if (!result.error) {
      await get().refreshProfile();
    }

    return result;
  },

  signOut: async () => {
    set({ loading: true });
    await authSignOut();
    set({
      ...initialState,
      loading: false,
      initialized: true,
    });
  },

  refreshProfile: async () => {
    const { user } = get();
    if (!user) return;

    const role = await fetchUserRole(user.id);
    const profile = await fetchUserProfile(user.id, role);

    set({ role, profile });
  },

  setUser: (user) => set({ user }),
  setSession: (session) => set({ session }),
}));
