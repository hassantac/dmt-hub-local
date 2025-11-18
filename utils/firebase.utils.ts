import messaging from '@react-native-firebase/messaging';
import axios, { AxiosError } from 'axios';
import * as Device from 'expo-device';
import * as Network from 'expo-network';
import i18n from './i18n';
import useGlobalState from 'states/global.state';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

// Default timeout for Firebase operations (15 seconds)
const DEFAULT_FIREBASE_TIMEOUT = 15000;

/**
 * Wraps a promise with a timeout
 */
const withTimeout = <T>(
  promise: Promise<T>,
  timeoutMs: number,
  errorMessage = 'Operation timed out'
): Promise<T> => {
  return Promise.race([
    promise,
    new Promise<T>((_, reject) =>
      setTimeout(() => reject(new Error(errorMessage)), timeoutMs)
    ),
  ]);
};

/**
 * Retries a function with exponential backoff
 */
const retryWithBackoff = async <T>(
  fn: () => Promise<T>,
  maxRetries = 3,
  initialDelay = 1000,
  timeoutMs = DEFAULT_FIREBASE_TIMEOUT
): Promise<T | null> => {
  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      return await withTimeout(fn(), timeoutMs, `Firebase operation timed out after ${timeoutMs}ms`);
    } catch (error) {
      const isLastAttempt = attempt === maxRetries - 1;
      if (isLastAttempt) {
        console.error(`Firebase operation failed after ${maxRetries} attempts:`, error);
        return null;
      }
      const delay = initialDelay * Math.pow(2, attempt);
      console.log(`Firebase operation failed, retrying in ${delay}ms... (attempt ${attempt + 1}/${maxRetries})`);
      await new Promise(resolve => setTimeout(resolve, delay));
    }
  }
  return null;
};

const requestUserPermission = async (timeoutMs = DEFAULT_FIREBASE_TIMEOUT) => {
  const permissionPromise = (async () => {
    if (Platform.OS === 'ios') {
      const authStatus = await messaging().requestPermission();
      const enabled =
        authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
        authStatus === messaging.AuthorizationStatus.PROVISIONAL;

      if (!enabled) {
        throw new Error('User permission denied');
      }

      return enabled;
    } else {
      const { status: existingStatus } =
        await Notifications.getPermissionsAsync();

      let finalStatus = existingStatus;
      if (existingStatus !== 'granted') {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
      }

      const enabled = finalStatus === 'granted';
      if (!enabled) {
        throw new Error('User permission denied');
      }

      return enabled;
    }
  })();

  return withTimeout(
    permissionPromise,
    timeoutMs,
    'Permission request timed out'
  );
};

const getDeviceToken = async (timeoutMs = DEFAULT_FIREBASE_TIMEOUT) => {
  const tokenPromise = (async () => {
    if (!messaging().isDeviceRegisteredForRemoteMessages) {
      await messaging().registerDeviceForRemoteMessages();
    }

    const token = await messaging().getToken();
    return token;
  })();

  return withTimeout(
    tokenPromise,
    timeoutMs,
    'Device token generation timed out'
  );
};

export const generateFirebaseToken = async (
  timeoutMs = DEFAULT_FIREBASE_TIMEOUT,
  retry = false
): Promise<string | null> => {
  try {
    const token = retry
      ? await retryWithBackoff(
          async () => {
            await requestUserPermission(timeoutMs);
            return await getDeviceToken(timeoutMs);
          },
          3,
          1000,
          timeoutMs
        )
      : await withTimeout(
          (async () => {
            await requestUserPermission(timeoutMs);
            return await getDeviceToken(timeoutMs);
          })(),
          timeoutMs,
          'Firebase token generation timed out'
        );

    if (token) {
      console.log('device token => ', token);
      return token;
    }
    return null;
  } catch (error) {
    console.error('Error generating Firebase token:', error);
    return null;
  }
};

export const appUnsubscribeFromTopic = async () => {
  const topic =
    (useGlobalState.getState()?.user?.organization?.orgCode ?? '') +
    (i18n.language.includes('ar') ? '_Ar' : '_En');
  await messaging().unsubscribeFromTopic(topic);
};

/**
 * Binds login user with Firebase token (non-blocking)
 * This function runs in the background and doesn't block the app initialization
 */
export const bindLoginUserWithToken = async (
  topicName: string,
  timeoutMs = DEFAULT_FIREBASE_TIMEOUT
): Promise<void> => {
  // Run in background without blocking
  (async () => {
    try {
      const topic = topicName + (i18n.language.includes('ar') ? '_Ar' : '_En');

      // Use retry logic for token generation
      const deviceToken = await generateFirebaseToken(timeoutMs, true);

      if (deviceToken) {
        // Register device with backend
        await withTimeout(
          axios.post(
            '/v1/userProfile/registerDevice',
            {
              fireBaseToken: deviceToken,
              deviceLang: i18n.language.includes('ar') ? 'ar' : 'en',
            },
            {
              headers: {
                'device-name': Device.deviceName,
                'os-version': Device.osVersion,
                ip: (await Network.getIpAddressAsync()) ?? '',
              },
            }
          ),
          timeoutMs,
          'Device registration timed out'
        );

        console.log('topic token => ', topic);

        // Subscribe to topic with timeout
        await withTimeout(
          messaging().subscribeToTopic(topic),
          timeoutMs,
          'Topic subscription timed out'
        );

        console.log('Successfully bound Firebase token with user');
      } else {
        console.log('Error generating device token - will retry in background');
        // Retry in background after a delay
        setTimeout(() => {
          bindLoginUserWithToken(topicName, timeoutMs).catch(err =>
            console.log('Background retry failed:', err)
          );
        }, 5000);
      }
    } catch (error) {
      if (error instanceof AxiosError) {
        console.log(
          'Error binding firebase token with user =>',
          error.response?.data
        );
        return;
      }
      console.log('Error binding firebase token with user =>', error);

      // Retry in background after a delay if it's a timeout or network error
      if (
        error instanceof Error &&
        (error.message.includes('timed out') ||
          error.message.includes('Network Error'))
      ) {
        setTimeout(() => {
          bindLoginUserWithToken(topicName, timeoutMs).catch(err =>
            console.log('Background retry failed:', err)
          );
        }, 10000);
      }
    }
  })();
};
