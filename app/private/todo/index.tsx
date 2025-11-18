import BottomSheet from '@gorhom/bottom-sheet';
import { zodResolver } from '@hookform/resolvers/zod';
import { FlashList } from '@shopify/flash-list';
import { useInfiniteQuery, useMutation } from '@tanstack/react-query';
import { SendIconSvg } from 'assets/icons';
import axios from 'axios';
import { AnimatedYStack } from 'components/AnimatedUIElements';
import FormProvider, { FormSubmitter } from 'components/hook-form/FormProvider';
import RHFTextfield from 'components/hook-form/RHFTextfield';
import EditTodoSheet from 'components/todo/EditTodoSheet';
import SingleTodoItem from 'components/todo/SingleTodoItem';
import ToDoFilters from 'components/todo/ToDoFilters';
import { defaultPageSize } from 'config';
import { useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Keyboard, Platform, RefreshControl } from 'react-native';
import { useAnimatedKeyboard, useAnimatedStyle } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Toast } from 'react-native-toast-notifications';
import { XStack, YStack } from 'tamagui';
import {
  AxiosApiResponse,
  AxiosErrorResponse,
} from 'types & schemas/common.types';
import { todoFormSchema } from 'types & schemas/todo/todo.schemas';
import {
  ITodoFormType,
  IToDoListType,
  ITodoSaveApiType,
} from 'types & schemas/todo/todo.types';
import EmptyListItem from 'ui/general/EmptyListItem';
import PrimaryHeader from 'ui/general/PrimaryHeader';
import CustomSkeleton from 'ui/general/CustomSkeleton';
import DefaultSpinner from 'ui/spinner/DefaultSpinner';

const defaultValues = {
  description: '',
};

