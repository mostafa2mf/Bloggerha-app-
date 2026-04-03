// Deep linking hook

import { useEffect } from 'react';
import * as Linking from 'expo-linking';
import { router } from 'expo-router';

export const useDeepLinking = () => {
  useEffect(() => {
    // Handle initial URL
    const handleInitialURL = async () => {
      const url = await Linking.getInitialURL();
      if (url) {
        handleURL(url);
      }
    };

    // Handle URL changes
    const subscription = Linking.addEventListener('url', (event) => {
      handleURL(event.url);
    });

    handleInitialURL();

    return () => {
      subscription.remove();
    };
  }, []);

  const handleURL = (url: string) => {
    const parsed = Linking.parse(url);

    if (parsed.path) {
      // Handle different deep link paths
      switch (parsed.path) {
        case 'reset-password':
          // Handle password reset
          router.replace('/(auth)/login');
          break;
        case 'campaign':
          if (parsed.queryParams?.id) {
            // Navigate to campaign
          }
          break;
        default:
          break;
      }
    }
  };
};
