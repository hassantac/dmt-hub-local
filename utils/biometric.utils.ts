import * as SecureStore from 'expo-secure-store';
import * as LocalAuthentication from 'expo-local-authentication';
import { Toast } from 'react-native-toast-notifications';
import i18n from './i18n';

interface AuthInfo {
  email: string;
  password: string;
}

const pinStorageKey = 'biometricPinEnabled';
const biometricAuthEnabled = 'biometricAuthEnabled';
const loggedInUserInfo = 'authUserInfo';
const biometricAuthUserInfo = 'biometricAuthUserInfo';

export const enableBiometricButtonOnLogin = async () => {
  const compatible = await LocalAuthentication.hasHardwareAsync();
  const enrolled = await LocalAuthentication.isEnrolledAsync();
  const enabled = await SecureStore.getItemAsync(biometricAuthEnabled);
  const biometricUserInfoStr = await SecureStore.getItemAsync(
    biometricAuthUserInfo
  );

  if (!compatible || !enrolled || !enabled || !biometricUserInfoStr)
    return false;

  const userInfo: AuthInfo = JSON.parse(biometricUserInfoStr);

  if (userInfo.email && userInfo.password && enabled === 'true') {
    return true;
  } else return false;
};

export const isBioMetricEnabledForLoggedInUser = async () => {
  const compatible = await LocalAuthentication.hasHardwareAsync();
  const enrolled = await LocalAuthentication.isEnrolledAsync();
  const enabled = await SecureStore.getItemAsync(biometricAuthEnabled);
  const authUserInfoStr = await SecureStore.getItemAsync(loggedInUserInfo);
  const biometricUserInfoStr = await SecureStore.getItemAsync(
    biometricAuthUserInfo
  );

  if (
    !compatible ||
    !enrolled ||
    !enabled ||
    !biometricUserInfoStr ||
    !authUserInfoStr
  )
    return false;

  const authUserInfo: AuthInfo = JSON.parse(authUserInfoStr);
  const biometricUserInfo: AuthInfo = JSON.parse(biometricUserInfoStr);

  if (
    biometricUserInfo.email &&
    biometricUserInfo.password &&
    authUserInfo?.email?.toLowerCase() ===
      biometricUserInfo?.email?.toLowerCase() &&
    enabled === 'true'
  ) {
    return true;
  } else return false;
};

export const authenticateOnLogin = async () => {
  const compatible = await LocalAuthentication.hasHardwareAsync();
  const enrolled = await LocalAuthentication.isEnrolledAsync();
  const enabled = await SecureStore.getItemAsync(biometricAuthEnabled);
  const userInfoStr = await SecureStore.getItemAsync(biometricAuthUserInfo);

  if (!compatible) {
    Toast.show(i18n.t('toast.authenticationMethodIsNotSupported'), {
      type: 'error',
    });
    return false;
  }
  if (!enrolled) {
    Toast.show(i18n.t('toast.kindlyAddFingerPrintOrFaceIDToYourDevice'), {
      type: 'error',
    });
    return false;
  }

  if (enabled === 'true' && userInfoStr) {
    const response = await LocalAuthentication.authenticateAsync({
      promptMessage: i18n.t('message.authenticateWithYourBiometrics'),
      cancelLabel: i18n.t('message.cancel'),
      disableDeviceFallback: true,
    });

    if (response.success) {
      const userInfo: AuthInfo = JSON.parse(userInfoStr);
      return userInfo;
    } else {
      Toast.show(i18n.t('toast.biometricFaceIDAuthenticationError'), {
        type: 'error',
      });
    }
  }
  return false;
};

export const addAuthUserInfo = async (info: AuthInfo) => {
  await SecureStore.setItemAsync(loggedInUserInfo, JSON.stringify(info));
};

export const addBiometricAuthInfoUser = async (info: AuthInfo) => {
  await SecureStore.setItemAsync(biometricAuthUserInfo, JSON.stringify(info));
};

export const checkAndAuthenticateBiometric = async () => {
  const compatible = await LocalAuthentication.hasHardwareAsync();
  const enrolled = await LocalAuthentication.isEnrolledAsync();

   if (!compatible || !enrolled)
     throw new Error(i18n.t('toast.biometricFaceIDAuthenticationError'));

  const response = await LocalAuthentication.authenticateAsync({
    promptMessage: i18n.t('message.authenticateWithYourBiometrics'),
    cancelLabel: i18n.t('message.cancel'),
    disableDeviceFallback: true,
  });

  if (!response.success)
    throw new Error(i18n.t('toast.biometricFaceIDAuthenticationError'));

  return response.success;
};

