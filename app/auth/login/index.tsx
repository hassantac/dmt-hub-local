import {
  BiometricIconSvg,
  ChevronDownIconSvg,
  EyeCloseIconSvg,
  EyeOpenIconSvg,
  PinIdIconSvg,
} from 'assets/icons';
import FormProvider, { FormSubmitter } from 'components/hook-form/FormProvider';
import { useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Circle, Image, XStack, YStack } from 'tamagui';
import Typography from 'ui/typography';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  ILoginFormType,
  ILoginResponseType,
  IUserType,
} from 'types & schemas/auth/auth.types';
import { loginFormSchema } from 'types & schemas/auth/auth.schemas';
import RHFTextfield from 'components/hook-form/RHFTextfield';
import { screenHeight, screenWidth } from 'utils/screenDimensions';
import { router, useFocusEffect } from 'expo-router';
import axios from 'axios';
import useGlobalState from 'states/global.state';
import {
  AxiosApiResponse,
  AxiosErrorResponse,
} from 'types & schemas/common.types';
import { addSession, removeSession } from 'utils/session';
import { isForProd, SAEED_AUTH_KEY } from 'config';
import {
  addAuthUserInfo,
  authenticateOnLogin,
  enableBiometricButtonOnLogin,
  isBiometricPinEnabledOnLogin,
} from 'utils/biometric.utils';
import Button from 'ui/button';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import i18n from 'utils/i18n';
import qs from 'querystring';
import Constants from 'expo-constants';
import { useTranslation } from 'react-i18next';
import { bindLoginUserWithToken } from 'utils/firebase.utils';
import BottomSheet from '@gorhom/bottom-sheet';
import LanguageSwitchSheet from 'ui/sheets/LanguageSwitchSheet';
import { Linking, Platform } from 'react-native';
import useDialogState from 'states/dialog.state';
import { Toast } from 'react-native-toast-notifications';
import WebView from 'react-native-webview';
import PrimaryHeader from 'ui/general/PrimaryHeader';
import DefaultSpinner from 'ui/spinner/DefaultSpinner';

