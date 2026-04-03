// Auth hook

import { useAuthStore } from '@/store';

export const useAuth = () => {
  const {
    user,
    session,
    role,
    profile,
    loading,
    initialized,
    signUp,
    signIn,
    signOut,
    refreshProfile,
  } = useAuthStore();

  return {
    user,
    session,
    role,
    profile,
    loading,
    initialized,
    isAuthenticated: !!user,
    isApproved: profile?.status === 'approved',
    signUp,
    signIn,
    signOut,
    refreshProfile,
  };
};
