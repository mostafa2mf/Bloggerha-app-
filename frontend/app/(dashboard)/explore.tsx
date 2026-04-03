// Explore Screen - Premium
import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Dimensions,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

const { width } = Dimensions.get('window');
const GOLD = '#D4AF37';
const PURPLE = '#8B5CF6';

const dates = [
  { day: 3, month: 'Apr', weekday: 'Fri' },
  { day: 4, month: 'Apr', weekday: 'Sat' },
  { day: 5, month: 'Apr', weekday: 'Sun' },
  { day: 6, month: 'Apr', weekday: 'Mon' },
  { day: 7, month: 'Apr', weekday: 'Tue' },
];

const events = [
  {
    id: 1,
    title: 'London River Tour',
    venue: '@UBER BOAT BY THAMES CLIPPERS',
    image: 'https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?w=800',
    date: '03 Apr 2026',
    time: '12:00 PM - 3 Hrs',
  },
  {
    id: 2,
    title: 'Rooftop Cocktails',
    venue: '@SKY GARDEN',
    image: 'https://images.unsplash.com/photo-1470337458703-46ad1756a187?w=800',
    date: '04 Apr 2026',
    time: '06:00 PM - 3 Hrs',
  },
];

export default function ExploreScreen() {
  const [selectedDate, setSelectedDate] = useState(3);
  const [hideFullEvents, setHideFullEvents] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 1500);
  }, []);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={GOLD} colors={[GOLD]} />
        }
      >
        {/* Hero */}
        <View style={styles.heroContainer}>
          <Image
            source={{ uri: 'https://images.unsplash.com/photo-1470337458703-46ad1756a187?w=800' }}
            style={styles.heroImage}
          />
          <LinearGradient colors={['rgba(11,11,11,0.3)', 'rgba(11,11,11,0.9)']} style={styles.heroOverlay}>
            <TouchableOpacity style={styles.searchBtn}>
              <Ionicons name="search" size={22} color="#FFF" />
            </TouchableOpacity>
          </LinearGradient>
        </View>

        {/* Title */}
        <View style={styles.titleSection}>
          <Text style={styles.title}>Upcoming Events in </Text>
          <TouchableOpacity style={styles.locationSelector}>
            <Text style={styles.locationColorText}>London</Text>
            <Ionicons name="chevron-down" size={18} color={GOLD} />
          </TouchableOpacity>
        </View>

        {/* Filters */}
        <View style={styles.filtersRow}>
          <TouchableOpacity style={styles.filterChip}>
            <Ionicons name="options-outline" size={18} color={GOLD} />
            <Text style={styles.filterChipText}>Filters</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.filterChip, hideFullEvents && styles.filterChipActive]}
            onPress={() => setHideFullEvents(!hideFullEvents)}
          >
            <Ionicons name="eye-off-outline" size={18} color={hideFullEvents ? '#000' : '#FFF'} />
            <Text style={[styles.filterChipText, hideFullEvents && { color: '#000' }]}>Hide Full</Text>
          </TouchableOpacity>
        </View>

        {/* Date Selector */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.dateScroll}>
          {dates.map((date) => (
            <TouchableOpacity
              key={date.day}
              style={[styles.dateCard, selectedDate === date.day && styles.dateCardActive]}
              onPress={() => setSelectedDate(date.day)}
            >
              <Text style={[styles.dateDay, selectedDate === date.day && styles.dateDayActive]}>{date.day}</Text>
              <Text style={[styles.dateMonthText, selectedDate === date.day && { color: '#000' }]}>{date.month}</Text>
              <Text style={[styles.dateWeekday, selectedDate === date.day && { color: 'rgba(0,0,0,0.6)' }]}>{date.weekday}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Calendar Button */}
        <TouchableOpacity style={styles.calendarBtn}>
          <Ionicons name="calendar-outline" size={18} color={GOLD} />
          <Text style={styles.calendarBtnText}>Show full Calendar</Text>
        </TouchableOpacity>

        {/* Events Count */}
        <View style={styles.eventsCount}>
          <Text style={styles.eventsCountNumber}>133</Text>
          <Text style={styles.eventsCountText}> Events found</Text>
        </View>

        {/* Event Cards */}
        {events.map((event) => (
          <TouchableOpacity key={event.id} style={styles.eventCard}>
            <Image source={{ uri: event.image }} style={styles.eventImage} />
            <TouchableOpacity style={styles.heartBtn}>
              <Ionicons name="heart-outline" size={18} color={GOLD} />
            </TouchableOpacity>
            <View style={styles.eventInfo}>
              <Text style={styles.eventTitle}>{event.title}</Text>
              <Text style={styles.eventVenue}>{event.venue}</Text>
              <View style={styles.eventTimeRow}>
                <Ionicons name="time-outline" size={14} color="#888" />
                <Text style={styles.eventTime}>{event.date} · {event.time}</Text>
              </View>
            </View>
          </TouchableOpacity>
        ))}

        <View style={{ height: 100 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0B0B0B' },
  heroContainer: { height: 200, position: 'relative' },
  heroImage: { width: '100%', height: '100%' },
  heroOverlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'flex-end',
    justifyContent: 'flex-start',
    padding: 16,
  },
  searchBtn: {
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center', justifyContent: 'center',
  },
  titleSection: { flexDirection: 'row', alignItems: 'center', padding: 16, flexWrap: 'wrap' },
  title: { color: '#FFF', fontSize: 26, fontWeight: '700' },
  locationSelector: { flexDirection: 'row', alignItems: 'center' },
  locationColorText: { color: GOLD, fontSize: 26, fontWeight: '700' },
  filtersRow: { flexDirection: 'row', paddingHorizontal: 16, gap: 8, marginBottom: 16 },
  filterChip: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.06)',
    paddingHorizontal: 16, paddingVertical: 10, borderRadius: 24, gap: 6,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)',
  },
  filterChipActive: { backgroundColor: GOLD, borderColor: GOLD },
  filterChipText: { color: '#FFF', fontSize: 14, fontWeight: '500' },
  dateScroll: { paddingHorizontal: 16, marginBottom: 16 },
  dateCard: {
    width: 68, backgroundColor: 'rgba(255,255,255,0.06)',
    borderRadius: 16, padding: 12, alignItems: 'center', marginRight: 8,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.06)',
  },
  dateCardActive: { backgroundColor: GOLD, borderColor: GOLD },
  dateDay: { color: '#FFF', fontSize: 22, fontWeight: '700' },
  dateDayActive: { color: '#000' },
  dateMonthText: { color: '#888', fontSize: 13, fontWeight: '500' },
  dateWeekday: { color: '#555', fontSize: 11 },
  calendarBtn: {
    marginHorizontal: 16, paddingVertical: 12, borderRadius: 14,
    borderWidth: 1, borderColor: 'rgba(212,175,55,0.2)',
    alignItems: 'center', marginBottom: 16,
    flexDirection: 'row', justifyContent: 'center', gap: 8,
    backgroundColor: 'rgba(212,175,55,0.05)',
  },
  calendarBtnText: { color: GOLD, fontSize: 14, fontWeight: '500' },
  eventsCount: { flexDirection: 'row', paddingHorizontal: 16, marginBottom: 16, alignItems: 'baseline' },
  eventsCountNumber: { color: '#EF4444', fontSize: 18, fontWeight: '700' },
  eventsCountText: { color: '#FFF', fontSize: 18, fontWeight: '700' },
  eventCard: {
    marginHorizontal: 16, marginBottom: 14, borderRadius: 22, overflow: 'hidden',
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.06)',
    shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 6,
  },
  eventImage: { width: '100%', height: 180 },
  heartBtn: {
    position: 'absolute', top: 12, right: 12,
    width: 38, height: 38, borderRadius: 19,
    backgroundColor: 'rgba(0,0,0,0.5)', borderWidth: 1, borderColor: 'rgba(212,175,55,0.3)',
    alignItems: 'center', justifyContent: 'center',
  },
  eventInfo: { padding: 16 },
  eventTitle: { color: '#FFF', fontSize: 17, fontWeight: '700', marginBottom: 4 },
  eventVenue: { color: GOLD, fontSize: 13, fontWeight: '600', marginBottom: 6 },
  eventTimeRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  eventTime: { color: '#888', fontSize: 13 },
});
