import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Keyboard, Modal } from 'react-native';
import { YStack } from 'tamagui';
import PrimaryHeader from 'ui/general/PrimaryHeader';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import Typography from 'ui/typography';
import { useTranslation } from 'react-i18next';
import { OtpInput, OtpInputRef } from 'react-native-otp-entry';
import { FC, useEffect, useRef, useState } from 'react';
import Button from 'ui/button';
import useGlobalState from 'states/global.state';
import { useMutation } from '@tanstack/react-query';
import axios from 'axios';
import {
  AxiosApiResponse,
  AxiosErrorResponse,
} from 'types & schemas/common.types';
import i18n from 'utils/i18n';

interface PropTypes {
  open: boolean;
  handleClose: VoidFunction;
  onAuthenticate: VoidFunction;
}

const CmsPinModal: FC<PropTypes> = ({ open, handleClose, onAuthenticate }) => {
  const otpRef = useRef<OtpInputRef>(null);
  const { top } = useSafeAreaInsets();
  const { t } = useTranslation();
  const { cmsToken } = useGlobalState();
  const [otp, setOtp] = useState('');
  const [error, setError] = useState('');

  const { mutate: authenticatePin, isPending: isLoading } = useMutation({
    mutationKey: ['cms/checkPinCode'],
    mutationFn: (body: {
      cmsToken: string;
      language: string;
      pinCode: string;
    }) => axios.post(`/v1/cms/checkPinCode`, body),
    onSuccess: async (res: AxiosApiResponse<unknown>) => {
      if (res.data.status) {
        handleClose();
        onAuthenticate();
      }
    },
    onError: (err: AxiosErrorResponse) => {
      console.log('error-->', err?.response?.data?.error.message_Ar);
    },
  });

  useEffect(() => {
    if (otp && otp?.length === 4) {
      authenticatePin({
        pinCode: otp,
        cmsToken: cmsToken as string,
        language: i18n.language === 'en' ? 'EN' : 'AR',
      });
    }
  }, [otp]);

  useEffect(() => {
    if (open) {
      setTimeout(() => {
        Keyboard.dismiss();
        otpRef.current?.focus();
      }, 250);
    }
  }, [open]);

  return (
    <Modal
      animationType='slide'
      transparent
      visible={open}
      style={{ zIndex: 100 }}
    >
      <YStack bg='white' f={1} pt={top}>
        <PrimaryHeader />
        <KeyboardAwareScrollView
          contentContainerStyle={{ flexGrow: 1 }}
          style={{ flex: 1 }}
        >
          <YStack flex={1} p='$24' jc='space-between'>
            <YStack f={1}>
              <Typography size='$22' semiBold mb='$6'>
                {t('cms.authenticateWithPin')}
              </Typography>
              <Typography size='$14' col='#6C6C6C' mb='$40'>
                {t('cms.pinDescription')}
              </Typography>
              <OtpInput
                ref={otpRef}
                autoFocus={open}
                numberOfDigits={4}
                focusColor='#242535'
                secureTextEntry
                onTextChange={text => {
                  setOtp(text);
                  if (!!error) {
                    setError('');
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
                    borderColor: !!error ? '#DC3545' : '#CED4DA',
                  },
                }}
              />
              {!!error && (
                <Typography size='$14' medium col='#DC3545' mt='$10'>
                  {error ?? ''}
                </Typography>
              )}
            </YStack>
            <Button
              isLoading={isLoading}
              disabled={otp?.length < 4}
              onPress={() => {
                Keyboard.dismiss();
                authenticatePin({
                  pinCode: otp,
                  cmsToken: cmsToken as string,
                  language: i18n.language === 'en' ? 'EN' : 'AR',
                });
              }}
              fullWidth
            >
              {t('cms.authenticate')}
            </Button>
          </YStack>
        </KeyboardAwareScrollView>
      </YStack>
    </Modal>
  );
};

export default CmsPinModal;
