import {useEffect} from 'react';
import {useNavigation} from '@react-navigation/native';
import {NativeModules} from 'react-native';
import messaging from '@react-native-firebase/messaging';
import notifee, {EventType} from '@notifee/react-native';
import {
  requestNotificationPermission,
  createNotificationChannels,
  getFCMToken,
  displayNotification,
} from '../services/notifications';
import {getNavigationFromNotification} from '../services/deepLinking';

const isFirebaseMessagingAvailable = () => {
  return !!NativeModules.RNFBMessagingModule;
};

const isNotifeeAvailable = () => {
  return !!NativeModules.RNNotifeeModule || !!NativeModules.NotifeeApiModule || !!NativeModules.NotifeeCoreModule;
};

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

    const hasFirebase = isFirebaseMessagingAvailable();
    const hasNotifee = isNotifeeAvailable();

    // Foreground message handler
    let unsubscribeMessage = () => {};
    if (hasFirebase) {
      try {
        unsubscribeMessage = messaging().onMessage(async remoteMessage => {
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
      } catch (e) {
        console.warn('Failed to subscribe to foreground messages:', e);
      }
    }

    // Notification tap handler (when app is in background)
    if (hasFirebase) {
      try {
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
      } catch (e) {
        console.warn('Failed to register onNotificationOpenedApp handler:', e);
      }
    }

    // Notification tap handler (when app was closed)
    if (hasFirebase) {
      try {
        messaging().getInitialNotification().then(remoteMessage => {
          if (remoteMessage?.data) {
            const route = getNavigationFromNotification(
              remoteMessage.data as Record<string, string>,
            );
            if (route) {
              navigation.navigate(route.screen, route.params);
            }
          }
        }).catch(e => {
          console.warn('Failed to get initial notification:', e);
        });
      } catch (e) {
        console.warn('Failed to register initial notification handler:', e);
      }
    }

    // Notifee foreground event handler
    let unsubscribeNotifee = () => {};
    if (hasNotifee) {
      try {
        unsubscribeNotifee = notifee.onForegroundEvent(({type, detail}) => {
          if (type === EventType.PRESS && detail.notification?.data) {
            const route = getNavigationFromNotification(
              detail.notification.data as Record<string, string>,
            );
            if (route) {
              navigation.navigate(route.screen, route.params);
            }
          }
        });
      } catch (e) {
        console.warn('Failed to register Notifee foreground listener:', e);
      }
    }

    return () => {
      unsubscribeMessage();
      unsubscribeNotifee();
    };
  }, [navigation]);
}
