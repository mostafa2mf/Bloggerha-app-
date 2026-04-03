// Home Dashboard Screen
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
import { router } from 'expo-router';

const { width } = Dimensions.get('window');
const GOLD = '#D4AF37';
const PURPLE = '#8B5CF6';

const featuredEvent = {
  title: 'Drinks & Good Times',
  venue: '@BEASY SOHO',
  date: '03 Apr',
  time: '06:00 PM - 09:00 PM',
  address: '58 Greek St, W1D 3DY, London, GBR',
  image: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=800',
};

const categories = [
  { name: 'Casual Dining', icon: 'restaurant-outline', count: 59 },
  { name: 'Fine Dining', icon: 'wine-outline', count: 32 },
  { name: 'Lounge', icon: 'bed-outline', count: 20 },
  { name: 'Wellness', icon: 'heart-outline', count: 8 },
  { name: 'Activity', icon: 'bicycle-outline', count: 4 },
  { name: 'Gym', icon: 'barbell-outline', count: 4 },
];

const featuredEvents = [
  { id: 1, title: 'Wine Tasting', image: 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=400' },
  { id: 2, title: 'Tech Meetup', image: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=400' },
  { id: 3, title: 'Music Night', image: 'https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?w=400' },
];

export default function HomeScreen() {
  const [selectedFilter, setSelectedFilter] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    setTimeout(() => {
      setRefreshing(false);
    }, 1500);
  }, []);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={GOLD}
            colors={[GOLD]}
          />
        }
      >
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.avatarContainer}>
            <Ionicons name="person" size={22} color="#FFF" />
          </View>
          <TouchableOpacity style={styles.locationBtn}>
            <Ionicons name="location" size={14} color={GOLD} />
            <Text style={styles.locationText}>London</Text>
            <Ionicons name="chevron-down" size={14} color="#888" />
          </TouchableOpacity>
          <View style={styles.headerRight}>
            <TouchableOpacity style={styles.iconBtn}>
              <Ionicons name="search" size={22} color="#FFF" />
            </TouchableOpacity>
            <TouchableOpacity style={styles.iconBtn}>
              <Ionicons name="notifications-outline" size={22} color="#FFF" />
              <View style={styles.notifDot} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Featured Event */}
        <View style={styles.featuredCard}>
          <Image source={{ uri: featuredEvent.image }} style={styles.featuredImage} />
          <LinearGradient
            colors={['transparent', 'rgba(0,0,0,0.85)']}
            style={styles.featuredGradient}
          >
            <View style={styles.featuredContent}>
              <View style={styles.dateBox}>
                <Text style={styles.dateDay}>03</Text>
                <Text style={styles.dateMonth}>Apr</Text>
              </View>
              <View style={styles.featuredInfo}>
                <Text style={styles.featuredTitle}>{featuredEvent.title}</Text>
                <Text style={styles.featuredVenue}>{featuredEvent.venue}</Text>
                <View style={styles.timeRow}>
                  <Ionicons name="time-outline" size={13} color="#AAA" />
                  <Text style={styles.timeText}>{featuredEvent.time}</Text>
                </View>
              </View>
              <TouchableOpacity style={styles.arrowBtn}>
                <Ionicons name="arrow-forward" size={20} color="#000" />
              </TouchableOpacity>
            </View>
          </LinearGradient>
        </View>

        {/* Quick Filters */}
        <View style={styles.filtersRow}>
          {[{ key: 'when', icon: 'calendar-outline', label: 'When' },
            { key: 'where', icon: 'location-outline', label: 'Where' },
            { key: 'event', icon: 'star-outline', label: 'Event' }].map((f) => (
            <TouchableOpacity
              key={f.key}
              style={[styles.filterBtn, selectedFilter === f.key && styles.filterBtnActive]}
              onPress={() => setSelectedFilter(selectedFilter === f.key ? null : f.key)}
            >
              <Ionicons
                name={f.icon as any}
                size={18}
                color={selectedFilter === f.key ? '#000' : GOLD}
              />
              <Text style={[styles.filterText, selectedFilter === f.key && styles.filterTextActive]}>
                {f.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Explore by Type */}
        <Text style={styles.sectionTitle}>Explore by type</Text>
        <View style={styles.categoriesGrid}>
          {categories.map((cat, index) => (
            <TouchableOpacity key={index} style={styles.categoryCard}>
              <View style={styles.categoryBadge}>
                <Text style={styles.badgeText}>{cat.count}</Text>
              </View>
              <View style={styles.categoryIconWrap}>
                <Ionicons name={cat.icon as any} size={26} color={GOLD} />
              </View>
              <Text style={styles.categoryName}>{cat.name}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Featured Events */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Featured events</Text>
          <TouchableOpacity style={styles.seeAllBtn}>
            <Text style={styles.seeAllText}>See all</Text>
            <Ionicons name="arrow-forward" size={14} color={GOLD} />
          </TouchableOpacity>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.eventsScroll}>
          {featuredEvents.map((event) => (
            <TouchableOpacity key={event.id} style={styles.eventCard}>
              <Image source={{ uri: event.image }} style={styles.eventImage} />
              <LinearGradient
                colors={['transparent', 'rgba(0,0,0,0.7)']}
                style={styles.eventGradient}
              >
                <Text style={styles.eventName}>{event.title}</Text>
              </LinearGradient>
              <TouchableOpacity style={styles.heartBtn}>
                <Ionicons name="heart-outline" size={18} color={GOLD} />
              </TouchableOpacity>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <View style={{ height: 100 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0B0B0B',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    gap: 12,
  },
  avatarContainer: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(212,175,55,0.2)',
    borderWidth: 2,
    borderColor: 'rgba(212,175,55,0.4)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  locationBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.06)',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 24,
    gap: 6,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  locationText: {
    color: '#FFF',
    fontSize: 15,
    fontWeight: '600',
  },
  headerRight: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 8,
  },
  iconBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  notifDot: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#EF4444',
  },
  featuredCard: {
    margin: 16,
    borderRadius: 24,
    overflow: 'hidden',
    height: 260,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 12,
  },
  featuredImage: {
    width: '100%',
    height: '100%',
  },
  featuredGradient: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'flex-end',
    padding: 16,
  },
  featuredContent: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.1)',
    padding: 12,
    borderRadius: 16,
    gap: 12,
  },
  dateBox: {
    backgroundColor: 'rgba(212,175,55,0.2)',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(212,175,55,0.3)',
  },
  dateDay: {
    color: GOLD,
    fontSize: 22,
    fontWeight: '700',
  },
  dateMonth: {
    color: '#AAA',
    fontSize: 13,
  },
  featuredInfo: {
    flex: 1,
  },
  featuredTitle: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 2,
  },
  featuredVenue: {
    color: GOLD,
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 4,
  },
  timeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  timeText: {
    color: '#AAA',
    fontSize: 12,
  },
  arrowBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: GOLD,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filtersRow: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    gap: 10,
    marginBottom: 24,
  },
  filterBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.06)',
    paddingVertical: 13,
    borderRadius: 16,
    gap: 8,
    borderWidth: 1,
    borderColor: 'rgba(212,175,55,0.15)',
  },
  filterBtnActive: {
    backgroundColor: GOLD,
    borderColor: GOLD,
  },
  filterText: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '600',
  },
  filterTextActive: {
    color: '#000',
  },
  sectionTitle: {
    color: '#FFF',
    fontSize: 20,
    fontWeight: '700',
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  categoriesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 12,
    gap: 8,
    marginBottom: 28,
  },
  categoryCard: {
    width: (width - 48) / 3,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 18,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
  },
  categoryBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: GOLD,
    borderRadius: 10,
    minWidth: 24,
    height: 22,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
  },
  badgeText: {
    color: '#000',
    fontSize: 11,
    fontWeight: '700',
  },
  categoryIconWrap: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(212,175,55,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  categoryName: {
    color: '#CCC',
    fontSize: 11,
    fontWeight: '600',
    textAlign: 'center',
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  seeAllBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  seeAllText: {
    color: GOLD,
    fontSize: 13,
    fontWeight: '600',
  },
  eventsScroll: {
    paddingLeft: 16,
  },
  eventCard: {
    width: 160,
    height: 210,
    marginRight: 12,
    borderRadius: 18,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  eventImage: {
    width: '100%',
    height: '100%',
  },
  eventGradient: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'flex-end',
    padding: 12,
  },
  eventName: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '700',
  },
  heartBtn: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: 'rgba(0,0,0,0.5)',
    borderWidth: 1,
    borderColor: 'rgba(212,175,55,0.3)',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
