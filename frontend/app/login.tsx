// Login Screen with Switcher

import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  Image,
} from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

export default function LoginScreen() {
  const [userType, setUserType] = useState<'blogger' | 'business'>('blogger');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  const handleLogin = () => {
    if (userType === 'blogger') {
      router.replace('/blogger-dashboard');
    } else {
      router.replace('/business-dashboard');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={styles.keyboardView}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <View style={styles.content}>
          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity
              style={styles.backButton}
              onPress={() => router.back()}
            >
              <Ionicons name="arrow-forward" size={24} color="#FFF" />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>ورود کاربران</Text>
            <View style={{ width: 44 }} />
          </View>

          {/* Logo */}
          <View style={styles.logoContainer}>
            <Image
              source={require('../assets/logo.png')}
              style={styles.logo}
              resizeMode="contain"
            />
          </View>

          {/* User Type Switcher */}
          <View style={styles.switcherContainer}>
            <TouchableOpacity
              style={[
                styles.switcherTab,
                userType === 'blogger' && styles.switcherTabActive,
              ]}
              onPress={() => setUserType('blogger')}
            >
              <Ionicons
                name="person"
                size={20}
                color={userType === 'blogger' ? '#000' : '#888'}
              />
              <Text
                style={[
                  styles.switcherText,
                  userType === 'blogger' && styles.switcherTextActive,
                ]}
              >
                بلاگر
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.switcherTab,
                userType === 'business' && styles.switcherTabActive,
              ]}
              onPress={() => setUserType('business')}
            >
              <Ionicons
                name="business"
                size={20}
                color={userType === 'business' ? '#000' : '#888'}
              />
              <Text
                style={[
                  styles.switcherText,
                  userType === 'business' && styles.switcherTextActive,
                ]}
              >
                بیزینس
              </Text>
            </TouchableOpacity>
          </View>

          {/* Login Form */}
          <View style={styles.form}>
            <Text style={styles.label}>نام کاربری</Text>
            <TextInput
              style={styles.input}
              placeholder="نام کاربری"
              placeholderTextColor="#666"
              value={username}
              onChangeText={setUsername}
              autoCapitalize="none"
            />

            <Text style={styles.label}>رمز عبور</Text>
            <TextInput
              style={styles.input}
              placeholder="رمز عبور"
              placeholderTextColor="#666"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
            />

            <TouchableOpacity style={styles.submitButton} onPress={handleLogin}>
              <Text style={styles.submitButtonText}>ورود</Text>
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  keyboardView: {
    flex: 1,
  },
  content: {
    flex: 1,
    padding: 24,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#1A1A1A',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: 32,
  },
  logo: {
    width: 100,
    height: 100,
  },
  switcherContainer: {
    flexDirection: 'row',
    backgroundColor: '#1A1A1A',
    borderRadius: 12,
    padding: 4,
    marginBottom: 32,
  },
  switcherTab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 10,
    gap: 8,
  },
  switcherTabActive: {
    backgroundColor: '#D4AF37',
  },
  switcherText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#888',
  },
  switcherTextActive: {
    color: '#000',
  },
  form: {
    gap: 8,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 8,
    marginTop: 8,
    textAlign: 'right',
  },
  input: {
    backgroundColor: '#1A1A1A',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#333',
    textAlign: 'right',
  },
  submitButton: {
    backgroundColor: '#D4AF37',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginTop: 24,
  },
  submitButtonText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#000000',
  },
});
