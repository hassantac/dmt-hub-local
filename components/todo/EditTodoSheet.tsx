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
import {
  ITodoFormType,
  ITodoSaveApiType,
  IUserTodo,
} from 'types & schemas/todo/todo.types';
import { zodResolver } from '@hookform/resolvers/zod';
import { todoFormSchema } from 'types & schemas/todo/todo.schemas';
import { find } from 'lodash';
import FormProvider, { FormSubmitter } from 'components/hook-form/FormProvider';
import RHFBottomSheetTextArea from 'components/hook-form/RHFBottomsheetTextArea';
import { useTranslation } from 'react-i18next';

type IPropsType = {
  dataList: IUserTodo[];
  idToEdit?: number | null;
  onCancel: VoidFunction;
  onSuccess: VoidFunction;
  bottomSheetRef: RefObject<BottomSheet>;
};

const defaultValues = {
  description: '',
};

const EditTodoSheet: FC<IPropsType> = ({
  dataList,
  idToEdit,
  bottomSheetRef,
  onSuccess,
  onCancel,
}) => {
  const methods = useForm<ITodoFormType>({
    resolver: zodResolver(todoFormSchema),
    defaultValues,
  });

  const { handleSubmit, reset } = methods;

  useEffect(() => {
    if (idToEdit) {
      const editData = find(dataList, { id: idToEdit });
      reset({
        description: editData?.description,
      });
    } else {
      reset(defaultValues);
    }
  }, [idToEdit]);

  const { mutate: updateTodo, isPending: updateLoading } = useMutation({
    mutationKey: ['user-todo-list/save'],
    mutationFn: (body: ITodoSaveApiType) =>
      axios.post(`/v1/user-todo-list/save`, body),
    onSuccess: (res: AxiosApiResponse<unknown>) => {
      if (res.data.status) {
        onSuccess();
        bottomSheetRef.current?.close();
        reset(defaultValues);
      }
    },
    onError: (err: AxiosErrorResponse) => {
      console.log('error-->', err?.response?.data?.error.message_Ar);
    },
  });

  const onSubmit = async (data: ITodoFormType) => {
    if (idToEdit) {
      const editData = find(dataList, { id: idToEdit });
      const body: ITodoSaveApiType = {
        Id: editData?.id,
        Status: editData?.status,
        Description: data.description,
      };
      updateTodo(body);
    }
    Keyboard.dismiss();
  };

  const [t] = useTranslation();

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
                  {t('home.editTodo')}
                </Typography>
              </XStack>

              <XStack mt='$16' mb='$20'>
                <RHFBottomSheetTextArea
                  name='description'
                  style={{ width: '100%' }}
                  placeholder={t('home.addAToDo')}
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

export default EditTodoSheet;
