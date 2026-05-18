import messaging from '@react-native-firebase/messaging';
import notifee, {AndroidImportance} from '@notifee/react-native';

// Notification categories
export enum NotificationCategory {
  ORDER_UPDATE = 'order_update',
  PROMOTION = 'promotion',
  BACK_IN_STOCK = 'back_in_stock',
  ABANDONED_CART = 'abandoned_cart',
}

// Request permission
export async function requestNotificationPermission(): Promise<boolean> {
  const authStatus = await messaging().requestPermission();
  const enabled =
    authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
    authStatus === messaging.AuthorizationStatus.PROVISIONAL;
  return enabled;
}

// Get FCM token
export async function getFCMToken(): Promise<string | null> {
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
}

// Display local notification
export async function displayNotification(
  title: string,
  body: string,
  data?: Record<string, string>,
  channelId = 'general',
): Promise<void> {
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
}

// Handle background messages
export function setupBackgroundHandler(): void {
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
}

// Token refresh listener
export function onTokenRefresh(
  callback: (token: string) => void,
): () => void {
  return messaging().onTokenRefresh(callback);
}
