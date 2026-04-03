// FormField component with react-hook-form integration

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Input } from '@/components/ui';
import { COLORS, SPACING, FONT_SIZES } from '@/constants';
import { useTranslation } from '@/store';

interface FormFieldProps {
  label?: string;
  error?: string;
  children: React.ReactNode;
}

export const FormField: React.FC<FormFieldProps> = ({
  label,
  error,
  children,
}) => {
  const { isRTL } = useTranslation();

  return (
    <View style={styles.container}>
      {label && (
        <Text style={[styles.label, isRTL && styles.labelRTL]}>{label}</Text>
      )}
      {children}
      {error && (
        <Text style={[styles.error, isRTL && styles.errorRTL]}>{error}</Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: SPACING.md,
  },
  label: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '600',
    color: COLORS.foreground,
    marginBottom: SPACING.xs,
  },
  labelRTL: {
    textAlign: 'right',
  },
  error: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.destructive.DEFAULT,
    marginTop: SPACING.xs,
  },
  errorRTL: {
    textAlign: 'right',
  },
});
