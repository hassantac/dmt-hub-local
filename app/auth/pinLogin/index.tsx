import Button from 'ui/button';
import Typography from 'ui/typography';
import { OtpInput } from 'react-native-otp-entry';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { YStack } from 'tamagui';
import { useEffect, useState } from 'react';
import PrimaryHeader from 'ui/general/PrimaryHeader';
import {
  addAuthUserInfo,
  getBiometricPin,
  getUSerInfoStr,
} from 'utils/biometric.utils';
import { Toast } from 'react-native-toast-notifications';
import { router } from 'expo-router';
import { AxiosApiResponse } from 'types & schemas/common.types';
import { ILoginResponseType, IUserType } from 'types & schemas/auth/auth.types';
import axios from 'axios';
import { addSession, removeSession } from 'utils/session';
import { SAEED_AUTH_KEY } from 'config';
import useGlobalState from 'states/global.state';
import { useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { bindLoginUserWithToken } from 'utils/firebase.utils';
import useDialogState from 'states/dialog.state';
import i18n from 'utils/i18n';

const PinLogin = () => {
  const { top } = useSafeAreaInsets();
  const queryClient = useQueryClient();
  const { setErrorDialog } = useDialogState();

  const { setUserData } = useGlobalState();

  const [isLoading, setLoading] = useState(false);
  const [otp, setOtp] = useState('');
  const [error, setError] = useState(false);

  const loginUser = async () => {
    const userInfo = await getUSerInfoStr();
    const { email, password } = userInfo!;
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

  const onLogin = async () => {
    if (!otp || otp?.length < 4) {
      setError(true);
      return;
    }

    setLoading(true);
    const savedPin = await getBiometricPin();
    if (savedPin?.substring(0, 4) === otp) {
      loginUser();
    } else {
      Toast.show(t('toast.youEnteredAWrongPin'), { type: 'error' });
      setLoading(false);
    }
  };

  useEffect(() => {
    if (otp && otp?.length === 4) {
      onLogin();
    }
  }, [otp]);
  const [t] = useTranslation();
  return (
    <YStack mt={top} f={1} backgroundColor='white'>
      <PrimaryHeader />
      <KeyboardAwareScrollView
        contentContainerStyle={{ flexGrow: 1 }}
        style={{ flex: 1 }}
      >
        <YStack flex={1} p='$24' jc='space-between'>
          <YStack f={1}>
            <Typography size='$22' semiBold mb='$6'>
              {t('login.loginWithPin')}
            </Typography>
            <Typography size='$14' col='#6C6C6C' mb='$40'>
              {t('login.enterPin')}
            </Typography>
            <OtpInput
              numberOfDigits={4}
              focusColor='#242535'
              secureTextEntry
              onTextChange={text => {
                setOtp(text);
                if (error) {
                  setError(false);
                }
              }}
              theme={{
                containerStyle: {
                  marginBottom: 12,
                },
                pinCodeContainerStyle: {
                  width: 59,
                  height: 50,
                  borderRadius: 8,
                  padding: 8,
                  borderColor: error ? '#DC3545' : '#CED4DA',
                },
              }}
            />
          </YStack>
          <Button fullWidth isLoading={isLoading} onPress={onLogin}>
            {t('login.login')}
          </Button>
        </YStack>
      </KeyboardAwareScrollView>
    </YStack>
  );
};

export default PinLogin;
