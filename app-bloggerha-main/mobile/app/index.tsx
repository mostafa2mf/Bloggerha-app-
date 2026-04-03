// App entry point - redirect based on auth state

import { useEffect } from 'react';
import { Redirect } from 'expo-router';
import { useAuthStore } from '@/store';
import { Loading } from '@/components/ui';
import { isSupabaseConfigured } from '@/services/supabase';
import { useTranslation } from '@/store';

export default function Index() {
  const { user, profile, loading, initialized } = useAuthStore();
  const { t } = useTranslation();
  const isAuthenticated = !!user;

  // Show loading while auth is initializing
  if (!initialized || loading) {
    return <Loading fullScreen showLogo message={t('loading')} />;
  }

  // Not configured - go to login anyway (will show setup message)
  if (!isSupabaseConfigured()) {
    return <Redirect href="/(auth)/login" />;
  }

  // Not authenticated - go to login
  if (!isAuthenticated) {
    return <Redirect href="/(auth)/login" />;
  }

  // Authenticated - check status
  switch (profile?.status) {
    case 'pending':
      return <Redirect href="/(status)/pending" />;
    case 'rejected':
      return <Redirect href="/(status)/rejected" />;
    case 'blocked':
      return <Redirect href="/(status)/blocked" />;
    case 'approved':
    default:
      return <Redirect href="/(tabs)" />;
  }
}
