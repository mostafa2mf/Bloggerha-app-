// Profile Screen - Premium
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

export default function ProfileScreen() {
  const [activeTab, setActiveTab] = useState<'engagement' | 'health'>('engagement');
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
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <View style={styles.avatar}>
              <Ionicons name="person" size={22} color="#FFF" />
            </View>
            <View>
              <Text style={styles.greeting}>Hi, Mostafa</Text>
              <Text style={styles.role}>Influencer</Text>
            </View>
          </View>
          <View style={styles.headerRight}>
            <TouchableOpacity style={styles.iconBtn}>
              <Ionicons name="create-outline" size={22} color="#FFF" />
            </TouchableOpacity>
            <TouchableOpacity style={styles.iconBtn}>
              <Ionicons name="settings-outline" size={22} color="#FFF" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Cover Photo */}
        <View style={styles.coverContainer}>
          <Image
            source={{ uri: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800' }}
            style={styles.coverImage}
          />
          <LinearGradient colors={['transparent', '#0B0B0B']} style={styles.coverGradient} />
          <View style={styles.profilePicContainer}>
            <Image
              source={{ uri: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200' }}
              style={styles.profilePic}
            />
          </View>
          <View style={styles.photoCount}>
            <Ionicons name="images-outline" size={14} color="#FFF" />
            <Text style={styles.photoCountText}>1/7</Text>
          </View>
        </View>

        {/* Name Section */}
        <View style={styles.nameSection}>
          <View>
            <Text style={styles.userName}>Mostafa Maleki</Text>
            <Text style={styles.userRole}>Influencer</Text>
          </View>
          <TouchableOpacity style={styles.instagramBtn}>
            <Ionicons name="logo-instagram" size={22} color="#FFF" />
          </TouchableOpacity>
        </View>

        {/* Tabs */}
        <View style={styles.tabsContainer}>
          <TouchableOpacity
            style={[styles.tab, activeTab === 'engagement' && styles.tabActive]}
            onPress={() => setActiveTab('engagement')}
          >
            {activeTab === 'engagement' ? (
              <LinearGradient colors={[GOLD, '#C5A028']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.tabGradient}>
                <Text style={styles.tabTextActive}>ENGAGEMENT</Text>
              </LinearGradient>
            ) : (
              <Text style={styles.tabText}>ENGAGEMENT</Text>
            )}
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tab, activeTab === 'health' && styles.tabActive]}
            onPress={() => setActiveTab('health')}
          >
            {activeTab === 'health' ? (
              <LinearGradient colors={[GOLD, '#C5A028']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.tabGradient}>
                <Text style={styles.tabTextActive}>PROFILE HEALTH</Text>
              </LinearGradient>
            ) : (
              <Text style={styles.tabText}>PROFILE HEALTH</Text>
            )}
          </TouchableOpacity>
        </View>

        {/* Facebook Link */}
        <View style={styles.linkSection}>
          <Ionicons name="logo-facebook" size={28} color="#1877F2" />
          <Text style={styles.linkText}>
            Link your Facebook account to improve your chances of getting access to exclusive events.
          </Text>
          <TouchableOpacity style={styles.facebookBtn}>
            <LinearGradient colors={['#1877F2', '#0D65D9']} style={styles.facebookGradient}>
              <Ionicons name="logo-facebook" size={18} color="#FFF" />
              <Text style={styles.facebookBtnText}>Link Facebook</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>

        {/* Stats */}
        {activeTab === 'engagement' && (
          <View style={styles.statsGrid}>
            {[
              { icon: 'people', color: GOLD, value: '12.5K', label: 'Followers' },
              { icon: 'trending-up', color: '#22C55E', value: '4.2%', label: 'Engagement' },
              { icon: 'ribbon', color: '#8B5CF6', value: '8', label: 'Campaigns' },
              { icon: 'star', color: '#F59E0B', value: '4.8', label: 'Rating' },
            ].map((stat, i) => (
              <View key={i} style={styles.statCard}>
                <View style={[styles.statIconWrap, { backgroundColor: `${stat.color}18` }]}>
                  <Ionicons name={stat.icon as any} size={22} color={stat.color} />
                </View>
                <Text style={styles.statValue}>{stat.value}</Text>
                <Text style={styles.statLabel}>{stat.label}</Text>
              </View>
            ))}
          </View>
        )}

        {activeTab === 'health' && (
          <View style={styles.healthSection}>
            {[
              { icon: 'checkmark-circle', color: '#22C55E', title: 'Profile Complete', sub: 'All required fields filled' },
              { icon: 'checkmark-circle', color: '#22C55E', title: 'Instagram Connected', sub: '@mostafa_maleki' },
              { icon: 'alert-circle', color: '#F59E0B', title: 'Facebook Not Linked', sub: 'Link for better opportunities' },
            ].map((item, i) => (
              <View key={i} style={styles.healthItem}>
                <View style={[styles.healthIcon, { backgroundColor: `${item.color}18` }]}>
                  <Ionicons name={item.icon as any} size={22} color={item.color} />
                </View>
                <View style={styles.healthContent}>
                  <Text style={styles.healthTitle}>{item.title}</Text>
                  <Text style={styles.healthSubtitle}>{item.sub}</Text>
                </View>
              </View>
            ))}
          </View>
        )}

        {/* Menu */}
        <View style={styles.menuContainer}>
          <TouchableOpacity style={styles.menuItem}>
            <View style={[styles.menuIcon, { backgroundColor: 'rgba(212,175,55,0.12)' }]}>
              <Ionicons name="settings-outline" size={20} color={GOLD} />
            </View>
            <Text style={styles.menuItemText}>Settings</Text>
            <Ionicons name="chevron-forward" size={18} color="#555" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.menuItem}>
            <View style={[styles.menuIcon, { backgroundColor: 'rgba(139,92,246,0.12)' }]}>
              <Ionicons name="help-circle-outline" size={20} color="#8B5CF6" />
            </View>
            <Text style={styles.menuItemText}>Help & Support</Text>
            <Ionicons name="chevron-forward" size={18} color="#555" />
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.menuItem, styles.logoutItem]}
            onPress={() => router.replace('/')}
          >
            <View style={[styles.menuIcon, { backgroundColor: 'rgba(239,68,68,0.12)' }]}>
              <Ionicons name="log-out-outline" size={20} color="#EF4444" />
            </View>
            <Text style={styles.logoutText}>Logout</Text>
          </TouchableOpacity>
        </View>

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
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  avatar: {
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: 'rgba(212,175,55,0.2)', borderWidth: 2, borderColor: 'rgba(212,175,55,0.4)',
    alignItems: 'center', justifyContent: 'center',
  },
  greeting: { color: '#FFF', fontSize: 18, fontWeight: '600' },
  role: { color: GOLD, fontSize: 12 },
  headerRight: { flexDirection: 'row', gap: 8 },
  iconBtn: {
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.06)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)',
    alignItems: 'center', justifyContent: 'center',
  },
  coverContainer: { height: 320, position: 'relative' },
  coverImage: { width: '100%', height: '100%' },
  coverGradient: { ...StyleSheet.absoluteFillObject, top: '50%' },
  profilePicContainer: { position: 'absolute', bottom: 16, left: 20 },
  profilePic: {
    width: 80, height: 80, borderRadius: 40,
    borderWidth: 3, borderColor: GOLD,
  },
  photoCount: {
    position: 'absolute', bottom: 20, right: 20,
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: 'rgba(0,0,0,0.5)', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12,
  },
  photoCountText: { color: '#FFF', fontSize: 12 },
  nameSection: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16,
  },
  userName: { color: '#FFF', fontSize: 24, fontWeight: '700' },
  userRole: { color: '#888', fontSize: 14 },
  instagramBtn: {
    width: 48, height: 48, borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.06)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)',
    alignItems: 'center', justifyContent: 'center',
  },
  tabsContainer: {
    flexDirection: 'row', marginHorizontal: 16, marginBottom: 16,
    backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 14, padding: 4,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.06)',
  },
  tab: { flex: 1, paddingVertical: 12, alignItems: 'center', borderRadius: 11 },
  tabActive: { padding: 0 },
  tabGradient: {
    flex: 1, width: '100%', paddingVertical: 12, alignItems: 'center', borderRadius: 11,
  },
  tabText: { color: '#888', fontSize: 12, fontWeight: '600' },
  tabTextActive: { color: '#000', fontSize: 12, fontWeight: '700' },
  linkSection: {
    margin: 16, padding: 20,
    backgroundColor: 'rgba(255,255,255,0.04)', borderRadius: 20,
    alignItems: 'center', borderWidth: 1, borderColor: 'rgba(255,255,255,0.06)',
  },
  linkText: { color: '#888', fontSize: 13, textAlign: 'center', marginVertical: 12, lineHeight: 20 },
  facebookBtn: { borderRadius: 14, overflow: 'hidden' },
  facebookGradient: {
    flexDirection: 'row', alignItems: 'center',
    paddingVertical: 12, paddingHorizontal: 24, gap: 8,
  },
  facebookBtnText: { color: '#FFF', fontSize: 14, fontWeight: '600' },
  statsGrid: {
    flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 12, gap: 8, marginBottom: 16,
  },
  statCard: {
    width: (width - 40) / 2,
    backgroundColor: 'rgba(255,255,255,0.04)', borderRadius: 18, padding: 20, alignItems: 'center',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.06)',
  },
  statIconWrap: {
    width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', marginBottom: 8,
  },
  statValue: { color: '#FFF', fontSize: 26, fontWeight: '700' },
  statLabel: { color: '#888', fontSize: 12, marginTop: 4 },
  healthSection: { marginHorizontal: 16, marginBottom: 16 },
  healthItem: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.04)', borderRadius: 14, padding: 16, marginBottom: 8, gap: 12,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.06)',
  },
  healthIcon: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  healthContent: { flex: 1 },
  healthTitle: { color: '#FFF', fontSize: 15, fontWeight: '600' },
  healthSubtitle: { color: '#888', fontSize: 12, marginTop: 2 },
  menuContainer: { marginHorizontal: 16 },
  menuItem: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.04)', borderRadius: 14, padding: 16, marginBottom: 8, gap: 12,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.06)',
  },
  menuIcon: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  menuItemText: { flex: 1, color: '#FFF', fontSize: 15 },
  logoutItem: {
    borderColor: 'rgba(239,68,68,0.2)',
  },
  logoutText: { flex: 1, color: '#EF4444', fontSize: 15, fontWeight: '600' },
});
