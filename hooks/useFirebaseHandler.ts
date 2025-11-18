import { useEffect, useRef } from 'react';
import messaging from '@react-native-firebase/messaging';
import notificationRouting from 'utils/notification.routing.utils';

const useFirebaseHandler = () => {
  const onNotificationOpenedAppRef = useRef<null | (() => void)>(null);

  useEffect(() => {
    if (onNotificationOpenedAppRef.current === null) {
      onNotificationOpenedAppRef.current = messaging().onNotificationOpenedApp(
        remoteMessage => {
          console.log(
            'Notification caused app to open from background state:',
            remoteMessage
          );
          if (remoteMessage?.data?.notificationType) {
            const {
              notificationType,
              notificationTypeParam1,
              notificationTypeParam2,
            } = remoteMessage.data as {
              notificationType: string;
              notificationTypeParam1: string;
              notificationTypeParam2: string;
            };
            notificationRouting(
              notificationType,
              notificationTypeParam1,
              notificationTypeParam2
            );
            console.log('Notification data:', remoteMessage.data);
          }
        }
      );
    }

    // Check whether an initial notification is available
    return () => {
      onNotificationOpenedAppRef.current?.();
      onNotificationOpenedAppRef.current = null;
    };
  }, []);
};

export default useFirebaseHandler;