const Login = () => {
  const queryClient = useQueryClient();
  const { setErrorDialog } = useDialogState();
  const bottomSheetRef = useRef<BottomSheet>(null);
  const [t] = useTranslation();
  const webViewRef = useRef<WebView>(null);

  const [webViewUrl, setWebViewUrl] = useState('');
  const [showBiometricButton, setShowBiometricButton] = useState(false);
  const { top } = useSafeAreaInsets();
  const { setUserData } = useGlobalState();
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setLoading] = useState(false);
  const [enablePin, setEnablePin] = useState(false);
  const [withoutAppLink, setWithoutAppLink] = useState('');

  const appScheme = Constants?.expoConfig?.scheme ?? 'dmthub';

  const methods = useForm<ILoginFormType>({
    resolver: zodResolver(loginFormSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const { handleSubmit, watch } = methods;

  const email = watch('email');


  const { data: showUaePass = false } = useQuery({
    queryKey: ['uaePass/enableUAEPass'],
    queryFn: async () => axios.get(`/uaePass/enableUAEPass`),
    select: (res: AxiosApiResponse<boolean>) => res?.data?.result,
  });

  const onSubmit = async (data: ILoginFormType) => {
    const { email, password } = data;
    setLoading(true);
    try {
      const body = {
        email,
        password,
      };
      const loginData: AxiosApiResponse<ILoginResponseType> = await axios.post(
        `/authenticate`,
        body
      );
      if (loginData?.data?.status) {
        const jwt = loginData?.data?.result?.accessToken;
        const refreshToken = loginData?.data?.result?.refreshToken;
        await addSession(jwt, refreshToken);
        const currentUserData: AxiosApiResponse<IUserType> = await axios.post(
          `/v1/userProfile/getUserProfile?lang=${i18n.language ?? 'en'}`,
          null,
          {
            headers: {
              Authorization: `Bearer ${jwt}`,
              'SAEED-AUTH-KEY': SAEED_AUTH_KEY,
            },
          }
        );

        if (currentUserData.data.status) {
          queryClient.clear();
          await addAuthUserInfo(body);
          await bindLoginUserWithToken(
            currentUserData.data?.result?.organization?.orgCode ?? ''
          );
          setUserData(currentUserData?.data?.result);
          router.replace('/private/home');
        } else {
          await removeSession();
          setErrorDialog({
            open: true,
            message:
              loginData?.data?.error?.message_En || t('toast.networkError'),
          });
        }
      } else {
        await removeSession();
        setErrorDialog({
          open: true,
          message:
            loginData?.data?.error?.message_En || t('toast.networkError'),
        });
      }
    } catch (error: any) {
      if (
        error?.response?.status === 503 ||
        error?.response?.status === 404 ||
        error?.response?.status === 403 ||
        (!error.response &&
          (error.message === 'Network Error' ||
            error.message === 'timeout exceeded'))
      ) {
        setErrorDialog({
          open: true,
          message: t('toast.networkError'),
        });
      } else {
        setErrorDialog({
          open: true,
          message:
            i18n.language === 'ar'
              ? error.response.data.error?.message_Ar || t('toast.networkError')
              : error.response.data.error?.message_En ||
                t('toast.networkError'),
        });
      }
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(() => {
    (async () => {
      const response = await enableBiometricButtonOnLogin();
      if (response) {
        setShowBiometricButton(true);
      } else {
        setShowBiometricButton(false);
      }
    })();
  });

  useFocusEffect(() => {
    (async () => {
      const pinEnabled = await isBiometricPinEnabledOnLogin();
      setEnablePin(pinEnabled);
    })();
  });

  const onPressBiometric = async () => {
    const response = await authenticateOnLogin();
    if (response) {
      methods.setValue('email', response.email);
      methods.setValue('password', response.password);
      handleSubmit(onSubmit)();
    }
  };

  const { mutate: loginWithUaePass, isPending: uaePassLoading } = useMutation({
    mutationKey: ['uaePass/login'],
    mutationFn: () => axios.post(`/uaePass/login?locale=${i18n.language}`),
    onSuccess: async (
      res: AxiosApiResponse<{
        appInstalledURL: string;
        appNotInstalledURL: string;
      }>
    ) => {
      if (!!res.data.result) {
        setWebViewUrl(res?.data?.result?.appInstalledURL);
        setWithoutAppLink(res?.data?.result?.appNotInstalledURL);
      } else {
        Toast.show(res?.data?.error?.message_En ?? '', {
          type: 'error',
        });
      }
    },
    onError: (err: AxiosErrorResponse) => {
      console.log('error-->', err);
    },
  });

  const {
    mutate: loginRedirectWithUaePass,
    isPending: uaePassRedirectLoading,
  } = useMutation({
    mutationKey: ['uaePass/redirect'],
    mutationFn: (
      body: Partial<{
        code?: string;
        state?: string;
        error?: string;
        error_description?: string;
      }>
    ) => axios.post(`/uaePass/redirect?${qs.stringify(body)}`),
    onSuccess: async (loginData: AxiosApiResponse<ILoginResponseType>) => {
      if (loginData?.data?.status) {
        const jwt = loginData?.data?.result?.accessToken;
        const refreshToken = loginData?.data?.result?.refreshToken;
        await addSession(jwt, refreshToken);
        const currentUserData: AxiosApiResponse<IUserType> = await axios.post(
          `/v1/userProfile/getUserProfile?lang=${i18n.language ?? 'en'}`,
          null,
          {
            headers: {
              Authorization: `Bearer ${jwt}`,
              'SAEED-AUTH-KEY': SAEED_AUTH_KEY,
            },
          }
        );

        if (currentUserData.data.status) {
          queryClient.clear();
          await bindLoginUserWithToken(
            currentUserData.data?.result?.organization?.orgCode ?? ''
          );
          setUserData(currentUserData?.data?.result);
          setWebViewUrl('');
          setWithoutAppLink('');
          router.replace('/private/home');
        } else {
          await removeSession();
          setWebViewUrl('');
          setWithoutAppLink('');
          setErrorDialog({
            open: true,
            message:
              loginData?.data?.error?.message_En || t('toast.networkError'),
          });
        }
      } else {
        await removeSession();
        setWebViewUrl('');
        setWithoutAppLink('');
        setErrorDialog({
          open: true,
          message:
            loginData?.data?.error?.message_En || t('toast.networkError'),
        });
      }
    },
    onError: (err: AxiosErrorResponse) => {
      if (err?.response?.data?.error?.code === 'UP_CANECL_LOGIN') {
        setErrorDialog({
          open: true,
          title: t('common.alert'),
          message:
            (i18n.language === 'ar'
              ? err.response.data.error?.message_Ar
              : err.response.data.error?.message_En) ||
            err?.response?.data?.errorDescription!,
        });
      } else {
        setErrorDialog({
          open: true,
          message:
            (i18n.language === 'ar'
              ? err?.response?.data.error?.message_Ar
              : err?.response?.data.error?.message_En) ||
            err?.response?.data?.errorDescription!,
        });
      }
      setWebViewUrl('');
      setWithoutAppLink('');
    },
  });

  useEffect(() => {
    const handleDeepLink = (event: { url: string }) => {
      let interceptedUrl = event.url;

      if (interceptedUrl?.startsWith(`${appScheme}://`)) {
        const newWebUrl = interceptedUrl?.replace(
          `${appScheme}:///auth/login/?url=`,
          ''
        );
        if (webViewRef.current) {
          webViewRef.current.stopLoading();
          webViewRef.current.injectJavaScript(
            `window.location.href = '${newWebUrl}';`
          );
          setWebViewUrl(newWebUrl);
        }
      }
    };

    // Subscribe to deep link events
    const subscription = Linking.addEventListener('url', handleDeepLink);

    // Check if the app was opened from a deep link
    Linking.getInitialURL().then(url => {
      if (url) handleDeepLink({ url });
    });

    return () => {
      subscription.remove();
    };
  }, []);

  return (
    <YStack f={1} pt={top} pos='relative' pb='$20' bg={'#F3F3F3'}>
      <Image
        pos='absolute'
        t='$0'
        l='$0'
        w={screenWidth}
        h={'$200'}
        src={require('assets/images/loginBg-1.png')}
      />
      <XStack
        ai={'center'}
        mb='$32'
        jc='space-between'
        mt='$18'
        px='$16'
        pt='$12'
      >
        <XStack f={1}>
          <Image
            w='$190'
            h='$55'
            source={require('assets/images/dmt-logo-1.png')}
          />
        </XStack>
        <XStack
          bw='$1'
          bg='#fbfbfb'
          borderColor='#EBEBEB'
          px='$12'
          py='$11'
          br='$3'
          ai='center'
          gap='$8'
          onPress={() => {
            bottomSheetRef.current?.expand();
          }}
        >
          <Typography size='$14'>
            {i18n.language === 'ar' ? 'AR' : 'EN'}
          </Typography>
          <ChevronDownIconSvg />
        </XStack>
      </XStack>
      <YStack f={1} bg={'white'} mt='$5' pt='$35' br={'$6'}>
        <YStack w='100%' jc='center' ai='center'>
          <Image
            w='$173'
            h='$47'
            mb='$24'
            source={require('assets/images/dmt-hub-logo.png')}
          />
        </YStack>
        <KeyboardAwareScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{
            flexGrow: 1,
            paddingHorizontal: 16,
            overflow: 'hidden',
          }}
          alwaysBounceVertical={false}
          keyboardShouldPersistTaps='handled'
        >
          <FormProvider methods={methods} onSubmit={handleSubmit(onSubmit)}>
            <YStack>
              <YStack mb='$20' ai='center'>
                <RHFTextfield
                  name='email'
                  label={t('common.email')}
                  placeholder={t('login.yourEmail')}
                  keyboardType='default'
                  autoCapitalize='none'
                  autoCorrect={false}
                  ContainerProps={{ mb: '$16' }}
                  {...(Platform.OS === 'ios'
                    ? {
                        textContentType: 'oneTimeCode',
                        secureTextEntry: email.trim().length === 0,
                      }
                    : {})}
                />
                <RHFTextfield
                  name='password'
                  label={t('login.password')}
                  placeholder={t('login.yourPassword')}
                  endIcon={
                    <XStack
                      h='$32'
                      w='$32'
                      ai='center'
                      jc='center'
                      onPress={() => setShowPassword(!showPassword)}
                    >
                      {showPassword ? <EyeCloseIconSvg /> : <EyeOpenIconSvg />}
                    </XStack>
                  }
                  secureTextEntry={!showPassword}
                  keyboardType='default'
                  autoCapitalize='none'
                  autoCorrect={false}
                  {...(Platform.OS === 'ios'
                    ? {
                        textContentType: 'oneTimeCode',
                      }
                    : {})}
                />
              </YStack>
              <YStack gap='$12'>
                <FormSubmitter>
                  <Button
                    size='extraLarge'
                    isLoading={isLoading}
                    disabled={uaePassRedirectLoading || uaePassLoading}
                  >
                    {t('login.signIn')}
                  </Button>
                </FormSubmitter>

                {showUaePass && (
                  <>
                    <XStack ai='center'>
                      <XStack h='$1' f={1} bg='#C1C1C1' />
                      <Typography size='$10' col='#C1C1C1' px='$11'>
                        {t('login.or')}
                      </Typography>
                      <XStack h='$1' f={1} bg='#C1C1C1' />
                    </XStack>
                    <Button
                      h='$44'
                      disabled={uaePassRedirectLoading || uaePassLoading}
                      onPress={() => loginWithUaePass()}
                      size='extraLarge'
                      variant='outlinedPrimary'
                      bw='$1'
                      boc='#231F20'
                      fullWidth
                      labelProps={{
                        size: 19,
                        semiBold: true,
                        color: '#000000',
                      }}
                      icon={() => (
                        <Image
                          w='$33'
                          h='$32'
                          source={require('assets/images/fingerprint.png')}
                        />
                      )}
                    >
                      {t('login.signInUAEPass')}
                    </Button>
                    <Typography size='$10' col='#424242' ta='center'>
                      {t('login.uaePassDescription')}
                    </Typography>
                  </>
                )}
              </YStack>
              <XStack w='100%' jc='center' ai='center' pt='$20' gap='$24'>
                <YStack
                  gap='$6'
                  ai='center'
                  display={enablePin ? 'flex' : 'none'}
                  onPress={() => {
                    router.navigate('/auth/pinLogin');
                  }}
                >
                  <Circle
                    size='$60'
                    ai='center'
                    jc='center'
                    bw='$1'
                    borderColor='#F0F0F0'
                    br='$10'
                    bg='#fff'
                  >
                    <PinIdIconSvg />
                  </Circle>
                  <Typography size='$14' col='#404040'>
                    {t('login.pinID')}
                  </Typography>
                </YStack>
                <YStack
                  gap='$6'
                  ai='center'
                  display={showBiometricButton ? 'flex' : 'none'}
                >
                  <Circle
                    onPress={onPressBiometric}
                    size='$60'
                    ai='center'
                    jc='center'
                    bw='$1'
                    borderColor='#F0F0F0'
                    br='$10'
                    bg='#fff'
                  >
                    <BiometricIconSvg />
                  </Circle>
                  <Typography size='$14' col='#404040'>
                    {t('login.biometric')}
                  </Typography>
                </YStack>
              </XStack>
            </YStack>
          </FormProvider>
        </KeyboardAwareScrollView>
      </YStack>
      <LanguageSwitchSheet bottomSheetRef={bottomSheetRef} />
      {uaePassRedirectLoading || uaePassLoading ? (
        <YStack
          bg='rgba(0,0,0,0.6)'
          zi='$3'
          width={screenWidth}
          height={screenHeight}
          pos='absolute'
          t='$0'
          l='$0'
          r='$0'
          b='$0'
          ai='center'
          jc='center'
        >
          <DefaultSpinner size={40} />
        </YStack>
      ) : null}
      {!!webViewUrl && (
        <YStack
          pt={top}
          bg='white'
          zi='$2'
          width={screenWidth}
          height={screenHeight}
          pos='absolute'
          t='$0'
          l='$0'
          r='$0'
          b='$0'
        >
          <PrimaryHeader
            title={t('login.signInUAEPass')}
            onPressBack={() => {
              setWebViewUrl('');
              setWithoutAppLink('');
            }}
          />
          <WebView
            ref={webViewRef}
            incognito={true}
            originWhitelist={['*']}
            source={{ uri: webViewUrl }}
            onShouldStartLoadWithRequest={state => {
              if (state?.url?.startsWith('uaepass://')) {
                const modifiedUrl = state?.url?.replace(
                  'successurl=',
                  `successurl=${appScheme}%3A%2F%2F%2Fauth%2Flogin%2F%3Furl%3D`
                );
                const modifiedAgainUrl = modifiedUrl.replace(
                  'failureurl=',
                  `failureurl=${appScheme}%3A%2F%2F%2Fauth%2Flogin%2F%3Furl%3D`
                );
                const finalUrl = isForProd
                  ? modifiedAgainUrl
                  : modifiedAgainUrl.replace('uaepass://', 'uaepassstg://');
                Linking.openURL(finalUrl).catch(() => {
                  setWebViewUrl(withoutAppLink);
                });
                return false;
              }
              if (state?.url?.startsWith(`${appScheme}://`)) {
                const uaePassResponse = qs.parse(
                  state?.url?.replace(`${appScheme}://uaepasslogin?`, '')
                );
                loginRedirectWithUaePass(uaePassResponse);
                setWebViewUrl('');
                setWithoutAppLink('');
                return false;
              }
              if (state?.url?.startsWith(`${appScheme}:`)) {
                const uaePassResponse = qs.parse(
                  state?.url?.replace(`${appScheme}:?`, '')
                );
                loginRedirectWithUaePass(uaePassResponse);
                setWebViewUrl('');
                setWithoutAppLink('');
                return false;
              }
              if (state?.url?.startsWith(`itms-appss://`)) {
                Linking.openURL(state?.url);
                setWebViewUrl('');
                setWithoutAppLink('');
                return false;
              }
              if (state?.url?.startsWith(`itms-apps://`)) {
                Linking.openURL(state?.url);
                setWebViewUrl('');
                setWithoutAppLink('');
                return false;
              }
              if (state?.url?.startsWith(`itms://`)) {
                Linking.openURL(state?.url);
                setWebViewUrl('');
                setWithoutAppLink('');
                return false;
              }
              if (state?.url?.startsWith(`market://`)) {
                Linking.openURL(state?.url);
                setWebViewUrl('');
                setWithoutAppLink('');
                return false;
              }
              return true;
            }}
          />
        </YStack>
      )}
    </YStack>
  );
};

export default Login;
