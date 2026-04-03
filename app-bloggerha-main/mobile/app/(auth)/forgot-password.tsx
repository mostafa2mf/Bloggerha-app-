// Forgot password screen

import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { router } from 'expo-router';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Ionicons } from '@expo/vector-icons';
import { Button, Input, Card } from '@/components/ui';
import { COLORS, SPACING, FONT_SIZES } from '@/constants';
import { useUIStore, useTranslation } from '@/store';
import { requestPasswordReset } from '@/services/supabase';

const forgotSchema = z.object({
  username: z.string().min(3, 'Username is required'),
});

type ForgotForm = z.infer<typeof forgotSchema>;

export default function ForgotPasswordScreen() {
  const { showToast } = useUIStore();
  const { t, isRTL } = useTranslation();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotForm>({
    resolver: zodResolver(forgotSchema),
    defaultValues: {
      username: '',
    },
  });

  const onSubmit = async (data: ForgotForm) => {
    setError(null);
    setLoading(true);

    const result = await requestPasswordReset(data.username);
    setLoading(false);

    if (result.error) {
      setError(result.error.message);
      showToast('error', result.error.message);
    } else {
      setSuccess(true);
      showToast('success', t('success_password_reset'));
    }
  };

  if (success) {
    return (
      <View style={styles.container}>
        <View style={styles.successContainer}>
          <View style={styles.successIcon}>
            <Ionicons name="checkmark-circle" size={64} color={COLORS.success.DEFAULT} />
          </View>
          <Text style={[styles.successTitle, isRTL && styles.textRTL]}>
            {isRTL ? 'لینک بازیابی ارسال شد' : 'Reset Link Sent'}
          </Text>
          <Text style={[styles.successText, isRTL && styles.textRTL]}>
            {isRTL
              ? 'اگر حسابی با این نام کاربری وجود داشته باشد، لینک بازیابی به ایمیل مربوطه ارسال شده است.'
              : 'If an account with this username exists, a reset link has been sent to the associated email.'}
          </Text>
          <Button
            title={t('back')}
            onPress={() => router.replace('/(auth)/login')}
            variant="outline"
            style={styles.backButtonLarge}
          />
        </View>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <View style={styles.content}>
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
            <Ionicons name="key" size={32} color={COLORS.primary.DEFAULT} />
          </View>
          <Text style={[styles.title, isRTL && styles.textRTL]}>
            {t('forgot_password')}
          </Text>
          <Text style={[styles.subtitle, isRTL && styles.textRTL]}>
            {isRTL
              ? 'نام کاربری خود را وارد کنید تا لینک بازیابی را دریافت کنید'
              : 'Enter your username to receive a reset link'}
          </Text>
        </View>

        {/* Form */}
        <Card variant="bordered" style={styles.formCard}>
          {error && (
            <View style={styles.errorContainer}>
              <Ionicons name="alert-circle" size={20} color={COLORS.destructive.DEFAULT} />
              <Text style={styles.errorText}>{error}</Text>
            </View>
          )}

          <Controller
            control={control}
            name="username"
            render={({ field: { onChange, value } }) => (
              <Input
                label={t('username')}
                placeholder={isRTL ? 'نام کاربری' : 'Username'}
                leftIcon="person-outline"
                value={value}
                onChangeText={onChange}
                error={errors.username?.message}
                autoCapitalize="none"
              />
            )}
          />

          <Button
            title={t('send_reset_link')}
            onPress={handleSubmit(onSubmit)}
            loading={loading}
            style={styles.submitButton}
          />
        </Card>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    flex: 1,
    padding: SPACING.lg,
    paddingTop: SPACING['3xl'],
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.xl,
  },
  header: {
    alignItems: 'center',
    marginBottom: SPACING.xl,
  },
  iconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: COLORS.primary.DEFAULT + '20',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.md,
    borderWidth: 2,
    borderColor: COLORS.primary.DEFAULT,
  },
  title: {
    fontSize: FONT_SIZES['2xl'],
    fontWeight: '700',
    color: COLORS.foreground,
    marginBottom: SPACING.xs,
  },
  textRTL: {
    textAlign: 'right',
  },
  subtitle: {
    fontSize: FONT_SIZES.base,
    color: COLORS.foregroundMuted,
    textAlign: 'center',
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
  submitButton: {
    marginTop: SPACING.md,
  },
  successContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.xl,
  },
  successIcon: {
    marginBottom: SPACING.lg,
  },
  successTitle: {
    fontSize: FONT_SIZES['2xl'],
    fontWeight: '700',
    color: COLORS.foreground,
    marginBottom: SPACING.sm,
  },
  successText: {
    fontSize: FONT_SIZES.base,
    color: COLORS.foregroundMuted,
    textAlign: 'center',
    marginBottom: SPACING.xl,
  },
  backButtonLarge: {
    width: '100%',
    maxWidth: 300,
  },
});
