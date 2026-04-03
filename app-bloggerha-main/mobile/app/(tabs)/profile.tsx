// Profile screen

import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Card, Avatar, Button } from '@/components/ui';
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS } from '@/constants';
import { useAuthStore, useTranslation } from '@/store';

export default function ProfileScreen() {
  const { profile, role, signOut, loading } = useAuthStore();
  const { t, isRTL, language, setLanguage } = useTranslation();

  const getDisplayName = () => {
    if (profile?.firstName && profile?.lastName) {
      return `${profile.firstName} ${profile.lastName}`;
    }
    return profile?.username || 'User';
  };

  const handleLogout = () => {
    Alert.alert(
      isRTL ? 'خروج' : 'Logout',
      isRTL ? 'آیا مطمئن هستید؟' : 'Are you sure you want to logout?',
      [
        {
          text: t('cancel'),
          style: 'cancel',
        },
        {
          text: t('logout'),
          style: 'destructive',
          onPress: signOut,
        },
      ]
    );
  };

  const menuItems = [
    {
      icon: 'person-outline',
      label: t('edit_profile'),
      onPress: () => {},
    },
    {
      icon: 'notifications-outline',
      label: t('notifications'),
      onPress: () => {},
    },
    {
      icon: 'language-outline',
      label: t('language'),
      value: language === 'fa' ? 'فارسی' : 'English',
      onPress: () => setLanguage(language === 'fa' ? 'en' : 'fa'),
    },
    {
      icon: 'shield-checkmark-outline',
      label: t('privacy_policy'),
      onPress: () => {},
    },
    {
      icon: 'document-text-outline',
      label: t('terms_of_service'),
      onPress: () => {},
    },
    {
      icon: 'help-circle-outline',
      label: t('contact_support'),
      onPress: () => {},
    },
  ];

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={[styles.headerTitle, isRTL && styles.textRTL]}>
            {t('profile')}
          </Text>
          <TouchableOpacity style={styles.settingsButton}>
            <Ionicons name="settings-outline" size={24} color={COLORS.foreground} />
          </TouchableOpacity>
        </View>

        {/* Profile Card */}
        <Card variant="gold" style={styles.profileCard}>
          <Avatar
            source={profile?.avatarUrl}
            name={getDisplayName()}
            size="xl"
            showEdit
          />
          <Text style={[styles.displayName, isRTL && styles.textRTL]}>
            {getDisplayName()}
          </Text>
          <Text style={[styles.username, isRTL && styles.textRTL]}>
            @{profile?.username}
          </Text>
          <View style={styles.roleBadge}>
            <Ionicons
              name={role === 'business' ? 'business' : 'person'}
              size={14}
              color={COLORS.primary.DEFAULT}
            />
            <Text style={styles.roleText}>
              {role === 'business'
                ? (isRTL ? 'کسب و کار' : 'Business')
                : (isRTL ? 'بلاگر' : 'Blogger')}
            </Text>
          </View>
          {role === 'business' && profile?.businessName && (
            <Text style={[styles.businessName, isRTL && styles.textRTL]}>
              {profile.businessName}
            </Text>
          )}
        </Card>

        {/* Menu Items */}
        <Card variant="bordered" style={styles.menuCard}>
          {menuItems.map((item, index) => (
            <TouchableOpacity
              key={index}
              style={[
                styles.menuItem,
                index < menuItems.length - 1 && styles.menuItemBorder,
              ]}
              onPress={item.onPress}
            >
              <View style={styles.menuItemLeft}>
                <View style={styles.menuIconContainer}>
                  <Ionicons
                    name={item.icon as any}
                    size={20}
                    color={COLORS.primary.DEFAULT}
                  />
                </View>
                <Text style={[styles.menuLabel, isRTL && styles.textRTL]}>
                  {item.label}
                </Text>
              </View>
              <View style={styles.menuItemRight}>
                {item.value && (
                  <Text style={styles.menuValue}>{item.value}</Text>
                )}
                <Ionicons
                  name={isRTL ? 'chevron-back' : 'chevron-forward'}
                  size={20}
                  color={COLORS.foregroundMuted}
                />
              </View>
            </TouchableOpacity>
          ))}
        </Card>

        {/* Logout Button */}
        <Button
          title={t('logout')}
          onPress={handleLogout}
          loading={loading}
          variant="destructive"
          style={styles.logoutButton}
        />

        {/* Version */}
        <Text style={styles.versionText}>
          {t('version')} 1.0.0
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollContent: {
    padding: SPACING.lg,
    paddingBottom: SPACING['2xl'],
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.lg,
  },
  headerTitle: {
    fontSize: FONT_SIZES['2xl'],
    fontWeight: '700',
    color: COLORS.foreground,
  },
  textRTL: {
    textAlign: 'right',
  },
  settingsButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileCard: {
    alignItems: 'center',
    padding: SPACING.xl,
    marginBottom: SPACING.lg,
  },
  displayName: {
    fontSize: FONT_SIZES.xl,
    fontWeight: '700',
    color: COLORS.foreground,
    marginTop: SPACING.md,
  },
  username: {
    fontSize: FONT_SIZES.base,
    color: COLORS.foregroundMuted,
    marginTop: SPACING.xs,
  },
  roleBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primary.DEFAULT + '20',
    paddingVertical: SPACING.xs,
    paddingHorizontal: SPACING.md,
    borderRadius: 16,
    marginTop: SPACING.md,
    gap: SPACING.xs,
  },
  roleText: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '600',
    color: COLORS.primary.DEFAULT,
  },
  businessName: {
    fontSize: FONT_SIZES.base,
    color: COLORS.foreground,
    marginTop: SPACING.sm,
  },
  menuCard: {
    padding: 0,
    marginBottom: SPACING.lg,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.lg,
  },
  menuItemBorder: {
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderSubtle,
  },
  menuItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
  },
  menuIconContainer: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.primary.DEFAULT + '15',
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuLabel: {
    fontSize: FONT_SIZES.base,
    color: COLORS.foreground,
  },
  menuItemRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  menuValue: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.foregroundMuted,
  },
  logoutButton: {
    marginBottom: SPACING.lg,
  },
  versionText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.foregroundMuted,
    textAlign: 'center',
  },
});
