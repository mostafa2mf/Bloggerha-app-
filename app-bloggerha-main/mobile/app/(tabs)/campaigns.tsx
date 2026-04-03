// Campaigns screen

import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Card, EmptyState } from '@/components/ui';
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS } from '@/constants';
import { useAuthStore, useTranslation } from '@/store';

// Mock campaign data
const mockCampaigns = [
  {
    id: '1',
    title: 'کمپین تبلیغاتی محصول آرایشی',
    title_en: 'Beauty Product Promotion Campaign',
    business: 'برند زیبایی',
    budget: '5,000,000',
    platform: 'instagram',
    status: 'active',
    deadline: '2025-08-15',
  },
  {
    id: '2',
    title: 'معرفی رستوران جدید',
    title_en: 'New Restaurant Launch',
    business: 'رستوران دلیران',
    budget: '3,000,000',
    platform: 'instagram',
    status: 'active',
    deadline: '2025-07-30',
  },
];

export default function CampaignsScreen() {
  const { role } = useAuthStore();
  const { t, isRTL, language } = useTranslation();
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState<'browse' | 'my'>('browse');

  const onRefresh = React.useCallback(async () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 1000);
  }, []);

  const renderCampaignCard = ({ item }: { item: typeof mockCampaigns[0] }) => (
    <Card variant="bordered" style={styles.campaignCard}>
      <View style={styles.campaignHeader}>
        <View style={styles.platformBadge}>
          <Ionicons name="logo-instagram" size={16} color={COLORS.primary.DEFAULT} />
        </View>
        <View style={[styles.statusBadge, item.status === 'active' && styles.activeStatus]}>
          <Text style={styles.statusText}>
            {item.status === 'active' ? (isRTL ? 'فعال' : 'Active') : t(item.status as any)}
          </Text>
        </View>
      </View>

      <Text style={[styles.campaignTitle, isRTL && styles.textRTL]}>
        {language === 'fa' ? item.title : item.title_en}
      </Text>

      <Text style={[styles.businessName, isRTL && styles.textRTL]}>
        {item.business}
      </Text>

      <View style={styles.campaignDetails}>
        <View style={styles.detailItem}>
          <Ionicons name="cash-outline" size={16} color={COLORS.foregroundMuted} />
          <Text style={styles.detailText}>
            {item.budget} {isRTL ? 'تومان' : 'IRR'}
          </Text>
        </View>
        <View style={styles.detailItem}>
          <Ionicons name="calendar-outline" size={16} color={COLORS.foregroundMuted} />
          <Text style={styles.detailText}>{item.deadline}</Text>
        </View>
      </View>

      <TouchableOpacity style={styles.applyButton}>
        <Text style={styles.applyButtonText}>
          {role === 'business'
            ? (isRTL ? 'مشاهده جزئیات' : 'View Details')
            : t('apply_now')}
        </Text>
        <Ionicons
          name={isRTL ? 'arrow-back' : 'arrow-forward'}
          size={18}
          color={COLORS.background}
        />
      </TouchableOpacity>
    </Card>
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={[styles.headerTitle, isRTL && styles.textRTL]}>
          {t('campaigns')}
        </Text>
        {role === 'business' && (
          <TouchableOpacity style={styles.addButton}>
            <Ionicons name="add" size={24} color={COLORS.background} />
          </TouchableOpacity>
        )}
      </View>

      {/* Tabs */}
      <View style={styles.tabsContainer}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'browse' && styles.activeTab]}
          onPress={() => setActiveTab('browse')}
        >
          <Text style={[styles.tabText, activeTab === 'browse' && styles.activeTabText]}>
            {t('browse_campaigns')}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'my' && styles.activeTab]}
          onPress={() => setActiveTab('my')}
        >
          <Text style={[styles.tabText, activeTab === 'my' && styles.activeTabText]}>
            {t('my_campaigns')}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Campaign List */}
      <FlatList
        data={activeTab === 'browse' ? mockCampaigns : []}
        keyExtractor={(item) => item.id}
        renderItem={renderCampaignCard}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={COLORS.primary.DEFAULT}
          />
        }
        ListEmptyComponent={
          <EmptyState
            icon="megaphone-outline"
            title={t('no_campaigns')}
            message={
              isRTL
                ? 'کمپینی برای نمایش وجود ندارد'
                : 'No campaigns to display'
            }
          />
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
  },
  headerTitle: {
    fontSize: FONT_SIZES['2xl'],
    fontWeight: '700',
    color: COLORS.foreground,
  },
  textRTL: {
    textAlign: 'right',
  },
  addButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.primary.DEFAULT,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabsContainer: {
    flexDirection: 'row',
    paddingHorizontal: SPACING.lg,
    marginBottom: SPACING.md,
    gap: SPACING.sm,
  },
  tab: {
    flex: 1,
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
    borderRadius: BORDER_RADIUS.lg,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
  },
  activeTab: {
    backgroundColor: COLORS.primary.DEFAULT,
  },
  tabText: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '600',
    color: COLORS.foregroundMuted,
  },
  activeTabText: {
    color: COLORS.background,
  },
  listContent: {
    padding: SPACING.lg,
    paddingTop: SPACING.sm,
  },
  campaignCard: {
    marginBottom: SPACING.md,
    padding: SPACING.md,
  },
  campaignHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  platformBadge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: COLORS.primary.DEFAULT + '20',
    alignItems: 'center',
    justifyContent: 'center',
  },
  statusBadge: {
    paddingVertical: SPACING.xs,
    paddingHorizontal: SPACING.sm,
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: COLORS.muted.DEFAULT,
  },
  activeStatus: {
    backgroundColor: COLORS.success.DEFAULT + '20',
  },
  statusText: {
    fontSize: FONT_SIZES.xs,
    fontWeight: '600',
    color: COLORS.success.DEFAULT,
  },
  campaignTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '700',
    color: COLORS.foreground,
    marginBottom: SPACING.xs,
  },
  businessName: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.foregroundMuted,
    marginBottom: SPACING.md,
  },
  campaignDetails: {
    flexDirection: 'row',
    gap: SPACING.lg,
    marginBottom: SPACING.md,
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
  },
  detailText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.foregroundMuted,
  },
  applyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.primary.DEFAULT,
    paddingVertical: SPACING.sm,
    borderRadius: BORDER_RADIUS.lg,
    gap: SPACING.sm,
  },
  applyButtonText: {
    fontSize: FONT_SIZES.base,
    fontWeight: '600',
    color: COLORS.background,
  },
});
