// Push notification service

import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import { Platform } from 'react-native';
import { supabase } from './supabase/client';

// Configure notification handler
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

/**
 * Register for push notifications
 */
export const registerForPushNotifications = async (profileId: string): Promise<string | null> => {
  if (!Device.isDevice) {
    console.log('Must use physical device for Push Notifications');
    return null;
  }

  try {
    // Check existing permissions
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;

    // Request permissions if not granted
    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }

    if (finalStatus !== 'granted') {
      console.log('Failed to get push token for push notification!');
      return null;
    }

    // Get Expo push token
    const tokenData = await Notifications.getExpoPushTokenAsync();
    const token = tokenData.data;

    // Store token in database
    try {
      await supabase.from('push_tokens').upsert({
        profile_id: profileId,
        token,
        device_type: Platform.OS as 'ios' | 'android',
        is_active: true,
      } as any, {
        onConflict: 'profile_id,token',
      });
    } catch (err) {
      console.log('Error storing push token:', err);
    }

    // Configure for Android
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('default', {
        name: 'default',
        importance: Notifications.AndroidImportance.MAX,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#D4AF37',
      });
    }

    return token;
  } catch (error) {
    console.error('Error registering for push notifications:', error);
    return null;
  }
};

/**
 * Unregister push token
 */
export const unregisterPushNotifications = async (profileId: string): Promise<void> => {
  try {
    await supabase
      .from('push_tokens')
      .update({ is_active: false } as Record<string, unknown>)
      .eq('profile_id', profileId);
  } catch (error) {
    console.error('Error unregistering push notifications:', error);
  }
};

/**
 * Add notification listener
 */
export const addNotificationListener = (
  onReceived: (notification: Notifications.Notification) => void
) => {
  return Notifications.addNotificationReceivedListener(onReceived);
};

/**
 * Add notification response listener
 */
export const addNotificationResponseListener = (
  onResponse: (response: Notifications.NotificationResponse) => void
) => {
  return Notifications.addNotificationResponseReceivedListener(onResponse);
};

/**
 * Schedule local notification
 */
export const scheduleLocalNotification = async (
  title: string,
  body: string,
  data?: Record<string, unknown>,
  seconds: number = 1
): Promise<string> => {
  return await Notifications.scheduleNotificationAsync({
    content: {
      title,
      body,
      data,
    },
    trigger: seconds > 0 ? { type: 'timeInterval' as any, seconds } : null,
  });
};

/**
 * Cancel all scheduled notifications
 */
export const cancelAllNotifications = async (): Promise<void> => {
  await Notifications.cancelAllScheduledNotificationsAsync();
};

/**
 * Get badge count
 */
export const getBadgeCount = async (): Promise<number> => {
  return await Notifications.getBadgeCountAsync();
};

/**
 * Set badge count
 */
export const setBadgeCount = async (count: number): Promise<void> => {
  await Notifications.setBadgeCountAsync(count);
};
