// Home Screen - Landing page with 3 buttons

import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Dimensions,
} from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

const { width } = Dimensions.get('window');

export default function HomeScreen() {
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        {/* Logo */}
        <View style={styles.logoContainer}>
          <Image
            source={require('../assets/logo.png')}
            style={styles.logo}
            resizeMode="contain"
          />
          <Text style={styles.appName}>بلاگرها</Text>
          <Text style={styles.tagline}>اتصال بلاگرها به کسب‌وکارها</Text>
        </View>

        {/* Buttons */}
        <View style={styles.buttonsContainer}>
          {/* Register Blogger */}
          <TouchableOpacity
            style={styles.button}
            onPress={() => router.push('/blogger-register')}
          >
            <View style={styles.buttonIcon}>
              <Ionicons name="person" size={28} color="#D4AF37" />
            </View>
            <View style={styles.buttonContent}>
              <Text style={styles.buttonTitle}>ثبت‌نام بلاگر</Text>
              <Text style={styles.buttonSubtitle}>برای اینفلوئنسرها و تولیدکنندگان محتوا</Text>
            </View>
            <Ionicons name="chevron-back" size={24} color="#666" />
          </TouchableOpacity>

          {/* Register Business */}
          <TouchableOpacity
            style={styles.button}
            onPress={() => router.push('/business-register')}
          >
            <View style={styles.buttonIcon}>
              <Ionicons name="business" size={28} color="#D4AF37" />
            </View>
            <View style={styles.buttonContent}>
              <Text style={styles.buttonTitle}>ثبت‌نام بیزینس</Text>
              <Text style={styles.buttonSubtitle}>برای کسب‌وکارها و برندها</Text>
            </View>
            <Ionicons name="chevron-back" size={24} color="#666" />
          </TouchableOpacity>

          {/* Login Users */}
          <TouchableOpacity
            style={[styles.button, styles.loginButton]}
            onPress={() => router.push('/login')}
          >
            <View style={[styles.buttonIcon, styles.loginIcon]}>
              <Ionicons name="log-in" size={28} color="#000" />
            </View>
            <View style={styles.buttonContent}>
              <Text style={[styles.buttonTitle, styles.loginTitle]}>ورود کاربران</Text>
              <Text style={[styles.buttonSubtitle, styles.loginSubtitle]}>کاربران ثبت‌نام شده</Text>
            </View>
            <Ionicons name="chevron-back" size={24} color="#000" />
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
    justifyContent: 'center',
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: 48,
  },
  logo: {
    width: 120,
    height: 120,
    marginBottom: 16,
  },
  appName: {
    fontSize: 32,
    fontWeight: '700',
    color: '#D4AF37',
    marginBottom: 8,
  },
  tagline: {
    fontSize: 14,
    color: '#888',
    textAlign: 'center',
  },
  buttonsContainer: {
    gap: 16,
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1A1A1A',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#333',
  },
  buttonIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: 'rgba(212, 175, 55, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 12,
  },
  buttonContent: {
    flex: 1,
    alignItems: 'flex-end',
  },
  buttonTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 4,
    textAlign: 'right',
  },
  buttonSubtitle: {
    fontSize: 12,
    color: '#888',
    textAlign: 'right',
  },
  loginButton: {
    backgroundColor: '#D4AF37',
    borderColor: '#D4AF37',
  },
  loginIcon: {
    backgroundColor: 'rgba(0, 0, 0, 0.2)',
  },
  loginTitle: {
    color: '#000000',
  },
  loginSubtitle: {
    color: 'rgba(0, 0, 0, 0.6)',
  },
});
