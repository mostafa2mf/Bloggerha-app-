// My Events Screen - Premium
import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Alert,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

const GOLD = '#D4AF37';

const tabs = [
  { id: 'pending', label: 'Pending Invites', icon: 'mail', count: 30 },
  { id: 'confirm', label: 'To Confirm', icon: 'checkmark-circle' },
  { id: 'visit', label: 'To Visit', icon: 'location' },
  { id: 'deliver', label: 'To Deliver', icon: 'gift' },
];

const mockEvents = [
  {
    id: 1, title: 'London River Tour', venue: '@UBER BOAT BY THAMES CLIPPERS',
    date: '03 Apr 2026 12:00 PM', duration: '3 Hrs',
    image: 'https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?w=400',
  },
  {
    id: 2, title: 'Wholesome Bites', venue: "@MONTY'S LONDON",
    date: '03 Apr 2026 12:00 PM', duration: '1 hr',
    image: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=400',
  },
  {
    id: 3, title: 'Light & Fresh Lunch', venue: "@MONTY'S LONDON",
    date: '04 Apr 2026 01:00 PM', duration: '2 Hrs',
    image: 'https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?w=400',
  },
];

export default function MyEventsScreen() {
  const [activeTab, setActiveTab] = useState('pending');
  const [loadingId, setLoadingId] = useState<number | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 1500);
  }, []);

  const handleAccept = async (eventId: number) => {
    setLoadingId(eventId);
    await new Promise(resolve => setTimeout(resolve, 1000));
    setLoadingId(null);
    Alert.alert('موفق', 'دعوت‌نامه قبول شد!');
  };

  const handleDecline = (eventId: number) => {
    Alert.alert('رد دعوت‌نامه', 'آیا مطمئن هستید؟', [
      { text: 'لغو', style: 'cancel' },
      { text: 'رد کردن', style: 'destructive', onPress: () => Alert.alert('رد شد') },
    ]);
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>My Events</Text>
        <View style={styles.headerRight}>
          <TouchableOpacity style={styles.locationBtn}>
            <Ionicons name="location" size={14} color={GOLD} />
            <Text style={styles.locationText}>London</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.notifBtn}>
            <Ionicons name="notifications-outline" size={22} color="#FFF" />
          </TouchableOpacity>
        </View>
      </View>

      {/* Tabs */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.tabsScroll}>
        {tabs.map((tab) => (
          <TouchableOpacity
            key={tab.id}
            style={[styles.tabItem, activeTab === tab.id && styles.tabItemActive]}
            onPress={() => setActiveTab(tab.id)}
          >
            {activeTab === tab.id ? (
              <LinearGradient
                colors={[GOLD, '#C5A028']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.activeTabGradient}
              >
                {tab.count ? (
                  <View style={styles.tabBadge}>
                    <Text style={styles.tabBadgeText}>{tab.count}</Text>
                  </View>
                ) : null}
                <Ionicons name={tab.icon as any} size={22} color="#000" />
                <Text style={styles.tabLabelActive}>{tab.label}</Text>
              </LinearGradient>
            ) : (
              <>
                <Ionicons name={tab.icon as any} size={22} color="#666" />
                <Text style={styles.tabLabel}>{tab.label}</Text>
              </>
            )}
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Events List */}
      <ScrollView
        style={styles.eventsList}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={GOLD} colors={[GOLD]} />
        }
      >
        {mockEvents.map((event) => (
          <View key={event.id} style={styles.eventCard}>
            <Image source={{ uri: event.image }} style={styles.eventImage} />
            <View style={styles.eventContent}>
              <Text style={styles.eventTitle} numberOfLines={1}>{event.title}</Text>
              <Text style={styles.eventVenue} numberOfLines={1}>{event.venue}</Text>
              <Text style={styles.eventDate}>{event.date} - {event.duration}</Text>
              <View style={styles.actionButtons}>
                <TouchableOpacity style={styles.declineBtn} onPress={() => handleDecline(event.id)}>
                  <Text style={styles.declineBtnText}>Decline</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.acceptBtn}
                  onPress={() => handleAccept(event.id)}
                  disabled={loadingId === event.id}
                >
                  <LinearGradient
                    colors={[GOLD, '#C5A028']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={styles.acceptGradient}
                  >
                    {loadingId === event.id ? (
                      <ActivityIndicator color="#000" size="small" />
                    ) : (
                      <Text style={styles.acceptBtnText}>Accept</Text>
                    )}
                  </LinearGradient>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        ))}
        <View style={{ height: 100 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0B0B0B' },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16,
  },
  headerTitle: { color: '#FFF', fontSize: 26, fontWeight: '700' },
  headerRight: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  locationBtn: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.06)', paddingHorizontal: 14, paddingVertical: 8,
    borderRadius: 24, gap: 6, borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)',
  },
  locationText: { color: '#FFF', fontSize: 13, fontWeight: '600' },
  notifBtn: {
    width: 42, height: 42, borderRadius: 21,
    backgroundColor: 'rgba(255,255,255,0.06)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)',
    alignItems: 'center', justifyContent: 'center',
  },
  tabsScroll: { paddingHorizontal: 16, marginBottom: 16, maxHeight: 100 },
  tabItem: {
    backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 16,
    padding: 14, marginRight: 8, alignItems: 'center', minWidth: 88,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.06)',
  },
  tabItemActive: { backgroundColor: 'transparent', padding: 0, borderWidth: 0 },
  activeTabGradient: {
    borderRadius: 16, padding: 14, alignItems: 'center', minWidth: 100, position: 'relative',
  },
  tabBadge: {
    position: 'absolute', top: 6, right: 6,
    backgroundColor: '#22C55E', borderRadius: 10,
    minWidth: 22, height: 22, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4,
  },
  tabBadgeText: { color: '#FFF', fontSize: 11, fontWeight: '700' },
  tabLabel: { color: '#888', fontSize: 11, marginTop: 6, textAlign: 'center' },
  tabLabelActive: { color: '#000', fontSize: 11, marginTop: 6, textAlign: 'center', fontWeight: '700' },
  eventsList: { flex: 1, paddingHorizontal: 16 },
  eventCard: {
    backgroundColor: 'rgba(255,255,255,0.04)', borderRadius: 20, marginBottom: 12,
    flexDirection: 'row', padding: 12, gap: 12,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.06)',
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.2, shadowRadius: 6, elevation: 4,
  },
  eventImage: { width: 80, height: 80, borderRadius: 14 },
  eventContent: { flex: 1 },
  eventTitle: { color: '#FFF', fontSize: 15, fontWeight: '700', marginBottom: 2 },
  eventVenue: { color: GOLD, fontSize: 12, fontWeight: '600', marginBottom: 4 },
  eventDate: { color: '#888', fontSize: 12, marginBottom: 10 },
  actionButtons: { flexDirection: 'row', gap: 8 },
  declineBtn: {
    flex: 1, backgroundColor: 'rgba(255,255,255,0.08)',
    paddingVertical: 8, borderRadius: 12, alignItems: 'center',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)',
  },
  declineBtnText: { color: '#FFF', fontSize: 13, fontWeight: '600' },
  acceptBtn: { flex: 1, borderRadius: 12, overflow: 'hidden' },
  acceptGradient: { paddingVertical: 8, alignItems: 'center' },
  acceptBtnText: { color: '#000', fontSize: 13, fontWeight: '700' },
});
