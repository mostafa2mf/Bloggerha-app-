// Business registration screen

import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { router } from 'expo-router';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Ionicons } from '@expo/vector-icons';
import { Button, Input, Card } from '@/components/ui';
import { COLORS, SPACING, FONT_SIZES } from '@/constants';
import { useAuthStore, useUIStore, useTranslation } from '@/store';
import type { BusinessSignupData } from '@/types';

const businessSchema = z.object({
  firstName: z.string().min(2, 'First name is required'),
  lastName: z.string().min(2, 'Last name is required'),
  username: z.string().min(3, 'Username must be at least 3 characters').max(30),
  nationalId: z.string().length(10, 'National ID must be 10 digits'),
  phone: z.string().min(10, 'Invalid phone number'),
  businessName: z.string().min(2, 'Business name is required'),
  businessAddress: z.string().optional(),
  instagramLink: z.string().optional(),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword'],
});

type BusinessForm = z.infer<typeof businessSchema>;

export default function BusinessRegisterScreen() {
  const { signUp, loading } = useAuthStore();
  const { showToast } = useUIStore();
  const { t, language, isRTL } = useTranslation();
  const [error, setError] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<BusinessForm>({
    resolver: zodResolver(businessSchema),
    defaultValues: {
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
    },
  });

  const onSubmit = async (data: BusinessForm) => {
    setError(null);

    const profileData: BusinessSignupData = {
      firstName: data.firstName,
      lastName: data.lastName,
      username: data.username,
      nationalId: data.nationalId,
      phone: data.phone,
      businessName: data.businessName,
      businessAddress: data.businessAddress,
      instagramLink: data.instagramLink,
    };

    const result = await signUp('business', data.password, profileData);

    if (result.error) {
      setError(result.error.message);
      showToast('error', result.error.message);
    } else {
      showToast('success', t('success_registration'));
      router.replace('/(status)/pending');
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Back Button */}
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Ionicons
            name={isRTL ? 'arrow-forward' : 'arrow-back'}
            size={24}
            color={COLORS.foreground}
          />
        </TouchableOpacity>

        {/* Header */}
        <View style={styles.header}>
          <View style={styles.iconContainer}>
            <Ionicons name="business" size={32} color={COLORS.primary.DEFAULT} />
          </View>
          <Text style={[styles.title, isRTL && styles.textRTL]}>
            {t('register_as_business')}
          </Text>
        </View>

        {/* Form Card */}
        <Card variant="bordered" style={styles.formCard}>
          {error && (
            <View style={styles.errorContainer}>
              <Ionicons name="alert-circle" size={20} color={COLORS.destructive.DEFAULT} />
              <Text style={styles.errorText}>{error}</Text>
            </View>
          )}

          <View style={styles.row}>
            <Controller
              control={control}
              name="firstName"
              render={({ field: { onChange, value } }) => (
                <Input
                  label={t('first_name')}
                  placeholder={isRTL ? 'نام' : 'First name'}
                  value={value}
                  onChangeText={onChange}
                  error={errors.firstName?.message}
                  style={styles.halfInput}
                />
              )}
            />
            <Controller
              control={control}
              name="lastName"
              render={({ field: { onChange, value } }) => (
                <Input
                  label={t('last_name')}
                  placeholder={isRTL ? 'نام خانوادگی' : 'Last name'}
                  value={value}
                  onChangeText={onChange}
                  error={errors.lastName?.message}
                  style={styles.halfInput}
                />
              )}
            />
          </View>

          <Controller
            control={control}
            name="username"
            render={({ field: { onChange, value } }) => (
              <Input
                label={t('username')}
                placeholder={isRTL ? 'نام کاربری' : 'Username'}
                leftIcon="at"
                value={value}
                onChangeText={onChange}
                error={errors.username?.message}
                autoCapitalize="none"
              />
            )}
          />

          <Controller
            control={control}
            name="nationalId"
            render={({ field: { onChange, value } }) => (
              <Input
                label={t('national_id')}
                placeholder={isRTL ? 'کد ملی ۱۰ رقمی' : '10-digit national ID'}
                leftIcon="card-outline"
                value={value}
                onChangeText={onChange}
                error={errors.nationalId?.message}
                keyboardType="numeric"
                maxLength={10}
              />
            )}
          />

          <Controller
            control={control}
            name="phone"
            render={({ field: { onChange, value } }) => (
              <Input
                label={t('phone')}
                placeholder={isRTL ? '۰۹۱۲۳۴۵۶۷۸۹' : '09123456789'}
                leftIcon="call-outline"
                value={value}
                onChangeText={onChange}
                error={errors.phone?.message}
                keyboardType="phone-pad"
              />
            )}
          />

          <Controller
            control={control}
            name="businessName"
            render={({ field: { onChange, value } }) => (
              <Input
                label={t('business_name')}
                placeholder={isRTL ? 'نام کسب و کار' : 'Business name'}
                leftIcon="storefront-outline"
                value={value}
                onChangeText={onChange}
                error={errors.businessName?.message}
              />
            )}
          />

          <Controller
            control={control}
            name="businessAddress"
            render={({ field: { onChange, value } }) => (
              <Input
                label={t('business_address')}
                placeholder={isRTL ? 'آدرس کسب و کار' : 'Business address'}
                leftIcon="location-outline"
                value={value}
                onChangeText={onChange}
                error={errors.businessAddress?.message}
                multiline
              />
            )}
          />

          <Controller
            control={control}
            name="instagramLink"
            render={({ field: { onChange, value } }) => (
              <Input
                label={t('instagram_link')}
                placeholder="instagram.com/business"
                leftIcon="logo-instagram"
                value={value}
                onChangeText={onChange}
                error={errors.instagramLink?.message}
                autoCapitalize="none"
              />
            )}
          />

          <Controller
            control={control}
            name="password"
            render={({ field: { onChange, value } }) => (
              <Input
                label={t('password')}
                placeholder={isRTL ? 'حداقل ۸ کاراکتر' : 'Min 8 characters'}
                leftIcon="lock-closed-outline"
                isPassword
                value={value}
                onChangeText={onChange}
                error={errors.password?.message}
              />
            )}
          />

          <Controller
            control={control}
            name="confirmPassword"
            render={({ field: { onChange, value } }) => (
              <Input
                label={t('confirm_password')}
                placeholder={isRTL ? 'تکرار رمز عبور' : 'Repeat password'}
                leftIcon="lock-closed-outline"
                isPassword
                value={value}
                onChangeText={onChange}
                error={errors.confirmPassword?.message}
              />
            )}
          />

          <Button
            title={t('create_account')}
            onPress={handleSubmit(onSubmit)}
            loading={loading}
            style={styles.submitButton}
          />
        </Card>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollContent: {
    flexGrow: 1,
    padding: SPACING.lg,
    paddingTop: SPACING['2xl'],
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.md,
  },
  header: {
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  iconContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: COLORS.primary.DEFAULT + '20',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.sm,
    borderWidth: 2,
    borderColor: COLORS.primary.DEFAULT,
  },
  title: {
    fontSize: FONT_SIZES.xl,
    fontWeight: '700',
    color: COLORS.foreground,
  },
  textRTL: {
    textAlign: 'right',
  },
  formCard: {
    padding: SPACING.lg,
  },
  errorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.destructive.DEFAULT + '20',
    padding: SPACING.md,
    borderRadius: 8,
    marginBottom: SPACING.md,
    gap: SPACING.sm,
  },
  errorText: {
    flex: 1,
    color: COLORS.destructive.DEFAULT,
    fontSize: FONT_SIZES.sm,
  },
  row: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  halfInput: {
    flex: 1,
  },
  submitButton: {
    marginTop: SPACING.md,
  },
});
