// Premium Business Registration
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
import { LinearGradient } from 'expo-linear-gradient';
import { saveBusinessRegistration } from '../lib/supabase';

const GOLD = '#D4AF37';
const DARK_BG = '#0B0B0B';

export default function BusinessRegisterScreen() {
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    username: '',
    nationalId: '',
    phone: '',
    businessName: '',
    businessAddress: '',
    instagramLink: '',
    password: '',
    confirmPassword: '',
  });

  const handleSubmit = async () => {
    if (!form.firstName || !form.lastName || !form.username || !form.nationalId || !form.phone || !form.businessName || !form.password) {
      Alert.alert('خطا', 'لطفاً همه فیلدهای ضروری را پر کنید');
      return;
    }
    if (form.password !== form.confirmPassword) {
      Alert.alert('خطا', 'رمز عبور و تکرار آن مطابقت ندارند');
      return;
    }
    setLoading(true);
    const { error } = await saveBusinessRegistration(form);
    setLoading(false);
    if (error) {
      Alert.alert('خطا', 'مشکلی در ثبت‌نام پیش آمد. لطفاً دوباره تلاش کنید.');
    } else {
      Alert.alert('موفق', 'ثبت‌نام شما با موفقیت انجام شد.', [
        { text: 'باشه', onPress: () => router.replace('/(dashboard)') }
      ]);
    }
  };

  const renderInput = (
    label: string,
    value: string,
    key: string,
    placeholder: string,
    icon: string,
    options?: {
      isPassword?: boolean;
      showPass?: boolean;
      togglePass?: () => void;
      keyboardType?: any;
      maxLength?: number;
      multiline?: boolean;
      required?: boolean;
    }
  ) => (
    <View style={styles.fieldContainer}>
      <Text style={styles.label}>
        {label}{options?.required !== false ? ' *' : ''}
      </Text>
      <View style={styles.inputContainer}>
        <Ionicons name={icon as any} size={18} color="#555" style={styles.inputIcon} />
        <TextInput
          style={[styles.input, options?.multiline && { height: 80, textAlignVertical: 'top' }]}
          placeholder={placeholder}
          placeholderTextColor="#444"
          value={value}
          onChangeText={(text) => setForm({ ...form, [key]: text })}
          secureTextEntry={options?.isPassword && !options?.showPass}
          keyboardType={options?.keyboardType || 'default'}
          maxLength={options?.maxLength}
          multiline={options?.multiline}
          autoCapitalize="none"
        />
        {options?.isPassword && (
          <TouchableOpacity
            onPress={options.togglePass}
            style={styles.eyeButton}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Ionicons
              name={options.showPass ? 'eye' : 'eye-off'}
              size={22}
              color="#888"
            />
          </TouchableOpacity>
        )}
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Back Button */}
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.back()}
          >
            <Ionicons name="arrow-forward" size={22} color="#FFF" />
          </TouchableOpacity>

          {/* Logo */}
          <View style={styles.logoSection}>
            <View style={styles.logoPill}>
              <Image
                source={require('../assets/logo.png')}
                style={styles.logo}
                resizeMode="contain"
              />
            </View>
            <Text style={styles.pageTitle}>ثبت‌نام بیزینس</Text>
            <Text style={styles.pageSubtitle}>اطلاعات کسب‌وکار خود را وارد کنید</Text>
          </View>

          {/* Form Card */}
          <View style={styles.formCard}>
            <View style={styles.row}>
              <View style={{ flex: 1 }}>
                {renderInput('نام', form.firstName, 'firstName', 'نام', 'person-outline')}
              </View>
              <View style={{ flex: 1 }}>
                {renderInput('نام خانوادگی', form.lastName, 'lastName', 'نام خانوادگی', 'person-outline')}
              </View>
            </View>

            {renderInput('نام کاربری', form.username, 'username', 'نام کاربری', 'at-outline')}
            {renderInput('کد ملی', form.nationalId, 'nationalId', '۱۲۳۴۵۶۷۸۹۰', 'card-outline', { keyboardType: 'numeric', maxLength: 10 })}
            {renderInput('شماره تلفن', form.phone, 'phone', '۰۹۱۲۳۴۵۶۷۸۹', 'call-outline', { keyboardType: 'phone-pad' })}
            {renderInput('نام کسب‌وکار', form.businessName, 'businessName', 'نام کسب‌وکار', 'storefront-outline')}
            {renderInput('آدرس کسب‌وکار', form.businessAddress, 'businessAddress', 'آدرس', 'location-outline', { required: false, multiline: true })}
            {renderInput('لینک اینستاگرام', form.instagramLink, 'instagramLink', 'instagram.com/business', 'logo-instagram', { required: false })}
            {renderInput('رمز عبور', form.password, 'password', 'رمز عبور', 'lock-closed-outline', {
              isPassword: true,
              showPass: showPassword,
              togglePass: () => setShowPassword(!showPassword),
            })}
            {renderInput('تکرار رمز عبور', form.confirmPassword, 'confirmPassword', 'تکرار رمز عبور', 'lock-closed-outline', {
              isPassword: true,
              showPass: showConfirmPassword,
              togglePass: () => setShowConfirmPassword(!showConfirmPassword),
            })}

            {/* Submit */}
            <TouchableOpacity
              style={[styles.submitButton, loading && { opacity: 0.7 }]}
              onPress={handleSubmit}
              disabled={loading}
              activeOpacity={0.85}
            >
              <LinearGradient
                colors={[GOLD, '#C5A028']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.submitGradient}
              >
                {loading ? (
                  <ActivityIndicator color="#000" />
                ) : (
                  <Text style={styles.submitText}>ثبت‌نام</Text>
                )}
              </LinearGradient>
            </TouchableOpacity>
          </View>

          {/* Login Link */}
          <View style={styles.loginSection}>
            <Text style={styles.loginText}>حساب دارید؟</Text>
            <TouchableOpacity onPress={() => router.push('/login')}>
              <Text style={styles.loginLink}>وارد شوید</Text>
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
    backgroundColor: DARK_BG,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 40,
  },
  backButton: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'flex-start',
    marginBottom: 12,
  },
  logoSection: {
    alignItems: 'center',
    marginBottom: 24,
  },
  logoPill: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: 'rgba(212,175,55,0.1)',
    borderWidth: 2,
    borderColor: 'rgba(212,175,55,0.3)',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: GOLD,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.35,
    shadowRadius: 16,
    elevation: 10,
    marginBottom: 14,
  },
  logo: {
    width: 56,
    height: 56,
  },
  pageTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#FFF',
    marginBottom: 4,
  },
  pageSubtitle: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.4)',
  },
  formCard: {
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderRadius: 24,
    padding: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 8,
  },
  row: {
    flexDirection: 'row',
    gap: 12,
  },
  fieldContainer: {
    marginBottom: 6,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.6)',
    marginBottom: 8,
    textAlign: 'right',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    paddingHorizontal: 12,
  },
  inputIcon: {
    marginRight: 8,
  },
  input: {
    flex: 1,
    paddingVertical: 14,
    fontSize: 15,
    color: '#FFF',
    textAlign: 'right',
  },
  eyeButton: {
    padding: 4,
  },
  submitButton: {
    borderRadius: 16,
    overflow: 'hidden',
    marginTop: 16,
    shadowColor: GOLD,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 10,
    elevation: 6,
  },
  submitGradient: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
  },
  submitText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#000',
  },
  loginSection: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 24,
    gap: 6,
  },
  loginText: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.5)',
  },
  loginLink: {
    fontSize: 14,
    fontWeight: '700',
    color: GOLD,
  },
});
