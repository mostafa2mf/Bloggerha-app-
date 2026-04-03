// Blogger Registration Form

import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Image,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { saveBloggerRegistration } from './supabase';

export default function BloggerRegisterScreen() {
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    username: '',
    nationalId: '',
    phone: '',
    instagramLink: '',
    followersRange: '',
    password: '',
    confirmPassword: '',
  });

  const handleSubmit = async () => {
    // Validation
    if (!form.firstName || !form.lastName || !form.username || !form.nationalId || !form.phone || !form.password) {
      Alert.alert('خطا', 'لطفاً همه فیلدهای ضروری را پر کنید');
      return;
    }
    if (form.password !== form.confirmPassword) {
      Alert.alert('خطا', 'رمز عبور و تکرار آن مطابقت ندارند');
      return;
    }

    setLoading(true);
    const { error } = await saveBloggerRegistration(form);
    setLoading(false);

    if (error) {
      Alert.alert('خطا', 'مشکلی در ثبت‌نام پیش آمد. لطفاً دوباره تلاش کنید.');
      console.error(error);
    } else {
      Alert.alert('موفق', 'ثبت‌نام شما با موفقیت انجام شد. منتظر تایید ادمین باشید.', [
        { text: 'باشه', onPress: () => router.replace('/blogger-dashboard') }
      ]);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={styles.keyboardView}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity
              style={styles.backButton}
              onPress={() => router.back()}
            >
              <Ionicons name="arrow-forward" size={24} color="#FFF" />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>ثبت‌نام بلاگر</Text>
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

          {/* Form */}
          <View style={styles.form}>
            <View style={styles.row}>
              <View style={styles.halfInput}>
                <Text style={styles.label}>نام *</Text>
                <TextInput
                  style={styles.input}
                  placeholder="نام"
                  placeholderTextColor="#666"
                  value={form.firstName}
                  onChangeText={(text) => setForm({ ...form, firstName: text })}
                />
              </View>
              <View style={styles.halfInput}>
                <Text style={styles.label}>نام خانوادگی *</Text>
                <TextInput
                  style={styles.input}
                  placeholder="نام خانوادگی"
                  placeholderTextColor="#666"
                  value={form.lastName}
                  onChangeText={(text) => setForm({ ...form, lastName: text })}
                />
              </View>
            </View>

            <Text style={styles.label}>نام کاربری *</Text>
            <TextInput
              style={styles.input}
              placeholder="نام کاربری"
              placeholderTextColor="#666"
              value={form.username}
              onChangeText={(text) => setForm({ ...form, username: text })}
              autoCapitalize="none"
            />

            <Text style={styles.label}>کد ملی *</Text>
            <TextInput
              style={styles.input}
              placeholder="۱۲۳۴۵۶۷۸۹۰"
              placeholderTextColor="#666"
              value={form.nationalId}
              onChangeText={(text) => setForm({ ...form, nationalId: text })}
              keyboardType="numeric"
              maxLength={10}
            />

            <Text style={styles.label}>شماره تلفن *</Text>
            <TextInput
              style={styles.input}
              placeholder="۰۹۱۲۳۴۵۶۷۸۹"
              placeholderTextColor="#666"
              value={form.phone}
              onChangeText={(text) => setForm({ ...form, phone: text })}
              keyboardType="phone-pad"
            />

            <Text style={styles.label}>لینک اینستاگرام</Text>
            <TextInput
              style={styles.input}
              placeholder="instagram.com/username"
              placeholderTextColor="#666"
              value={form.instagramLink}
              onChangeText={(text) => setForm({ ...form, instagramLink: text })}
              autoCapitalize="none"
            />

            <Text style={styles.label}>تعداد فالوور</Text>
            <View style={styles.selectContainer}>
              {['1K-10K', '10K-50K', '50K-100K', '100K-500K', '500K+'].map((range) => (
                <TouchableOpacity
                  key={range}
                  style={[
                    styles.selectOption,
                    form.followersRange === range && styles.selectOptionActive,
                  ]}
                  onPress={() => setForm({ ...form, followersRange: range })}
                >
                  <Text
                    style={[
                      styles.selectOptionText,
                      form.followersRange === range && styles.selectOptionTextActive,
                    ]}
                  >
                    {range}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.label}>رمز عبور *</Text>
            <TextInput
              style={styles.input}
              placeholder="رمز عبور"
              placeholderTextColor="#666"
              value={form.password}
              onChangeText={(text) => setForm({ ...form, password: text })}
              secureTextEntry
            />

            <Text style={styles.label}>تکرار رمز عبور *</Text>
            <TextInput
              style={styles.input}
              placeholder="تکرار رمز عبور"
              placeholderTextColor="#666"
              value={form.confirmPassword}
              onChangeText={(text) => setForm({ ...form, confirmPassword: text })}
              secureTextEntry
            />

            <TouchableOpacity 
              style={[styles.submitButton, loading && styles.submitButtonDisabled]} 
              onPress={handleSubmit}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#000" />
              ) : (
                <Text style={styles.submitButtonText}>ثبت‌نام</Text>
              )}
            </TouchableOpacity>
          </View>
        </ScrollView>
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
  scrollContent: {
    padding: 24,
    paddingBottom: 48,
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
    marginBottom: 24,
  },
  logo: {
    width: 80,
    height: 80,
  },
  form: {
    gap: 8,
  },
  row: {
    flexDirection: 'row',
    gap: 12,
  },
  halfInput: {
    flex: 1,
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
  selectContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  selectOption: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    backgroundColor: '#1A1A1A',
    borderWidth: 1,
    borderColor: '#333',
  },
  selectOptionActive: {
    backgroundColor: '#D4AF37',
    borderColor: '#D4AF37',
  },
  selectOptionText: {
    fontSize: 14,
    color: '#888',
  },
  selectOptionTextActive: {
    color: '#000',
    fontWeight: '600',
  },
  submitButton: {
    backgroundColor: '#D4AF37',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginTop: 24,
  },
  submitButtonDisabled: {
    opacity: 0.7,
  },
  submitButtonText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#000000',
  },
});
