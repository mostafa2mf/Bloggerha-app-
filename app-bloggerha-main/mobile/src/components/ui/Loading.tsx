// Loading component - Dark Premium Theme

import React, { useEffect, useRef } from 'react';
import { View, Text, ActivityIndicator, StyleSheet, Animated, Easing } from 'react-native';
import { COLORS, FONT_SIZES, SPACING } from '@/constants';

interface LoadingProps {
  fullScreen?: boolean;
  message?: string;
  showLogo?: boolean;
}

export const Loading: React.FC<LoadingProps> = ({
  fullScreen = false,
  message,
  showLogo = false,
}) => {
  const spinValue = useRef(new Animated.Value(0)).current;
  const scaleValue = useRef(new Animated.Value(0.8)).current;

  useEffect(() => {
    // Spin animation
    const spinAnimation = Animated.loop(
      Animated.timing(spinValue, {
        toValue: 1,
        duration: 2000,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    );

    // Scale pulse animation
    const pulseAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(scaleValue, {
          toValue: 1,
          duration: 1000,
          easing: Easing.ease,
          useNativeDriver: true,
        }),
        Animated.timing(scaleValue, {
          toValue: 0.8,
          duration: 1000,
          easing: Easing.ease,
          useNativeDriver: true,
        }),
      ])
    );

    spinAnimation.start();
    pulseAnimation.start();

    return () => {
      spinAnimation.stop();
      pulseAnimation.stop();
    };
  }, []);

  const spin = spinValue.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  if (fullScreen) {
    return (
      <View style={styles.fullScreenContainer}>
        {showLogo ? (
          <Animated.View
            style={[
              styles.logoContainer,
              {
                transform: [{ rotate: spin }, { scale: scaleValue }],
              },
            ]}
          >
            <View style={styles.logoBorder}>
              <Text style={styles.logoText}>B</Text>
            </View>
          </Animated.View>
        ) : (
          <ActivityIndicator size="large" color={COLORS.primary.DEFAULT} />
        )}
        {message && <Text style={styles.message}>{message}</Text>}
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ActivityIndicator size="small" color={COLORS.primary.DEFAULT} />
      {message && <Text style={styles.smallMessage}>{message}</Text>}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.md,
    gap: SPACING.sm,
  },
  fullScreenContainer: {
    flex: 1,
    backgroundColor: COLORS.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoContainer: {
    marginBottom: SPACING.xl,
  },
  logoBorder: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 3,
    borderColor: COLORS.primary.DEFAULT,
    backgroundColor: COLORS.background,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: COLORS.primary.DEFAULT,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 20,
    elevation: 10,
  },
  logoText: {
    fontSize: FONT_SIZES['5xl'],
    fontWeight: '700',
    color: COLORS.primary.DEFAULT,
  },
  message: {
    fontSize: FONT_SIZES.base,
    color: COLORS.foregroundMuted,
    marginTop: SPACING.lg,
  },
  smallMessage: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.foregroundMuted,
  },
});
