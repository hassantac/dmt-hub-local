import BottomSheet, { BottomSheetBackdrop } from '@gorhom/bottom-sheet';
import { Portal } from '@gorhom/portal';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { RedCrossIconSvg } from 'assets/icons';
import axios from 'axios';
import RHFAderpSelectUserField from 'components/aderp/RHFAderpSelectUserField';
import FormProvider, { FormSubmitter } from 'components/hook-form/FormProvider';
import RHFBottomSheetTextArea from 'components/hook-form/RHFBottomsheetTextArea';
import { router } from 'expo-router';
import { FC, RefObject } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Keyboard } from 'react-native';
import { Toast } from 'react-native-toast-notifications';
import { XStack, YStack } from 'tamagui';
import { assignSchema } from 'types & schemas/aderp/aderp.schemas';
import { IAssignSchemaFormType } from 'types & schemas/aderp/aderp.types';
import {
  AxiosApiResponse,
  AxiosErrorResponse,
} from 'types & schemas/common.types';
import Button from 'ui/button';
import Typography from 'ui/typography';
import i18n from 'utils/i18n';

type IPropsType = {
  bottomSheetRef: RefObject<BottomSheet>;
  isLoading: boolean;
  notificationId: string;
  empHrmsId: string;
  orgId: string;
};

interface IPayload {
  sessionLang: string;
  notificationId: string;
  infoFromUserName?: string;
  comments: string;
  empHrmsId: string;
  orgId: string;
}

const ADERPRequestInfoSheet: FC<IPropsType> = ({
  bottomSheetRef,
  isLoading,
  notificationId,
  empHrmsId,
  orgId,
}) => {
  const [t] = useTranslation();
  const queryClient = useQueryClient();

  const methods = useForm<IAssignSchemaFormType>({
    resolver: zodResolver(assignSchema),
    defaultValues: {
      userName: [],
      comments: '',
    },
  });

  const { handleSubmit } = methods;

  const { mutate: submitAction, isPending } = useMutation({
    mutationKey: ['v1/aderp/ntfcReqmoreinfo'],
    mutationFn: (body: IPayload) =>
      axios.post(`/v1/aderp/ntfcReqmoreinfo`, body),
    onSuccess: (res: AxiosApiResponse<boolean>) => {
      if (res.data.status) {
        Keyboard.dismiss();
        bottomSheetRef.current?.close();

        queryClient.invalidateQueries({
          queryKey: ['aderp/NtfcsList'],
        });
        queryClient.refetchQueries({
          queryKey: ['aderp/getNtfcsCount'],
        });

        Toast.show(t('toast.actionPerformedSuccessfully'), {
          type: 'success',
        });
        router.back();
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

  const onSubmit = async (data: IAssignSchemaFormType) => {
    let payload: IPayload = {
      sessionLang: i18n.language === 'en' ? 'US' : 'AR',
      notificationId: notificationId,
      comments: data.comments || '',
      infoFromUserName: data.userName?.[0]?.value || '',
      empHrmsId: empHrmsId,
      orgId: orgId,
    };

    submitAction(payload);
  };

  return (
    <>
      <Portal>
        <BottomSheet
          keyboardBlurBehavior='restore'
          handleIndicatorStyle={{ width: 100, backgroundColor: '#E3E3E3' }}
          android_keyboardInputMode='adjustResize'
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
          snapPoints={[520]}
          enablePanDownToClose
        >
          <FormProvider methods={methods} onSubmit={handleSubmit(onSubmit)}>
            <YStack f={1} p='$16'>
              <XStack ai='center' jc={'space-between'}>
                <Typography marginStart='$6' size='$14' medium>
                  {t('aderp.requestInfo')}
                </Typography>
                <XStack
                  onPress={() => {
                    bottomSheetRef.current?.close();
                    Keyboard.dismiss();
                  }}
                >
                  <RedCrossIconSvg />
                </XStack>
              </XStack>
              <YStack ai='flex-start' px='$2'>
                <Typography
                  marginStart='$6'
                  size='$18'
                  medium
                  mt='$19'
                  mb='$17'
                >
                  {t('aderp.selectUser')}
                </Typography>

                <RHFAderpSelectUserField
                  name='userName'
                  optionWindowTitle={t('cms.selectTo')}
                  ContainerProps={{ mb: '$13' }}
                  isMultiSelect={false}
                  empHrmsId={empHrmsId}
                  orgId={orgId}
                />
              </YStack>

              <XStack mt='$16' f={1}>
                <RHFBottomSheetTextArea
                  name='comments'
                  textAlign={i18n.language === 'ar' ? 'right' : 'left'}
                  style={{ width: '100%' }}
                  label={t('aderp.infoRequested')}
                />
              </XStack>
              <FormSubmitter>
                <Button
                  mb='$16'
                  size='large'
                  isLoading={isLoading || isPending}
                  disabled={isLoading || isPending}
                >
                  {t('common.submit')}
                </Button>
              </FormSubmitter>
            </YStack>
          </FormProvider>
        </BottomSheet>
      </Portal>
    </>
  );
};

export default ADERPRequestInfoSheet;
