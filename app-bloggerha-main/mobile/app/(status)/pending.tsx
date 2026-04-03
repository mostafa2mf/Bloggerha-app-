// Pending approval screen

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Button } from '@/components/ui';
import { COLORS, SPACING, FONT_SIZES } from '@/constants';
import { useAuthStore, useTranslation } from '@/store';

export default function PendingScreen() {
  const { signOut, loading } = useAuthStore();
  const { t, isRTL } = useTranslation();

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        {/* Icon */}
        <View style={styles.iconContainer}>
          <Ionicons name="time" size={64} color={COLORS.warning.DEFAULT} />
        </View>

        {/* Title */}
        <Text style={[styles.title, isRTL && styles.textRTL]}>
          {t('pending_approval_title')}
        </Text>

        {/* Message */}
        <Text style={[styles.message, isRTL && styles.textRTL]}>
          {t('pending_approval_message')}
        </Text>

        {/* Status Badge */}
        <View style={styles.statusBadge}>
          <View style={styles.statusDot} />
          <Text style={styles.statusText}>{t('pending')}</Text>
        </View>

        {/* Logout Button */}
        <Button
          title={t('logout')}
          onPress={signOut}
          loading={loading}
          variant="outline"
          style={styles.logoutButton}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.xl,
  },
  iconContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: COLORS.warning.DEFAULT + '20',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.xl,
    borderWidth: 2,
    borderColor: COLORS.warning.DEFAULT,
  },
  title: {
    fontSize: FONT_SIZES['2xl'],
    fontWeight: '700',
    color: COLORS.foreground,
    marginBottom: SPACING.md,
    textAlign: 'center',
  },
  textRTL: {
    textAlign: 'right',
  },
  message: {
    fontSize: FONT_SIZES.base,
    color: COLORS.foregroundMuted,
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: SPACING.xl,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.warning.DEFAULT + '20',
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.lg,
    borderRadius: 20,
    gap: SPACING.sm,
    marginBottom: SPACING['2xl'],
  },
  statusDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: COLORS.warning.DEFAULT,
  },
  statusText: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '600',
    color: COLORS.warning.DEFAULT,
  },
  logoutButton: {
    width: '100%',
    maxWidth: 300,
  },
});
