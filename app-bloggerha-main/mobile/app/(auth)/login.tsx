// Login screen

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
import { Link, router } from 'expo-router';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button, Input, Card } from '@/components/ui';
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS } from '@/constants';
import { useAuthStore, useUIStore, useTranslation } from '@/store';
import { isSupabaseConfigured } from '@/services/supabase';
import { Ionicons } from '@expo/vector-icons';

const loginSchema = z.object({
  username: z.string().min(3, 'Username must be at least 3 characters'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
});

type LoginForm = z.infer<typeof loginSchema>;

export default function LoginScreen() {
  const { signIn, loading } = useAuthStore();
  const { showToast } = useUIStore();
  const { t, language, setLanguage, isRTL } = useTranslation();
  const [error, setError] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      username: '',
      password: '',
    },
  });

  const onSubmit = async (data: LoginForm) => {
    if (!isSupabaseConfigured()) {
      setError('Supabase not configured. Please add environment variables.');
      return;
    }

    setError(null);
    const result = await signIn(data.username, data.password);

    if (result.error) {
      setError(result.error.message);
      showToast('error', result.error.message);
    } else {
      showToast('success', t('success_login'));
      router.replace('/');
    }
  };

  const toggleLanguage = () => {
    setLanguage(language === 'fa' ? 'en' : 'fa');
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
        {/* Language Toggle */}
        <TouchableOpacity style={styles.langToggle} onPress={toggleLanguage}>
          <Ionicons name="language" size={20} color={COLORS.primary.DEFAULT} />
          <Text style={styles.langText}>
            {language === 'fa' ? 'EN' : 'فا'}
          </Text>
        </TouchableOpacity>

        {/* Logo */}
        <View style={styles.logoSection}>
          <View style={styles.logoBorder}>
            <Text style={styles.logoText}>B</Text>
          </View>
          <Text style={styles.appName}>Bloggerha</Text>
          <Text style={styles.tagline}>
            {language === 'fa'
              ? 'پلتفرم اینفلوئنسر مارکتینگ'
              : 'Influencer Marketing Platform'}
          </Text>
        </View>

        {/* Login Form */}
        <Card variant="bordered" style={styles.formCard}>
          <Text style={[styles.title, isRTL && styles.textRTL]}>{t('login')}</Text>

          {error && (
            <View style={styles.errorContainer}>
              <Ionicons name="alert-circle" size={20} color={COLORS.destructive.DEFAULT} />
              <Text style={styles.errorText}>{error}</Text>
            </View>
          )}

          <Controller
            control={control}
            name="username"
            render={({ field: { onChange, onBlur, value } }) => (
              <Input
                label={t('username')}
                placeholder={language === 'fa' ? 'نام کاربری خود را وارد کنید' : 'Enter your username'}
                leftIcon="person-outline"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                error={errors.username?.message}
                autoCapitalize="none"
                autoCorrect={false}
              />
            )}
          />

          <Controller
            control={control}
            name="password"
            render={({ field: { onChange, onBlur, value } }) => (
              <Input
                label={t('password')}
                placeholder={language === 'fa' ? 'رمز عبور خود را وارد کنید' : 'Enter your password'}
                leftIcon="lock-closed-outline"
                isPassword
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                error={errors.password?.message}
              />
            )}
          />

          <Link href="/(auth)/forgot-password" asChild>
            <TouchableOpacity style={styles.forgotLink}>
              <Text style={[styles.forgotText, isRTL && styles.textRTL]}>
                {t('forgot_password')}
              </Text>
            </TouchableOpacity>
          </Link>

          <Button
            title={t('login')}
            onPress={handleSubmit(onSubmit)}
            loading={loading}
            style={styles.submitButton}
          />
        </Card>

        {/* Register Link */}
        <View style={styles.registerSection}>
          <Text style={styles.registerText}>{t('dont_have_account')}</Text>
          <Link href="/(auth)/register" asChild>
            <TouchableOpacity>
              <Text style={styles.registerLink}>{t('register')}</Text>
            </TouchableOpacity>
          </Link>
        </View>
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
    paddingTop: SPACING['3xl'],
  },
  langToggle: {
    position: 'absolute',
    top: SPACING.xl,
    right: SPACING.lg,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
    padding: SPACING.sm,
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.primary.DEFAULT,
  },
  langText: {
    color: COLORS.primary.DEFAULT,
    fontSize: FONT_SIZES.sm,
    fontWeight: '600',
  },
  logoSection: {
    alignItems: 'center',
    marginBottom: SPACING['2xl'],
    marginTop: SPACING.xl,
  },
  logoBorder: {
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 3,
    borderColor: COLORS.primary.DEFAULT,
    backgroundColor: COLORS.background,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.md,
    shadowColor: COLORS.primary.DEFAULT,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.4,
    shadowRadius: 20,
    elevation: 10,
  },
  logoText: {
    fontSize: FONT_SIZES['4xl'],
    fontWeight: '700',
    color: COLORS.primary.DEFAULT,
  },
  appName: {
    fontSize: FONT_SIZES['2xl'],
    fontWeight: '300',
    color: COLORS.primary.DEFAULT,
    letterSpacing: 3,
    textTransform: 'uppercase',
  },
  tagline: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.foregroundMuted,
    marginTop: SPACING.xs,
  },
  formCard: {
    padding: SPACING.lg,
  },
  title: {
    fontSize: FONT_SIZES.xl,
    fontWeight: '700',
    color: COLORS.foreground,
    marginBottom: SPACING.lg,
  },
  textRTL: {
    textAlign: 'right',
  },
  errorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.destructive.DEFAULT + '20',
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
    marginBottom: SPACING.md,
    gap: SPACING.sm,
  },
  errorText: {
    flex: 1,
    color: COLORS.destructive.DEFAULT,
    fontSize: FONT_SIZES.sm,
  },
  forgotLink: {
    alignSelf: 'flex-end',
    marginBottom: SPACING.lg,
  },
  forgotText: {
    color: COLORS.primary.DEFAULT,
    fontSize: FONT_SIZES.sm,
  },
  submitButton: {
    marginTop: SPACING.sm,
  },
  registerSection: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: SPACING.xl,
    gap: SPACING.xs,
  },
  registerText: {
    color: COLORS.foregroundMuted,
    fontSize: FONT_SIZES.base,
  },
  registerLink: {
    color: COLORS.primary.DEFAULT,
    fontSize: FONT_SIZES.base,
    fontWeight: '600',
  },
});
