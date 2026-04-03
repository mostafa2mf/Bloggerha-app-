// Auth layout

import { Stack } from 'expo-router';
import { COLORS } from '@/constants';
import { useTranslation } from '@/store';

export default function AuthLayout() {
  const { isRTL } = useTranslation();

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        animation: isRTL ? 'slide_from_left' : 'slide_from_right',
        contentStyle: { backgroundColor: COLORS.background },
      }}
    >
      <Stack.Screen name="login" />
      <Stack.Screen name="register" />
      <Stack.Screen name="blogger" />
      <Stack.Screen name="business" />
      <Stack.Screen name="forgot-password" />
    </Stack>
  );
}
