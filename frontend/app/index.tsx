// Premium Landing Page - Bloggerha
import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Dimensions,
  ScrollView,
} from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

const { width } = Dimensions.get('window');
const GOLD = '#D4AF37';
const DARK_BG = '#0B0B0B';

export default function LandingScreen() {
  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Logo Section */}
        <View style={styles.logoSection}>
          <View style={styles.logoGlowOuter}>
            <View style={styles.logoPill}>
              <Image
                source={require('../assets/logo.png')}
                style={styles.logo}
                resizeMode="contain"
              />
            </View>
          </View>
          <Text style={styles.appName}>بلاگرها</Text>
          <Text style={styles.tagline}>اتصال بلاگرها به کسب‌وکارها</Text>
        </View>

        {/* Entry Cards */}
        <View style={styles.cardsSection}>
          {/* Blogger Registration */}
          <TouchableOpacity
            style={styles.card}
            activeOpacity={0.8}
            onPress={() => router.push('/blogger-register')}
          >
            <LinearGradient
              colors={['rgba(212,175,55,0.12)', 'rgba(212,175,55,0.04)']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.cardGradient}
            >
              <View style={styles.cardIconContainer}>
                <LinearGradient
                  colors={[GOLD, '#C5A028']}
                  style={styles.cardIcon}
                >
                  <Ionicons name="person" size={24} color="#000" />
                </LinearGradient>
              </View>
              <View style={styles.cardContent}>
                <Text style={styles.cardTitle}>ثبت‌نام بلاگر</Text>
                <Text style={styles.cardSubtitle}>برای اینفلوئنسرها و تولیدکنندگان محتوا</Text>
              </View>
              <Ionicons name="chevron-back" size={22} color={GOLD} />
            </LinearGradient>
          </TouchableOpacity>

          {/* Business Registration */}
          <TouchableOpacity
            style={styles.card}
            activeOpacity={0.8}
            onPress={() => router.push('/business-register')}
          >
            <LinearGradient
              colors={['rgba(212,175,55,0.12)', 'rgba(212,175,55,0.04)']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.cardGradient}
            >
              <View style={styles.cardIconContainer}>
                <LinearGradient
                  colors={[GOLD, '#C5A028']}
                  style={styles.cardIcon}
                >
                  <Ionicons name="business" size={24} color="#000" />
                </LinearGradient>
              </View>
              <View style={styles.cardContent}>
                <Text style={styles.cardTitle}>ثبت‌نام بیزینس</Text>
                <Text style={styles.cardSubtitle}>برای کسب‌وکارها و برندها</Text>
              </View>
              <Ionicons name="chevron-back" size={22} color={GOLD} />
            </LinearGradient>
          </TouchableOpacity>

          {/* User Login */}
          <TouchableOpacity
            style={styles.card}
            activeOpacity={0.8}
            onPress={() => router.push('/login')}
          >
            <LinearGradient
              colors={['rgba(212,175,55,0.18)', 'rgba(212,175,55,0.06)']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.cardGradient}
            >
              <View style={styles.cardIconContainer}>
                <LinearGradient
                  colors={[GOLD, '#C5A028']}
                  style={styles.cardIcon}
                >
                  <Ionicons name="log-in" size={24} color="#000" />
                </LinearGradient>
              </View>
              <View style={styles.cardContent}>
                <Text style={styles.cardTitle}>ورود کاربران</Text>
                <Text style={styles.cardSubtitle}>کاربران ثبت‌نام شده</Text>
              </View>
              <Ionicons name="chevron-back" size={22} color={GOLD} />
            </LinearGradient>
          </TouchableOpacity>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <View style={styles.divider} />
          <Text style={styles.footerText}>نسخه ۱.۰.۰ | بلاگرها</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: DARK_BG,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingTop: 40,
    paddingBottom: 32,
  },
  logoSection: {
    alignItems: 'center',
    marginBottom: 48,
  },
  logoGlowOuter: {
    padding: 6,
    borderRadius: 50,
    backgroundColor: 'rgba(212,175,55,0.08)',
    marginBottom: 20,
  },
  logoPill: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: 'rgba(212,175,55,0.12)',
    borderWidth: 2,
    borderColor: 'rgba(212,175,55,0.35)',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: GOLD,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.4,
    shadowRadius: 20,
    elevation: 12,
  },
  logo: {
    width: 80,
    height: 80,
  },
  appName: {
    fontSize: 32,
    fontWeight: '800',
    color: GOLD,
    marginBottom: 8,
    letterSpacing: 1,
  },
  tagline: {
    fontSize: 15,
    color: 'rgba(255,255,255,0.5)',
    textAlign: 'center',
  },
  cardsSection: {
    gap: 14,
    flex: 1,
  },
  card: {
    borderRadius: 20,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(212,175,55,0.2)',
    shadowColor: GOLD,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 6,
  },
  cardGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
    gap: 16,
  },
  cardIconContainer: {
    shadowColor: GOLD,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 4,
  },
  cardIcon: {
    width: 52,
    height: 52,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardContent: {
    flex: 1,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFF',
    textAlign: 'right',
    marginBottom: 4,
  },
  cardSubtitle: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.5)',
    textAlign: 'right',
  },
  footer: {
    alignItems: 'center',
    marginTop: 32,
    paddingTop: 16,
  },
  divider: {
    width: 60,
    height: 3,
    backgroundColor: 'rgba(212,175,55,0.25)',
    borderRadius: 2,
    marginBottom: 12,
  },
  footerText: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.3)',
  },
});
