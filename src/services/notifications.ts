import { NativeModules } from 'react-native';
import messaging from '@react-native-firebase/messaging';
import notifee, {AndroidImportance} from '@notifee/react-native';

// Safe checking for native module availability (e.g. standard Expo Go has no native Firebase/Notifee modules)
const isFirebaseMessagingAvailable = () => {
  return !!NativeModules.RNFBMessagingModule;
};

const isNotifeeAvailable = () => {
  return !!NativeModules.RNNotifeeModule || !!NativeModules.NotifeeApiModule || !!NativeModules.NotifeeCoreModule;
};

// Notification categories
export enum NotificationCategory {
  ORDER_UPDATE = 'order_update',
  PROMOTION = 'promotion',
  BACK_IN_STOCK = 'back_in_stock',
  ABANDONED_CART = 'abandoned_cart',
}

// Request permission
export async function requestNotificationPermission(): Promise<boolean> {
  if (!isFirebaseMessagingAvailable()) {
    console.log('[NotificationService] Firebase Messaging is not available (running in Expo Go)');
    return false;
  }
  try {
    const authStatus = await messaging().requestPermission();
    const enabled =
      authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
      authStatus === messaging.AuthorizationStatus.PROVISIONAL;
    return enabled;
  } catch (error) {
    console.error('Failed to request notification permission:', error);
    return false;
  }
}

// Get FCM token
export async function getFCMToken(): Promise<string | null> {
  if (!isFirebaseMessagingAvailable()) {
    console.log('[NotificationService] Firebase Messaging is not available (running in Expo Go)');
    return 'mock-fcm-token-expo-go';
  }
  try {
    const token = await messaging().getToken();
    return token;
  } catch (error) {
    console.error('Failed to get FCM token:', error);
    return null;
  }
}

// Create notification channels (Android)
export async function createNotificationChannels(): Promise<void> {
  if (!isNotifeeAvailable()) {
    console.log('[NotificationService] Notifee is not available (running in Expo Go)');
    return;
  }
  try {
    await notifee.createChannel({
      id: 'order_updates',
      name: 'Order Updates',
      importance: AndroidImportance.HIGH,
      description: 'Notifications about your order status',
    });

    await notifee.createChannel({
      id: 'promotions',
      name: 'Promotions & Offers',
      importance: AndroidImportance.DEFAULT,
      description: 'Sales, discounts, and special offers',
    });

    await notifee.createChannel({
      id: 'general',
      name: 'General',
      importance: AndroidImportance.DEFAULT,
      description: 'General notifications',
    });
  } catch (error) {
    console.error('Failed to create notification channels:', error);
  }
}

// Display local notification
export async function displayNotification(
  title: string,
  body: string,
  data?: Record<string, string>,
  channelId = 'general',
): Promise<void> {
  if (!isNotifeeAvailable()) {
    console.log(`[NotificationService Mock] Display: ${title} - ${body}`);
    return;
  }
  try {
    await notifee.displayNotification({
      title,
      body,
      data,
      android: {
        channelId,
        pressAction: {id: 'default'},
        smallIcon: 'ic_notification',
      },
      ios: {
        sound: 'default',
      },
    });
  } catch (error) {
    console.error('Failed to display notification:', error);
  }
}

// Handle background messages
export function setupBackgroundHandler(): void {
  if (!isFirebaseMessagingAvailable()) {
    console.log('[NotificationService] Firebase Messaging is not available, background handler skipped');
    return;
  }
  try {
    messaging().setBackgroundMessageHandler(async remoteMessage => {
      const {title, body} = remoteMessage.notification || {};
      if (title && body) {
        await displayNotification(
          title,
          body,
          remoteMessage.data as Record<string, string>,
        );
      }
    });
  } catch (error) {
    console.error('Failed to setup background handler:', error);
  }
}

// Token refresh listener
export function onTokenRefresh(
  callback: (token: string) => void,
): () => void {
  if (!isFirebaseMessagingAvailable()) {
    return () => {};
  }
  try {
    return messaging().onTokenRefresh(callback);
  } catch (error) {
    console.error('Failed to listen to token refresh:', error);
    return () => {};
  }
}
