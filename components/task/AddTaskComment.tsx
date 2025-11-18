import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { SendIconSvg } from 'assets/icons';
import axios from 'axios';
import FormProvider, { FormSubmitter } from 'components/hook-form/FormProvider';
import RHFTextfield from 'components/hook-form/RHFTextfield';
import { FC, RefObject } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Keyboard, ScrollView } from 'react-native';
import { Toast } from 'react-native-toast-notifications';
import { XStack, YStack } from 'tamagui';
import {
  AxiosApiResponse,
  AxiosErrorResponse,
} from 'types & schemas/common.types';
import { taskCommentSchema } from 'types & schemas/task/task.schemas';
import {
  ITaskCommentApiType,
  ITaskCommentFormType,
} from 'types & schemas/task/task.types';
import DefaultSpinner from 'ui/spinner/DefaultSpinner';

interface IPropsType {
  taskId: number;
  scrollRef?: RefObject<ScrollView>;
}

const defaultValues = {
  comment: '',
};

const AddTaskComment: FC<IPropsType> = ({ taskId, scrollRef }) => {
  const queryClient = useQueryClient();
  const [t] = useTranslation();

  const methods = useForm<ITaskCommentFormType>({
    resolver: zodResolver(taskCommentSchema),
    defaultValues,
  });

  const { handleSubmit, reset } = methods;

  const { mutate: addComment, isPending: isLoading } = useMutation({
    mutationKey: ['taskManagement/comments/save'],
    mutationFn: (body: ITaskCommentApiType) =>
      axios.post(`/v1/taskManagement/comments/save`, body),
    onSuccess: (res: AxiosApiResponse<unknown>) => {
      if (res.data.status) {
        Toast.show(t('toast.commentAdded'), {
          type: 'success',
        });
        queryClient.invalidateQueries({
          queryKey: ['taskManagement/comments/list', taskId],
        });
        reset(defaultValues);
        setTimeout(() => {
          if (scrollRef?.current) {
            (scrollRef.current as any).scrollToEnd({ animated: true });
          }
        }, 550);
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

  const onSubmit = async (data: ITaskCommentFormType) => {
    addComment({
      comment: data.comment,
      taskId: taskId,
    });
    Keyboard.dismiss();
  };

  return (
    <FormProvider
      methods={methods}
      onSubmit={handleSubmit(onSubmit)}
      formProps={{ flexGrow: 0 }}
    >
      <XStack
        mt='$4'
        px='$16'
        $platform-android={{
          pb: '$8',
        }}
      >
        <RHFTextfield
          name='comment'
          placeholder={t('home.addComment')}
          EndIconContainerProps={{
            width: '$70',
          }}
          endIcon={
            <FormSubmitter>
              <YStack
                marginStart='$8'
                jc='center'
                ai='center'
                bg='$primary'
                br='$9'
                w='$45'
                h='$36'
                disabled={isLoading}
              >
                {isLoading ? <DefaultSpinner color='#fff' /> : <SendIconSvg />}
              </YStack>
            </FormSubmitter>
          }
        />
      </XStack>
    </FormProvider>
  );
};

export default AddTaskComment;
