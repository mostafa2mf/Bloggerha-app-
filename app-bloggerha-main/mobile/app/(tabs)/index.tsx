// Home / Dashboard screen

import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Card, Avatar } from '@/components/ui';
import { COLORS, SPACING, FONT_SIZES } from '@/constants';
import { useAuthStore, useTranslation } from '@/store';

export default function HomeScreen() {
  const { profile, role } = useAuthStore();
  const { t, isRTL, language, setLanguage } = useTranslation();
  const [refreshing, setRefreshing] = React.useState(false);

  const onRefresh = React.useCallback(async () => {
    setRefreshing(true);
    // Add refresh logic here
    setTimeout(() => setRefreshing(false), 1000);
  }, []);

  const getDisplayName = () => {
    if (profile?.firstName && profile?.lastName) {
      return `${profile.firstName} ${profile.lastName}`;
    }
    return profile?.username || 'User';
  };

  const toggleLanguage = () => {
    setLanguage(language === 'fa' ? 'en' : 'fa');
  };

  const quickActions = role === 'business'
    ? [
        { icon: 'add-circle', label: isRTL ? 'کمپین جدید' : 'New Campaign', route: '/campaigns/create' },
        { icon: 'people', label: isRTL ? 'بلاگرها' : 'Bloggers', route: '/campaigns' },
        { icon: 'analytics', label: isRTL ? 'گزارشات' : 'Reports', route: '/profile' },
      ]
    : [
        { icon: 'search', label: isRTL ? 'جستجو کمپین' : 'Find Campaigns', route: '/campaigns' },
        { icon: 'briefcase', label: isRTL ? 'درخواست‌های من' : 'My Applications', route: '/campaigns' },
        { icon: 'wallet', label: isRTL ? 'درآمد' : 'Earnings', route: '/profile' },
      ];

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={COLORS.primary.DEFAULT}
          />
        }
      >
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <Avatar
              source={profile?.avatarUrl}
              name={getDisplayName()}
              size="md"
            />
            <View style={styles.greeting}>
              <Text style={styles.welcomeText}>{t('welcome_back')}</Text>
              <Text style={[styles.userName, isRTL && styles.textRTL]}>
                {getDisplayName()}
              </Text>
            </View>
          </View>
          <View style={styles.headerRight}>
            <TouchableOpacity style={styles.headerButton} onPress={toggleLanguage}>
              <Text style={styles.langText}>{language === 'fa' ? 'EN' : 'فا'}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.headerButton}>
              <Ionicons name="notifications-outline" size={24} color={COLORS.foreground} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Role Badge */}
        <View style={styles.roleBadge}>
          <Ionicons
            name={role === 'business' ? 'business' : 'person'}
            size={16}
            color={COLORS.primary.DEFAULT}
          />
          <Text style={styles.roleText}>
            {role === 'business'
              ? (isRTL ? 'کسب و کار' : 'Business')
              : (isRTL ? 'بلاگر' : 'Blogger')}
          </Text>
        </View>

        {/* Quick Actions */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, isRTL && styles.textRTL]}>
            {isRTL ? 'دسترسی سریع' : 'Quick Actions'}
          </Text>
          <View style={styles.actionsGrid}>
            {quickActions.map((action, index) => (
              <Card
                key={index}
                variant="bordered"
                style={styles.actionCard}
                onPress={() => router.push(action.route as any)}
              >
                <View style={styles.actionIconContainer}>
                  <Ionicons
                    name={action.icon as any}
                    size={28}
                    color={COLORS.primary.DEFAULT}
                  />
                </View>
                <Text style={[styles.actionLabel, isRTL && styles.textRTL]}>
                  {action.label}
                </Text>
              </Card>
            ))}
          </View>
        </View>

        {/* Stats Section */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, isRTL && styles.textRTL]}>
            {isRTL ? 'آمار' : 'Statistics'}
          </Text>
          <View style={styles.statsGrid}>
            <Card variant="gold" style={styles.statCard}>
              <Text style={styles.statValue}>0</Text>
              <Text style={[styles.statLabel, isRTL && styles.textRTL]}>
                {role === 'business'
                  ? (isRTL ? 'کمپین فعال' : 'Active Campaigns')
                  : (isRTL ? 'درخواست فعال' : 'Active Applications')}
              </Text>
            </Card>
            <Card variant="bordered" style={styles.statCard}>
              <Text style={styles.statValue}>0</Text>
              <Text style={[styles.statLabel, isRTL && styles.textRTL]}>
                {isRTL ? 'پیام جدید' : 'New Messages'}
              </Text>
            </Card>
          </View>
        </View>

        {/* Recent Activity */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, isRTL && styles.textRTL]}>
            {isRTL ? 'فعالیت اخیر' : 'Recent Activity'}
          </Text>
          <Card variant="bordered" style={styles.emptyCard}>
            <Ionicons name="calendar-outline" size={48} color={COLORS.foregroundMuted} />
            <Text style={styles.emptyText}>
              {isRTL ? 'فعالیتی موجود نیست' : 'No recent activity'}
            </Text>
          </Card>
        </View>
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
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
  },
  greeting: {
    gap: 2,
  },
  welcomeText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.foregroundMuted,
  },
  userName: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '700',
    color: COLORS.foreground,
  },
  textRTL: {
    textAlign: 'right',
  },
  headerRight: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  headerButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.borderMuted,
  },
  langText: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '600',
    color: COLORS.primary.DEFAULT,
  },
  roleBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: COLORS.primary.DEFAULT + '20',
    paddingVertical: SPACING.xs,
    paddingHorizontal: SPACING.md,
    borderRadius: 20,
    gap: SPACING.xs,
    marginBottom: SPACING.xl,
    borderWidth: 1,
    borderColor: COLORS.primary.DEFAULT,
  },
  roleText: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '600',
    color: COLORS.primary.DEFAULT,
  },
  section: {
    marginBottom: SPACING.xl,
  },
  sectionTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '700',
    color: COLORS.foreground,
    marginBottom: SPACING.md,
  },
  actionsGrid: {
    flexDirection: 'row',
    gap: SPACING.md,
  },
  actionCard: {
    flex: 1,
    alignItems: 'center',
    padding: SPACING.md,
  },
  actionIconContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: COLORS.primary.DEFAULT + '15',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.sm,
  },
  actionLabel: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '500',
    color: COLORS.foreground,
    textAlign: 'center',
  },
  statsGrid: {
    flexDirection: 'row',
    gap: SPACING.md,
  },
  statCard: {
    flex: 1,
    alignItems: 'center',
    padding: SPACING.lg,
  },
  statValue: {
    fontSize: FONT_SIZES['3xl'],
    fontWeight: '700',
    color: COLORS.primary.DEFAULT,
    marginBottom: SPACING.xs,
  },
  statLabel: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.foregroundMuted,
    textAlign: 'center',
  },
  emptyCard: {
    alignItems: 'center',
    padding: SPACING.xl,
  },
  emptyText: {
    fontSize: FONT_SIZES.base,
    color: COLORS.foregroundMuted,
    marginTop: SPACING.md,
  },
});
