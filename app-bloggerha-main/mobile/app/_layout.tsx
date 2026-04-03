// Root layout - App entry point with animated splash

import React, { useEffect, useState, useRef } from 'react';
import { View, Animated, Easing, StyleSheet } from 'react-native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import { QueryClientProvider } from '@tanstack/react-query';
import { queryClient } from '@/lib';
import { useAuthStore, useLanguageStore } from '@/store';
import { ToastContainer } from '@/components/ui';
import { COLORS } from '@/constants';
import { isSupabaseConfigured } from '@/services/supabase';

import '../global.css';

// Keep splash screen visible while loading
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [showAnimatedSplash, setShowAnimatedSplash] = useState(true);
  const [appIsReady, setAppIsReady] = useState(false);
  const { initialize, initialized } = useAuthStore();
  const { language, isRTL } = useLanguageStore();
  
  // Animation values for spinning logo
  const spinValue = useRef(new Animated.Value(0)).current;
  const scaleValue = useRef(new Animated.Value(0.5)).current;
  const opacityValue = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Start splash animations
    const spinAnimation = Animated.loop(
      Animated.timing(spinValue, {
        toValue: 1,
        duration: 2000,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    );

    const entryAnimation = Animated.parallel([
      Animated.timing(scaleValue, {
        toValue: 1,
        duration: 800,
        easing: Easing.out(Easing.back(1.5)),
        useNativeDriver: true,
      }),
      Animated.timing(opacityValue, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
    ]);

    entryAnimation.start();
    spinAnimation.start();

    return () => {
      spinAnimation.stop();
    };
  }, []);

  useEffect(() => {
    const prepareApp = async () => {
      try {
        // Initialize auth state if Supabase is configured
        if (isSupabaseConfigured()) {
          await initialize();
        } else {
          // If not configured, just mark as ready
          useAuthStore.setState({ initialized: true, loading: false });
        }
      } catch (error) {
        console.error('App initialization error:', error);
        useAuthStore.setState({ initialized: true, loading: false });
      } finally {
        // Show splash animation for at least 2.5 seconds
        setTimeout(() => {
          setAppIsReady(true);
        }, 2500);
      }
    };

    prepareApp();
  }, []);

  useEffect(() => {
    if (appIsReady && initialized) {
      // Fade out splash
      Animated.timing(opacityValue, {
        toValue: 0,
        duration: 500,
        useNativeDriver: true,
      }).start(() => {
        setShowAnimatedSplash(false);
        SplashScreen.hideAsync();
      });
    }
  }, [appIsReady, initialized]);

  const spin = spinValue.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  // Show animated splash
  if (showAnimatedSplash) {
    return (
      <View style={styles.splashContainer}>
        <StatusBar style="light" />
        <Animated.View
          style={[
            styles.logoContainer,
            {
              opacity: opacityValue,
              transform: [{ rotate: spin }, { scale: scaleValue }],
            },
          ]}
        >
          <View style={styles.logoBorder}>
            <Animated.Text style={styles.logoText}>B</Animated.Text>
          </View>
        </Animated.View>
        <Animated.Text style={[styles.appName, { opacity: opacityValue }]}>
          Bloggerha
        </Animated.Text>
      </View>
    );
  }

  return (
    <QueryClientProvider client={queryClient}>
      <StatusBar style="light" />
      <ToastContainer />
      <Stack
        screenOptions={{
          headerShown: false,
          animation: isRTL ? 'slide_from_left' : 'slide_from_right',
          contentStyle: { backgroundColor: COLORS.background },
        }}
      >
        <Stack.Screen name="index" />
        <Stack.Screen name="(auth)" options={{ headerShown: false }} />
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="(status)" options={{ headerShown: false }} />
      </Stack>
    </QueryClientProvider>
  );
}

const styles = StyleSheet.create({
  splashContainer: {
    flex: 1,
    backgroundColor: COLORS.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoContainer: {
    marginBottom: 24,
  },
  logoBorder: {
    width: 140,
    height: 140,
    borderRadius: 70,
    borderWidth: 4,
    borderColor: COLORS.primary.DEFAULT,
    backgroundColor: COLORS.background,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: COLORS.primary.DEFAULT,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 30,
    elevation: 15,
  },
  logoText: {
    fontSize: 72,
    fontWeight: '700',
    color: COLORS.primary.DEFAULT,
  },
  appName: {
    fontSize: 28,
    fontWeight: '300',
    color: COLORS.primary.DEFAULT,
    letterSpacing: 4,
    textTransform: 'uppercase',
  },
});
