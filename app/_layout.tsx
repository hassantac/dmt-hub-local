import 'react-native-gesture-handler';
import { FC, ReactNode, useRef } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useFonts } from 'expo-font';
import { PortalProvider, TamaguiProvider } from 'tamagui';
import * as SplashScreen from 'expo-splash-screen';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { ToastProvider } from 'react-native-toast-notifications';
import { Stack, useRootNavigationState } from 'expo-router';
import config from '../tamagui.config';
import { useCallback, useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import useEffectOnce from 'hooks/useEffectOnce';
import AnimatedSplashScreen from 'ui/general/AnimatedSplashScreen';
import { PortalProvider as GorhomPortalProvider } from '@gorhom/portal';
import { AxiosApiResponse } from 'types & schemas/common.types';
import axios from 'axios';
import { API_BASE_URL, otaVersion, SAEED_AUTH_KEY } from 'config';
import ErrorModel from 'components/models/ErrorModel';
import { addSession, getSession, removeSession } from 'utils/session';
import { IUserType } from 'types & schemas/auth/auth.types';
import useGlobalState from 'states/global.state';
import ErrorToast from 'components/toast/ErrorToast';
import SuccessToast from 'components/toast/SuccessToast';
import * as Device from 'expo-device';
import * as Application from 'expo-application';
import useLatest from 'react-use/lib/useLatest';
import { EventProvider } from 'react-native-outside-press';
import {
  setQueryClientForAxios,
  setupAxiosInterceptors,
} from 'utils/axiosInterceptor.utils';
import RefreshToken from 'utils/refreshToken';
import {
  bindLoginUserWithToken,
  generateFirebaseToken,
} from 'utils/firebase.utils';
import NetInfo from '@react-native-community/netinfo';
import 'utils/i18n';
import NoInternet from 'ui/general/NoInternet';
import useFirebaseHandler from 'hooks/useFirebaseHandler';
import messaging from '@react-native-firebase/messaging';
import notificationRouting from 'utils/notification.routing.utils';
import { getUniqueId } from 'react-native-device-info';
import UpdateModel from 'components/models/UpdateModel';
import { useTranslation } from 'react-i18next';
import useDialogState from 'states/dialog.state';
import { InteractionManager } from 'react-native';
import i18n, { fakeWait } from 'utils/i18n';
import { onlineManager, focusManager } from '@tanstack/react-query';
import { AppState, Platform } from 'react-native';
import type { AppStateStatus } from 'react-native';
import EasBuildUpdate from 'ui/general/EasBuildUpdate';

const timeout = (milliseconds: number) =>
  new Promise(resolve => setTimeout(resolve, milliseconds));

const getInternetReachable = async (
  initInternetReachable: boolean | null
): Promise<boolean> => {
  if (initInternetReachable !== null) {
    return initInternetReachable;
  }
  await timeout(200);
  const isInternetReachable = (await NetInfo.fetch()).isInternetReachable;
  return getInternetReachable(isInternetReachable);
};

SplashScreen.preventAutoHideAsync();

axios.defaults.baseURL = API_BASE_URL;
axios.defaults.headers.common['SAEED-AUTH-KEY'] = SAEED_AUTH_KEY;
(async () => {
  try {
    axios.defaults.headers.common['device-id'] = await getUniqueId();
  } catch (error) {
    console.log('error getting device id =>', error);
  }
})();
axios.defaults.headers.common['os-type'] = Device.osName;
axios.defaults.headers.common['ui-version'] =
  `${Application.nativeApplicationVersion}.${otaVersion}`;

const queryClient = new QueryClient({});

setQueryClientForAxios(queryClient);

setupAxiosInterceptors(axios);

const MAX_RETRIES = 1;

function onAppStateChange(status: AppStateStatus) {
  if (Platform.OS !== 'web') {
    focusManager.setFocused(status === 'active');
  }
}

const AppLoadingHOC: FC<{ children: ReactNode }> = ({ children }) => {
  const { t } = useTranslation();
  const { setUserData } = useGlobalState();
  const navigation = useRootNavigationState();
  const { errorDialog, setErrorDialog } = useDialogState();
  const [appDataReady, setAppDataReady] = useState(false);
  const [videoFinished, setVideoFinished] = useState(false);
  const [showInternetError, setShowInternetError] = useState(false);
  const latestNavigationKey = useLatest(navigation);
  const appPreparationInProgress = useRef(false);
  const retryCountRef = useRef(0);

  const prepareApp = useCallback(async function () {
    if (appPreparationInProgress.current) return;
    try {
      appPreparationInProgress.current = true;
      const { jwt, refreshToken } = await getSession();
      if (jwt) {
        const currentData: AxiosApiResponse<IUserType> = await axios.post(
          `/v1/userProfile/getUserProfile?lang=${i18n.language ?? 'en'}`,
          null,
          {
            headers: {
              Authorization: `Bearer ${jwt}`,
              'SAEED-AUTH-KEY': SAEED_AUTH_KEY,
            },
          }
        );
        if (currentData?.data?.status) {
          await addSession(jwt, refreshToken);
          setUserData(currentData?.data?.result);

          // Initialize Firebase in background (non-blocking)
          // This allows the app to show even if Firebase connection is slow
          const orgCode = currentData.data?.result?.organization?.orgCode ?? '';
          if (orgCode) {
            // Run Firebase binding in background without blocking
            bindLoginUserWithToken(orgCode).catch(err =>
              console.log('Background Firebase initialization error:', err)
            );
          }

          messaging()
            .getInitialNotification()
            .then(remoteMessage => {
              if (remoteMessage) {
                console.log(
                  'Notification caused app to open from quit state:',
                  remoteMessage
                );
                if (remoteMessage.data?.notificationType) {
                  const {
                    notificationType,
                    notificationTypeParam1,
                    notificationTypeParam2,
                  } = remoteMessage.data as {
                    notificationType: string;
                    notificationTypeParam1: string;
                    notificationTypeParam2: string;
                  };
                  InteractionManager.runAfterInteractions(() => {
                    const checkAndNavigate = async () => {
                      if (Boolean(latestNavigationKey.current.key)) {
                        notificationRouting(
                          notificationType,
                          notificationTypeParam1,
                          notificationTypeParam2
                        );
                        return;
                      }
                      await fakeWait(300);
                      return checkAndNavigate();
                    };

                    checkAndNavigate();
                  });
                  console.log(
                    'Notification data: quit state:',
                    remoteMessage.data
                  );
                }
              }
            });
        } else {
          await removeSession();
        }
      }
      retryCountRef.current = 0;
      setAppDataReady(true);
    } catch (error: any) {
      if (error?.response && error?.response?.status === 401) {
        const accessToken = await RefreshToken();
        if (accessToken) {
          appPreparationInProgress.current = false;
          prepareApp();
        } else {
          retryCountRef.current = 0;
          setAppDataReady(true);
          await removeSession();
        }
      } else if (
        error?.response?.status === 503 ||
        error?.response?.status === 404 ||
        error?.response?.status === 403 ||
        (!error.response &&
          (error.message === 'Network Error' ||
            error.message === 'timeout exceeded'))
      ) {
        if (retryCountRef.current < MAX_RETRIES) {
          appPreparationInProgress.current = false;
          // Wait for 1 second before retrying
          retryCountRef.current += 1;
          await new Promise(resolve => setTimeout(resolve, 1000));
          prepareApp();
        } else {
          if (!appDataReady) {
            setErrorDialog({
              open: true,
              message: t('toast.networkError'),
              retryFunc: () => {
                retryCountRef.current -= 1;
                appPreparationInProgress.current = false;
                prepareApp();
              },
            });
          }
        }
      } else {
        retryCountRef.current = 0;
        setAppDataReady(true);
        await removeSession();
      }
    }
  }, []);

  const [loaded] = useFonts({
    'Inter-Thin': require('@tamagui/font-inter/otf/Inter-Thin.otf'),
    'Inter-ExtraLight': require('@tamagui/font-inter/otf/Inter-ExtraLight.otf'),
    'Inter-Light': require('@tamagui/font-inter/otf/Inter-Light.otf'),
    'Inter-Regular': require('@tamagui/font-inter/otf/Inter-Regular.otf'),
    'Inter-Medium': require('@tamagui/font-inter/otf/Inter-Medium.otf'),
    'Inter-SemiBold': require('@tamagui/font-inter/otf/Inter-SemiBold.otf'),
    'Inter-Bold': require('@tamagui/font-inter/otf/Inter-Bold.otf'),
    'Inter-ExtraBold': require('@tamagui/font-inter/otf/Inter-ExtraBold.otf'),
    'Inter-Black': require('@tamagui/font-inter/otf/Inter-Black.otf'),
  });

  useEffectOnce(() => {
    const unsubscribe = NetInfo.addEventListener(async state => {
      const isConnected = state.isConnected;
      const isInternetReachable = await getInternetReachable(
        state.isInternetReachable
      );

      if (isConnected && isInternetReachable) {
        setShowInternetError(false);
        if (!appPreparationInProgress.current) {
          prepareApp();
          if (errorDialog?.open) {
            setErrorDialog({
              open: false,
              message: '',
            });
          }
        }
      } else {
        setShowInternetError(true);
      }
    });

    return () => {
      unsubscribe();
    };
  });

  useEffectOnce(() => {
    onlineManager.setEventListener(setOnline => {
      return NetInfo.addEventListener(state => {
        setOnline(!!state.isConnected);
      });
    });

    const subscription = AppState.addEventListener('change', onAppStateChange);
    return () => subscription.remove();
  });

  useFirebaseHandler();

  if (!appDataReady || !loaded || !videoFinished) {
    return (
      <>
        <AnimatedSplashScreen
          isOffline={showInternetError}
          onFinish={() => {
            setVideoFinished(true);
            setTimeout(() => {
              generateFirebaseToken();
            }, 400);
          }}
        />
        <ErrorModel />
      </>
    );
  }

  return children;
};

function AppLayout() {
  return (
    <QueryClientProvider client={queryClient}>
      <GestureHandlerRootView style={{ flex: 1 }}>
        <TamaguiProvider config={config}>
          <GorhomPortalProvider>
            <PortalProvider>
              <ToastProvider
                style={{ zIndex: 1000000000 }}
                placement='bottom'
                offsetBottom={64}
                renderType={{
                  error: props => <ErrorToast {...props} />,
                  success: props => <SuccessToast {...props} />,
                }}
              >
                <EventProvider>
                  <SafeAreaProvider>
                    <AppLoadingHOC>
                      <StatusBar style='auto' backgroundColor='#fff' />
                      <Stack
                        screenOptions={{
                          headerShown: false,
                        }}
                      />
                      <NoInternet />
                      <EasBuildUpdate />
                      <ErrorModel />
                      <UpdateModel />
                    </AppLoadingHOC>
                  </SafeAreaProvider>
                </EventProvider>
              </ToastProvider>
            </PortalProvider>
          </GorhomPortalProvider>
        </TamaguiProvider>
      </GestureHandlerRootView>
    </QueryClientProvider>
  );
}

export default AppLayout;
