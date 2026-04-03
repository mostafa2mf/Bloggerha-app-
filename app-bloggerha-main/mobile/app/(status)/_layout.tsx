// Status layout

import { Stack } from 'expo-router';
import { COLORS } from '@/constants';

export default function StatusLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: COLORS.background },
      }}
    >
      <Stack.Screen name="pending" />
      <Stack.Screen name="rejected" />
      <Stack.Screen name="blocked" />
    </Stack>
  );
}