const Todo = () => {
  const [t] = useTranslation();
  const keyboard = useAnimatedKeyboard();
  const { top, bottom } = useSafeAreaInsets();
  const bottomSheetRef = useRef<BottomSheet>(null);

  const methods = useForm<ITodoFormType>({
    resolver: zodResolver(todoFormSchema),
    defaultValues,
  });

  const { handleSubmit, reset } = methods;

  const [editId, setEditId] = useState<number | null>(null);
  const [selectedStatus, setSelectedStatus] = useState('1');

  const {
    data: { pages: fetchedPages = [] } = {},
    fetchNextPage,
    isLoading,
    hasNextPage,
    isFetchingNextPage,
    refetch,
    isRefetching,
  } = useInfiniteQuery({
    queryKey: ['user-todo-list/list', selectedStatus],
    queryFn: async ({ pageParam }) => {
      const response: AxiosApiResponse<IToDoListType> = await axios.get(
        `/v1/user-todo-list/list?offSet=${
          pageParam * defaultPageSize
        }&maxRows=10${selectedStatus ? `&status=${selectedStatus}` : ''}`
      );

      return {
        data: response.data?.result?.userToDoList,
        pageNumber: pageParam,
      };
    },
    initialPageParam: 0,
    getNextPageParam: lastPage => {
      if (lastPage?.data?.length < 10) {
        return undefined;
      }

      return lastPage?.pageNumber + 1;
    },
  });

  const loadMore = () => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  };

  const todoListData = fetchedPages?.map(data => data?.data ?? []).flat();

  const { mutate: addTodo, isPending: addLoading } = useMutation({
    mutationKey: ['user-todo-list/save'],
    mutationFn: (body: ITodoSaveApiType) =>
      axios.post('/v1/user-todo-list/save', body),
    onSuccess: (res: AxiosApiResponse<unknown>) => {
      if (res.data.status) {
        reset(defaultValues);
        refetch();
      }
    },
    onError: (err: AxiosErrorResponse) => {
      console.log('error-->', err?.response?.data?.error.message_Ar);
    },
  });

  const { mutate: updateTodoStatus, isPending: updateStatusLoading } =
    useMutation({
      mutationKey: ['user-todo-list/update'],
      mutationFn: (body: Omit<ITodoSaveApiType, 'Description'>) =>
        axios.post(
          `/v1/user-todo-list/update?id=${body?.Id}&status=${body.Status}`
        ),
      onSuccess: (res: AxiosApiResponse<unknown>) => {
        if (res.data.status) {
          setEditId(null);
          refetch();
          reset(defaultValues);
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

  const onSubmit = async (data: ITodoFormType) => {
    if (editId) {
      return;
    } else {
      const body: ITodoSaveApiType = {
        Status: 1,
        Description: data.description,
      };
      addTodo(body);
    }
    Keyboard.dismiss();
  };

  const animatedStyles = useAnimatedStyle(() => {
    return {
      paddingBottom: Boolean(keyboard.height.value > bottom)
        ? Platform.OS === 'ios'
          ? keyboard.height.value + 8
          : keyboard.height.value
        : bottom,
    };
  }, []);

  return (
    <AnimatedYStack style={animatedStyles} f={1} pt={top} bg='white'>
      <PrimaryHeader
        hasBackBtn
        title={t('home.toDoList')}
        hasRightAction
        rightAction={
          <ToDoFilters
            selectedStatus={selectedStatus}
            setSelectedStatus={setSelectedStatus}
          />
        }
      />

      <YStack flexGrow={1} px='$16' py='$8'>
        {isRefetching || isLoading ? (
          <>
            <YStack>
              {[...Array(6)].map((_, index) => (
                <CustomSkeleton
                  key={index}
                  height={84}
                  width='100%'
                  borderRadius={12}
                />
              ))}
            </YStack>
          </>
        ) : (
          <FlashList
            refreshControl={
              <RefreshControl refreshing={isRefetching} onRefresh={refetch} />
            }
            showsVerticalScrollIndicator={false}
            extraData={{
              editId,
            }}
            data={todoListData}
            keyExtractor={_ => _.id?.toString()}
            renderItem={({ item }) => (
              <SingleTodoItem
                task={item}
                isLoading={editId === item.id && updateStatusLoading}
                onPressEdit={() => {
                  setEditId(item.id);
                  bottomSheetRef.current?.expand();
                }}
                onPressDelete={() => {
                  setEditId(item.id);
                  updateTodoStatus({
                    Id: item.id,
                    Status: 0,
                  });
                }}
                onChangeStatus={() => {
                  setEditId(item.id);
                  updateTodoStatus({
                    Id: item.id,
                    Status: item.status === 1 ? 2 : 1,
                  });
                }}
                ContainerProps={{ zi: '$0' }}
              />
            )}
            estimatedItemSize={55}
            removeClippedSubviews={false}
            onEndReached={loadMore}
            onEndReachedThreshold={0.5}
            ListEmptyComponent={
              <EmptyListItem
                isLoading={isLoading}
                title={`${t('home.noToDoList')}`}
              />
            }
            ListFooterComponent={
              <XStack p='$24' w='100%' ai='center' jc='center'>
                {isFetchingNextPage && <DefaultSpinner />}
              </XStack>
            }
          />
        )}
      </YStack>
      <FormProvider
        formProps={{ flexGrow: 0 }}
        methods={methods}
        onSubmit={handleSubmit(onSubmit)}
      >
        <XStack
          mt='$4'
          px='$16'
          $platform-android={{
            pb: '$8',
          }}
        >
          <RHFTextfield
            name='description'
            placeholder={t('home.addAToDo')}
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
                  disabled={addLoading}
                >
                  {addLoading ? (
                    <DefaultSpinner color='#fff' />
                  ) : (
                    <SendIconSvg />
                  )}
                </YStack>
              </FormSubmitter>
            }
          />
        </XStack>
      </FormProvider>
      <EditTodoSheet
        bottomSheetRef={bottomSheetRef}
        dataList={todoListData}
        idToEdit={editId}
        onSuccess={() => {
          setEditId(null);
          refetch();
        }}
        onCancel={() => {
          setEditId(null);
        }}
      />
    </AnimatedYStack>
  );
};

export default Todo;
