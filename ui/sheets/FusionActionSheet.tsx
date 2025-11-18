import BottomSheet, { BottomSheetBackdrop } from '@gorhom/bottom-sheet';
import { Portal } from '@gorhom/portal';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { XCloseIconSvg } from 'assets/icons';
import axios from 'axios';
import FormProvider, { FormSubmitter } from 'components/hook-form/FormProvider';
import RHFBottomSheetTextArea from 'components/hook-form/RHFBottomsheetTextArea';
import FusionSelectUserField from 'components/inbox/FusionSelectUserField';
import { router } from 'expo-router';
import { FC, RefObject, useEffect, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Keyboard } from 'react-native';
import { Toast } from 'react-native-toast-notifications';
import { XStack, YStack } from 'tamagui';
import {
  AxiosApiResponse,
  AxiosErrorResponse,
} from 'types & schemas/common.types';
import { fusionPerformActionSchema } from 'types & schemas/fusion/fusion.schemas';
import { IFusionActionType } from 'types & schemas/fusion/fusion.types';
import Button from 'ui/button';
import IconButton from 'ui/general/IconButton';
import Typography from 'ui/typography';
import i18n from 'utils/i18n';

type IPropsType = {
  bottomSheetRef: RefObject<BottomSheet>;
  action: IFusionActionType;
  id: string;
  fromUserName: string;
  createdBy?: string;
};
interface IPayload {
  taskNumber: number;
  actionId: string;
  comment: string;
  assigneeEmail: string;
}

type IFormSchema = {
  comments: string;
  assignee: {
    email: string;
    id: string;
  }[];
};

const FusionActionSheet: FC<IPropsType> = ({
  bottomSheetRef,
  action,
  id,
  fromUserName,
  createdBy,
}) => {
  const [t] = useTranslation();
  const queryClient = useQueryClient();

  const formSchema = fusionPerformActionSchema(action?.actionId);

  const defaultValues = useMemo<IFormSchema>(
    () => ({
      comments: '',
      assignee:
        action?.actionId === 'INFO_REQUEST' && createdBy
          ? [
              {
                email: createdBy,
                id: '1',
              },
            ]
          : [],
    }),
    [action?.actionId, createdBy]
  );

  const methods = useForm<IFormSchema>({
    resolver: zodResolver(formSchema),
    defaultValues: defaultValues,
  });

  const { handleSubmit, reset } = methods;

  const { mutate: submitAction, isPending } = useMutation({
    mutationKey: ['oracle-fusion/task/performAction'],
    mutationFn: (body: IPayload) =>
      axios.post(`/v1/oracle-fusion/task/performAction`, body),
    onSuccess: (res: AxiosApiResponse<boolean>) => {
      if (res.data.status) {
        Keyboard.dismiss();
        bottomSheetRef.current?.close();
        queryClient.invalidateQueries({
          queryKey: ['oracle-fusion/task/list'],
        });
        queryClient.refetchQueries({
          queryKey: ['oracle-fusion/task/count'],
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

  useEffect(() => {
    if (action?.actionId === 'INFO_REQUEST' && !!createdBy) {
      reset(defaultValues);
    }
  }, [action?.actionId, createdBy]);

  const onSubmit = async (data: IFormSchema) => {
    submitAction({
      actionId: action?.actionId,
      assigneeEmail:
        action?.actionId === 'REASSIGN' || action?.actionId === 'INFO_REQUEST'
          ? (data?.assignee[0]?.email as string)
          : action?.actionId === 'INFO_SUBMIT'
          ? fromUserName
          : '',
      comment: data?.comments,
      taskNumber: +id,
    });
  };

  return (
    <>
      <Portal>
        <BottomSheet
          keyboardBlurBehavior='restore'
          android_keyboardInputMode='adjustResize'
          handleIndicatorStyle={{ width: 100, backgroundColor: '#E3E3E3' }}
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
          snapPoints={[440]}
          enablePanDownToClose
        >
          <FormProvider methods={methods} onSubmit={handleSubmit(onSubmit)}>
            <YStack f={1} p='$16'>
              <XStack ai='center' jc={'space-between'}>
                <Typography marginStart='$6' size='$14' medium>
                  {action?.actionId === 'REASSIGN'
                    ? t('aderp.assignUser')
                    : t('home.enterRemarks')}
                </Typography>
                <IconButton
                  icon={XCloseIconSvg}
                  onPress={() => {
                    bottomSheetRef.current?.close();
                    Keyboard.dismiss();
                    setTimeout(() => {
                      reset(defaultValues);
                    }, 150);
                  }}
                />
              </XStack>
              {action?.actionId === 'REASSIGN' ||
              action?.actionId === 'INFO_REQUEST' ? (
                <YStack ai='flex-start' mt='$16'>
                  <Typography marginStart='$6' size='$16' medium mb='$8'>
                    {t('aderp.selectUser')}
                  </Typography>
                  <FusionSelectUserField
                    name='assignee'
                    optionWindowTitle={t('aderp.selectUser')}
                  />
                </YStack>
              ) : null}
              <XStack mt='$16' f={1}>
                <RHFBottomSheetTextArea
                  name='comments'
                  textAlign={i18n.language === 'ar' ? 'right' : 'left'}
                  style={{ width: '100%' }}
                  label={t('common.remarks')}
                />
              </XStack>

              <FormSubmitter>
                <Button
                  mb='$16'
                  size='large'
                  isLoading={isPending}
                  disabled={isPending}
                >
                  {action?.title}
                </Button>
              </FormSubmitter>
            </YStack>
          </FormProvider>
        </BottomSheet>
      </Portal>
    </>
  );
};

export default FusionActionSheet;
