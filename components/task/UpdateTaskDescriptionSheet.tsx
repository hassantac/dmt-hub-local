import { XStack, YStack } from 'tamagui';
import BottomSheet, { BottomSheetBackdrop } from '@gorhom/bottom-sheet';
import { FC, RefObject, useEffect } from 'react';
import { AddNewTaskIconSVG } from 'assets/icons';
import Typography from 'ui/typography';
import Button from 'ui/button';
import { Keyboard } from 'react-native';
import { Portal } from '@gorhom/portal';
import { useMutation } from '@tanstack/react-query';
import axios from 'axios';
import {
  AxiosApiResponse,
  AxiosErrorResponse,
} from 'types & schemas/common.types';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import FormProvider, { FormSubmitter } from 'components/hook-form/FormProvider';
import RHFBottomSheetTextArea from 'components/hook-form/RHFBottomsheetTextArea';
import { useTranslation } from 'react-i18next';
import {
  IEditTaskDescriptionFormType,
  IUpdateTask,
} from 'types & schemas/task/task.types';
import { editTaskDescriptionSchema } from 'types & schemas/task/task.schemas';
import { Toast } from 'react-native-toast-notifications';

type IPropsType = {
  taskId: number;
  description;
  onCancel: VoidFunction;
  onSuccess: VoidFunction;
  bottomSheetRef: RefObject<BottomSheet>;
};

const defaultValues = {
  description: '',
};

const UpdateTaskDescriptionSheet: FC<IPropsType> = ({
  taskId,
  description,
  bottomSheetRef,
  onSuccess,
  onCancel,
}) => {
  const [t] = useTranslation();
  const methods = useForm<IEditTaskDescriptionFormType>({
    resolver: zodResolver(editTaskDescriptionSchema),
    defaultValues,
  });

  const { handleSubmit, reset } = methods;

  useEffect(() => {
    if (description) {
      reset({
        description: description,
      });
    } else {
      reset(defaultValues);
    }
  }, [description]);

  const { mutate: updateTask, isPending: updateLoading } = useMutation({
    mutationKey: ['taskManagement/task/update'],
    mutationFn: (body: IUpdateTask) =>
      axios.post(`/v1/taskManagement/task/update`, body),
    onSuccess: (res: AxiosApiResponse<unknown>) => {
      if (res.data.status) {
        Toast.show(t('toast.taskUpdatedSuccessfully'), { type: 'success' });
        onSuccess();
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

  const onSubmit = async (data: IEditTaskDescriptionFormType) => {
    if (description === data?.description) {
      onCancel();
    } else {
      updateTask({
        description: data?.description,
        taskId: taskId,
        activityType: 16,
      });
    }
    Keyboard.dismiss();
  };

  return (
    <>
      <Portal>
        <BottomSheet
          onChange={idx => {
            if (idx < 0) {
              onCancel();
            }
          }}
          keyboardBlurBehavior='restore'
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
          snapPoints={[300]}
          enablePanDownToClose
        >
          <FormProvider
            formProps={{ flexGrow: 1 }}
            methods={methods}
            onSubmit={handleSubmit(onSubmit)}
          >
            <YStack f={1} p='$16'>
              <XStack ai='center'>
                <AddNewTaskIconSVG />
                <Typography marginStart='$6' size='$14' medium>
                  {t('home.editTaskDescription')}
                </Typography>
              </XStack>

              <XStack mt='$16' mb='$20'>
                <RHFBottomSheetTextArea
                  name='description'
                  style={{ width: '100%' }}
                  placeholder={t('home.writeHere')}
                />
              </XStack>
              <FormSubmitter>
                <Button mb='$16' size='large' isLoading={updateLoading}>
                  {t('profile.save')}
                </Button>
              </FormSubmitter>
            </YStack>
          </FormProvider>
        </BottomSheet>
      </Portal>
    </>
  );
};

export default UpdateTaskDescriptionSheet;
