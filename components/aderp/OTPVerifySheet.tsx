import BottomSheet, { BottomSheetBackdrop } from '@gorhom/bottom-sheet';
import { Portal } from '@gorhom/portal';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { ADERPOtpIconSVG } from 'assets/icons';
import axios from 'axios';
import { router } from 'expo-router';
import useAderpUser from 'hooks/useAderpUser';
import { FC, RefObject, useCallback, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Keyboard } from 'react-native';
import {
  useAnimatedKeyboard,
  useAnimatedReaction,
  runOnJS,
} from 'react-native-reanimated';
import { OtpInput } from 'react-native-otp-entry';
import { Toast } from 'react-native-toast-notifications';
import { YStack } from 'tamagui';
import {
  AxiosApiResponse,
  AxiosErrorResponse,
} from 'types & schemas/common.types';
import Button from 'ui/button';
import ADERPRemarksSheet from 'ui/sheets/ADERPRemarksSheet';
import Typography from 'ui/typography';
import i18n from 'utils/i18n';

type IPayload = {
  sessionLang?: string;
  notificationId: string;
  otpCode?: string;
  responder: string;
  result: string;
  comments?: string;
  empHrmsId: string;
  orgId: string;
};
type IPropsType = {
  bottomSheetRef: RefObject<BottomSheet>;
  payload: IPayload;
};

const OTPVerifySheet: FC<IPropsType> = ({ bottomSheetRef, payload }) => {
  const [t] = useTranslation();
  const [otp, setOtp] = useState('');
  const [error, setError] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const queryClient = useQueryClient();
  const remarksBottomSheetRef = useRef<BottomSheet>(null);
  const { aderpUSer } = useAderpUser({
    empHrmsId: payload?.empHrmsId,
    orgId: payload?.orgId,
  });

  const keyboard = useAnimatedKeyboard();

  const handleSheetChange = useCallback((index: number) => {
    setIsOpen(index >= 0);
  }, []);

  const { mutate: submitAction, isPending: isLoading } = useMutation({
    mutationKey: ['v1/aderp/ntfcRespond', payload?.result],
    mutationFn: (body: IPayload) =>
      axios.post(
        `/v1/aderp/${
          payload?.result === 'ANSWER' ? 'ntfcAnswer' : 'ntfcRespond'
        }`,
        body
      ),
    onSuccess: (res: AxiosApiResponse<boolean>) => {
      if (res.data.status) {
        setOtp('');
        setIsOpen(false);
        setError(false);
        remarksBottomSheetRef.current?.close();
        bottomSheetRef.current?.close();

        queryClient.invalidateQueries({
          queryKey: ['aderp/NtfcsList'],
        });
        queryClient.refetchQueries({
          queryKey: ['aderp/getNtfcsCount'],
        });

        router.back();
        Toast.show(t('toast.actionPerformedSuccessfully'), {
          type: 'success',
        });
      } else {
        Toast.show(res?.data?.error?.message_En ?? '', {
          type: 'error',
        });
      }
    },
    onError: (err: AxiosErrorResponse) => {
      console.log('error-->', err?.response?.data?.error.message_Ar);
    },
  });

  const handleSnapTo = (index: number) => {
    bottomSheetRef.current?.snapToIndex(index);
  };

  useAnimatedReaction(
    () => keyboard.height.value,
    (current, previous) => {
      if (current !== previous && isOpen) {
        if (current > 0) {
          runOnJS(handleSnapTo)(1);
        } else {
          runOnJS(handleSnapTo)(0);
        }
      }
    },
    [isOpen]
  );

  const handlePressVerify = () => {
    if (!otp || otp?.length < 4) {
      setError(true);
      return;
    }

    Keyboard.dismiss();
    remarksBottomSheetRef?.current?.expand();
  };

  return (
    <>
      <Portal>
        <BottomSheet
          handleIndicatorStyle={{ width: 100 }}
          backdropComponent={dropProps => (
            <BottomSheetBackdrop
              {...dropProps}
              appearsOnIndex={0}
              disappearsOnIndex={-1}
              onPress={() => requestAnimationFrame(() => Keyboard.dismiss())}
            />
          )}
          index={-1}
          containerStyle={{
            borderRadius: 0,
          }}
          ref={bottomSheetRef}
          snapPoints={[330, 630]}
          enablePanDownToClose
          onChange={handleSheetChange}
        >
          <YStack f={1} flexGrow={1} px='$16' pb='$25'>
            <YStack p='$16' gap='$12' ai={'center'}>
              <YStack ai={'center'} gap='$12'>
                <ADERPOtpIconSVG />
                <Typography fontSize={'$18'} bold col={'black'}>
                  {t('aderp.OTPVerificationCode')}
                </Typography>
                <Typography
                  fontSize={'$14'}
                  col={'black'}
                  maxWidth={'$270'}
                  textAlign='center'
                >
                  {t('aderp.OTPMessage')}
                </Typography>
              </YStack>
            </YStack>
            <YStack px='$54' jc={'center'} ai={'center'}>
              {isOpen && (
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
              )}
            </YStack>
            <Button
              variant={'primary'}
              mt='$23'
              br='$8'
              px='$16'
              w='100%'
              onPress={handlePressVerify}
              isLoading={isLoading}
            >
              {t('aderp.verify')}
            </Button>
          </YStack>
        </BottomSheet>
      </Portal>
      <ADERPRemarksSheet
        handleSubmit={remarks => {
          let newPayload: Partial<IPayload> = {};
          if (payload?.result === 'ANSWER') {
            newPayload = {
              sessionLang: i18n.language === 'en' ? 'US' : 'AR',
              notificationId: payload?.notificationId,
              comments: remarks ?? '',
              empHrmsId: payload?.empHrmsId,
              orgId: payload?.orgId,
              otpCode: otp,
            };
          } else {
            newPayload = {
              sessionLang: i18n.language === 'en' ? 'US' : 'AR',
              comments: remarks,
              notificationId: payload?.notificationId,
              responder: aderpUSer?.userName,
              result: payload?.result ?? '',
              empHrmsId: payload?.empHrmsId,
              orgId: payload?.orgId,
              otpCode: otp,
            };
          }
          submitAction(newPayload as IPayload);
        }}
        bottomSheetRef={remarksBottomSheetRef}
        isLoading={isLoading}
      />
    </>
  );
};

export default OTPVerifySheet;
