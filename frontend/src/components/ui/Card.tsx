// Card component - Dark Premium Theme

import React from 'react';
import { View, StyleSheet, ViewStyle, TouchableOpacity } from 'react-native';
import { COLORS, BORDER_RADIUS, SPACING, SHADOWS } from '@/constants';

interface CardProps {
  children: React.ReactNode;
  style?: ViewStyle;
  variant?: 'default' | 'elevated' | 'bordered' | 'gold';
  onPress?: () => void;
  padding?: 'none' | 'sm' | 'md' | 'lg';
}

export const Card: React.FC<CardProps> = ({
  children,
  style,
  variant = 'default',
  onPress,
  padding = 'md',
}) => {
  const getCardStyle = (): ViewStyle => {
    const baseStyle: ViewStyle = {
      borderRadius: BORDER_RADIUS.xl,
      overflow: 'hidden',
    };

    // Padding
    switch (padding) {
      case 'none':
        break;
      case 'sm':
        baseStyle.padding = SPACING.sm;
        break;
      case 'lg':
        baseStyle.padding = SPACING.lg;
        break;
      default:
        baseStyle.padding = SPACING.md;
    }

    // Variant styles
    switch (variant) {
      case 'elevated':
        baseStyle.backgroundColor = COLORS.surfaceElevated;
        Object.assign(baseStyle, SHADOWS.md);
        break;
      case 'bordered':
        baseStyle.backgroundColor = COLORS.surface;
        baseStyle.borderWidth = 1;
        baseStyle.borderColor = COLORS.borderMuted;
        break;
      case 'gold':
        baseStyle.backgroundColor = COLORS.surface;
        baseStyle.borderWidth = 1;
        baseStyle.borderColor = COLORS.primary.DEFAULT;
        Object.assign(baseStyle, SHADOWS.gold);
        break;
      default:
        baseStyle.backgroundColor = COLORS.surface;
    }

    return baseStyle;
  };

  if (onPress) {
    return (
      <TouchableOpacity
        style={[getCardStyle(), style]}
        onPress={onPress}
        activeOpacity={0.7}
      >
        {children}
      </TouchableOpacity>
    );
  }

  return <View style={[getCardStyle(), style]}>{children}</View>;
};
