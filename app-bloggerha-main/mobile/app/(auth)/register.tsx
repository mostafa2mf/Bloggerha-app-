// Role selection screen

import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Link, router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Card } from '@/components/ui';
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS } from '@/constants';
import { useTranslation } from '@/store';

export default function RegisterScreen() {
  const { t, isRTL } = useTranslation();

  return (
    <View style={styles.container}>
      {/* Back Button */}
      <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
        <Ionicons
          name={isRTL ? 'arrow-forward' : 'arrow-back'}
          size={24}
          color={COLORS.foreground}
        />
      </TouchableOpacity>

      {/* Header */}
      <View style={styles.header}>
        <View style={styles.logoBorder}>
          <Text style={styles.logoText}>B</Text>
        </View>
        <Text style={[styles.title, isRTL && styles.textRTL]}>{t('choose_role')}</Text>
        <Text style={[styles.subtitle, isRTL && styles.textRTL]}>
          {isRTL
            ? 'برای ادامه یکی از نقش‌ها را انتخاب کنید'
            : 'Select a role to continue'}
        </Text>
      </View>

      {/* Role Cards */}
      <View style={styles.cardsContainer}>
        {/* Blogger Card */}
        <Card
          variant="gold"
          style={styles.roleCard}
          onPress={() => router.push('/(auth)/blogger')}
        >
          <View style={styles.iconContainer}>
            <Ionicons name="person" size={40} color={COLORS.primary.DEFAULT} />
          </View>
          <Text style={[styles.roleTitle, isRTL && styles.textRTL]}>
            {t('i_am_blogger')}
          </Text>
          <Text style={[styles.roleDescription, isRTL && styles.textRTL]}>
            {isRTL
              ? 'بلاگر یا اینفلوئنسر هستم و می‌خواهم با برندها همکاری کنم'
              : 'I create content and want to collaborate with brands'}
          </Text>
          <View style={styles.arrowContainer}>
            <Ionicons
              name={isRTL ? 'arrow-back-circle' : 'arrow-forward-circle'}
              size={32}
              color={COLORS.primary.DEFAULT}
            />
          </View>
        </Card>

        {/* Business Card */}
        <Card
          variant="gold"
          style={styles.roleCard}
          onPress={() => router.push('/(auth)/business')}
        >
          <View style={styles.iconContainer}>
            <Ionicons name="business" size={40} color={COLORS.primary.DEFAULT} />
          </View>
          <Text style={[styles.roleTitle, isRTL && styles.textRTL]}>
            {t('i_am_business')}
          </Text>
          <Text style={[styles.roleDescription, isRTL && styles.textRTL]}>
            {isRTL
              ? 'صاحب کسب و کار هستم و می‌خواهم با بلاگرها همکاری کنم'
              : 'I have a business and want to work with influencers'}
          </Text>
          <View style={styles.arrowContainer}>
            <Ionicons
              name={isRTL ? 'arrow-back-circle' : 'arrow-forward-circle'}
              size={32}
              color={COLORS.primary.DEFAULT}
            />
          </View>
        </Card>
      </View>

      {/* Login Link */}
      <View style={styles.loginSection}>
        <Text style={styles.loginText}>{t('already_have_account')}</Text>
        <Link href="/(auth)/login" asChild>
          <TouchableOpacity>
            <Text style={styles.loginLink}>{t('login')}</Text>
          </TouchableOpacity>
        </Link>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    padding: SPACING.lg,
    paddingTop: SPACING['3xl'],
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.lg,
  },
  header: {
    alignItems: 'center',
    marginBottom: SPACING.xl,
  },
  logoBorder: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 2,
    borderColor: COLORS.primary.DEFAULT,
    backgroundColor: COLORS.background,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.md,
  },
  logoText: {
    fontSize: FONT_SIZES['3xl'],
    fontWeight: '700',
    color: COLORS.primary.DEFAULT,
  },
  title: {
    fontSize: FONT_SIZES['2xl'],
    fontWeight: '700',
    color: COLORS.foreground,
    marginBottom: SPACING.xs,
  },
  textRTL: {
    textAlign: 'right',
  },
  subtitle: {
    fontSize: FONT_SIZES.base,
    color: COLORS.foregroundMuted,
  },
  cardsContainer: {
    flex: 1,
    gap: SPACING.lg,
  },
  roleCard: {
    padding: SPACING.lg,
    alignItems: 'center',
  },
  iconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: COLORS.primary.DEFAULT + '20',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.md,
  },
  roleTitle: {
    fontSize: FONT_SIZES.xl,
    fontWeight: '700',
    color: COLORS.foreground,
    marginBottom: SPACING.xs,
  },
  roleDescription: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.foregroundMuted,
    textAlign: 'center',
    marginBottom: SPACING.md,
  },
  arrowContainer: {
    position: 'absolute',
    bottom: SPACING.md,
    right: SPACING.md,
  },
  loginSection: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: SPACING.lg,
    gap: SPACING.xs,
  },
  loginText: {
    color: COLORS.foregroundMuted,
    fontSize: FONT_SIZES.base,
  },
  loginLink: {
    color: COLORS.primary.DEFAULT,
    fontSize: FONT_SIZES.base,
    fontWeight: '600',
  },
});