export const setupBiometricForNextSession = async (
  successFn?: VoidFunction
) => {
  const compatible = await LocalAuthentication.hasHardwareAsync();

  if (!compatible) {
    Toast.show(i18n.t('toast.authenticationMethodIsNotSupported'), {
      type: 'error',
    });
    return;
  }

  const enrolled = await LocalAuthentication.isEnrolledAsync();

  if (!enrolled) {
    Toast.show(i18n.t('toast.kindlyAddFingerPrintOrFaceIDToYourDevice'), {
      type: 'error',
    });
    return;
  }

  const authUserInfoStr = await SecureStore.getItemAsync(loggedInUserInfo);

  if (!authUserInfoStr) {
    Toast.show(i18n.t('toast.pleaseLoginAgainToSetup'), {
      type: 'error',
    });
    return;
  }

  try {
    const response = await LocalAuthentication.authenticateAsync({
      promptMessage: i18n.t('message.authenticateWithYourBiometrics'),
      cancelLabel: i18n.t('message.cancel'),
      disableDeviceFallback: true,
    });

    if (response.success) {
      await SecureStore.setItemAsync(biometricAuthEnabled, 'true');
      const userInfo: AuthInfo = JSON.parse(authUserInfoStr);
      const bioUserInfoStr = await SecureStore.getItemAsync(
        biometricAuthUserInfo
      );
      if (bioUserInfoStr) {
        const bioUserInfo: AuthInfo = JSON.parse(bioUserInfoStr);
        if (
          bioUserInfo?.email?.toLowerCase() !== userInfo?.email?.toLowerCase()
        ) {
          await removeBiometricPin();
        }
      }
      await addBiometricAuthInfoUser(userInfo);
      Toast.show(i18n.t('toast.biometricFaceIDAuthenticationEnabled'), {
        type: 'success',
      });
      if (successFn) {
        successFn();
      }
    } else {
      Toast.show(response.warning ?? i18n.t('toast.authenticationFailed'), {
        type: 'error',
      });
    }
  } catch (error) {
    Toast.show(i18n.t('toast.authenticationFailed'), {
      type: 'error',
    });
  }
};

export const removeLoggedInUserSession = async () => {
  await SecureStore.deleteItemAsync(loggedInUserInfo);
};

export const removeBiometricEnabled = async () => {
  await SecureStore.deleteItemAsync(biometricAuthEnabled);
};

export const getUSerInfoStr = async () => {
  const userInfoStr = await SecureStore.getItemAsync(biometricAuthUserInfo);
  if (userInfoStr) {
    const userInfo: AuthInfo = JSON.parse(userInfoStr);
    return userInfo;
  }

  return null;
};

export const isBiometricPinEnabledOnLogin = async () => {
  const enabled = await SecureStore.getItemAsync(pinStorageKey);
  const biometricUserInfoStr = await SecureStore.getItemAsync(
    biometricAuthUserInfo
  );

  return !!enabled && !!biometricUserInfoStr;
};

export const isBiometricPinEnabledForLoggedInUser = async () => {
  const enabled = await SecureStore.getItemAsync(pinStorageKey);
  const authUserInfoStr = await SecureStore.getItemAsync(loggedInUserInfo);
  const biometricUserInfoStr = await SecureStore.getItemAsync(
    biometricAuthUserInfo
  );

  if (!enabled || !authUserInfoStr || !biometricUserInfoStr) {
    return false;
  }

  const loggedUser: AuthInfo = JSON.parse(authUserInfoStr);
  const biometricUser: AuthInfo = JSON.parse(biometricUserInfoStr);

  if (
    biometricUser.email &&
    biometricUser.password &&
    loggedUser?.email?.toLowerCase() === biometricUser?.email?.toLowerCase() &&
    !!enabled
  ) {
    return true;
  } else return false;
};

export const setupPinSession = async (
  pin: string,
  successFn?: VoidFunction
) => {
  const authUserInfoStr = await SecureStore.getItemAsync(loggedInUserInfo);

  if (!authUserInfoStr) {
    Toast.show(i18n.t('toast.pleaseLoginAgainToSetup'), {
      type: 'error',
    });
    return;
  }

  try {
    await SecureStore.setItemAsync(pinStorageKey, pin);
    const userInfo: AuthInfo = JSON.parse(authUserInfoStr);
    const bioUserInfoStr = await SecureStore.getItemAsync(
      biometricAuthUserInfo
    );
    if (bioUserInfoStr) {
      const bioUserInfo: AuthInfo = JSON.parse(bioUserInfoStr);
      if (
        bioUserInfo?.email?.toLowerCase() !== userInfo?.email?.toLowerCase()
      ) {
        await removeBiometricEnabled();
      }
    }
    await addBiometricAuthInfoUser(userInfo);
    Toast.show(i18n.t('toast.pinEnabledSuccessfully'), { type: 'success' });
    if (successFn) {
      successFn();
    }
  } catch (error) {
    Toast.show(i18n.t('toast.authenticationFailed'), {
      type: 'error',
    });
  }
};

export const getBiometricPin = async () => {
  const pin = await SecureStore.getItemAsync(pinStorageKey);
  return pin;
};

export const removeBiometricPin = async () => {
  await SecureStore.deleteItemAsync(pinStorageKey);
};
