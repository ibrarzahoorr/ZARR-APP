import {useEffect} from 'react';
import {useNavigation} from '@react-navigation/native';
import messaging from '@react-native-firebase/messaging';
import notifee, {EventType} from '@notifee/react-native';
import {
  requestNotificationPermission,
  createNotificationChannels,
  getFCMToken,
  displayNotification,
} from '../services/notifications';
import {getNavigationFromNotification} from '../services/deepLinking';

export function useNotifications() {
  const navigation = useNavigation<any>();

  useEffect(() => {
    async function init() {
      const enabled = await requestNotificationPermission();
      if (enabled) {
        await createNotificationChannels();
        const token = await getFCMToken();
        console.log('FCM Token:', token);
        // TODO: Send token to backend for push targeting
      }
    }
    init();

    // Foreground message handler
    const unsubscribeMessage = messaging().onMessage(async remoteMessage => {
      const {title, body} = remoteMessage.notification || {};
      if (title && body) {
        await displayNotification(
          title,
          body,
          remoteMessage.data as Record<string, string>,
          'general',
        );
      }
    });

    // Notification tap handler (when app is in background)
    messaging().onNotificationOpenedApp(remoteMessage => {
      if (remoteMessage.data) {
        const route = getNavigationFromNotification(
          remoteMessage.data as Record<string, string>,
        );
        if (route) {
          navigation.navigate(route.screen, route.params);
        }
      }
    });

    // Notification tap handler (when app was closed)
    messaging().getInitialNotification().then(remoteMessage => {
      if (remoteMessage?.data) {
        const route = getNavigationFromNotification(
          remoteMessage.data as Record<string, string>,
        );
        if (route) {
          navigation.navigate(route.screen, route.params);
        }
      }
    });

    // Notifee foreground event handler
    const unsubscribeNotifee = notifee.onForegroundEvent(({type, detail}) => {
      if (type === EventType.PRESS && detail.notification?.data) {
        const route = getNavigationFromNotification(
          detail.notification.data as Record<string, string>,
        );
        if (route) {
          navigation.navigate(route.screen, route.params);
        }
      }
    });

    return () => {
      unsubscribeMessage();
      unsubscribeNotifee();
    };
  }, [navigation]);
}
