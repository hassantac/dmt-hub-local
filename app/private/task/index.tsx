import { FlashList } from '@shopify/flash-list';
import { useInfiniteQuery } from '@tanstack/react-query';
import { CrossWhiteSmIconSvg } from 'assets/icons';
import axios from 'axios';
import SingleTask from 'components/task/SingleTask';
import TaskStatusFilter from 'components/task/TaskStatusFilter';
import TasksWidget from 'components/widgets/TasksWidget';
import { defaultPageSize } from 'config';
import { router, useLocalSearchParams } from 'expo-router';
import useTaskFilters from 'hooks/useTaskFilters';
import useTaskStatuses from 'hooks/useTaskStatuses';
import { find } from 'lodash';
import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { RefreshControl } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { XStack, YStack } from 'tamagui';
import { AxiosApiResponse } from 'types & schemas/common.types';
import {
  ITasksResponseType,
  ITaskWidgetType,
} from 'types & schemas/task/task.types';
import EmptyListItem from 'ui/general/EmptyListItem';
import PrimaryHeader from 'ui/general/PrimaryHeader';
import Typography from 'ui/typography';
import CustomSkeleton from 'ui/general/CustomSkeleton';
import DefaultSpinner from 'ui/spinner/DefaultSpinner';
import BottomSheet from '@gorhom/bottom-sheet';
import AddNewTaskSheet from 'components/task/AddNewTaskSheet';

const Home = () => {
  const { top } = useSafeAreaInsets();
  const bottomSheetRef = useRef<BottomSheet>(null);
  const { filtersList, isLoading: filterLoading } = useTaskFilters();
  const { statusList } = useTaskStatuses();
  const { filter, widgetType = 'GeneralTask' } = useLocalSearchParams<{
    filter?: string;
    widgetType?: ITaskWidgetType;
  }>();
  const [selectedStatus, setSelectedStatus] = useState('');

  const [t] = useTranslation();

  const {
    data: { pages: fetchedPages = [] } = {},
    fetchNextPage,
    isLoading,
    hasNextPage,
    isFetchingNextPage,
    refetch,
    isRefetching,
  } = useInfiniteQuery({
    queryKey: [
      'taskManagement/task/search',
      filter,
      selectedStatus,
      widgetType,
    ],
    queryFn: async ({ pageParam }) => {
      const response: AxiosApiResponse<ITasksResponseType> = await axios.get(
        `/v1/taskManagement/task/search?filter=${filter}&widgetType=${widgetType}&offSet=${
          pageParam * defaultPageSize
        }&maxRows=10${selectedStatus ? `&status=${selectedStatus}` : ''}`
      );

      return {
        data: response.data?.result?.taskManagementList,
        pageNumber: pageParam,
      };
    },
    enabled: !!filter,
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

  const tasksList = fetchedPages?.map(data => data?.data ?? []).flat();

  return (
    <YStack f={1} pt={top} bg='white'>
      <YStack bg='white' pb='$16'>
        <PrimaryHeader
          hasBackBtn
          title={`${
            widgetType === 'US'
              ? `${t('task.underSecretaryDirection')}`
              : widgetType === 'PPC'
              ? `${t('task.taskManagementPPC')}`
              : `${t('home.myTask')}`
          }`}
          hasRightAction
          rightAction={
            <TaskStatusFilter
              selectedStatus={selectedStatus}
              setSelectedStatus={setSelectedStatus}
            />
          }
          zi='$3'
        />
        {isLoading ? (
          <XStack px='$16' mb='$8' gap='$10'>
            <CustomSkeleton height={95} width='33.3%' borderRadius={10} />
            <CustomSkeleton height={95} width='33.3%' borderRadius={10} />
            <CustomSkeleton height={95} width='33.3%' borderRadius={10} />
          </XStack>
        ) : (
          <TasksWidget
            widgetType={widgetType}
            setWidgetType={() => {}}
            bottomSheetRef={bottomSheetRef}
            renderOn='tasks'
            ContainerProps={{ mb: '$24', px: '$16' }}
            resetFunc={() => {
              if (!!selectedStatus) {
                setSelectedStatus('');
              }
            }}
          />
        )}

        {!!selectedStatus && (
          <>
            {isLoading || isRefetching ? (
              <XStack px='$16' gap='$10'>
                <CustomSkeleton height={36} width='10%' borderRadius={12} />
                <CustomSkeleton height={36} width='25%' borderRadius={12} />
                <CustomSkeleton height={36} width='25%' borderRadius={12} />
                <CustomSkeleton height={36} width='15%' borderRadius={12} />
              </XStack>
            ) : (
              <XStack ai='center' jc='flex-start' px='$16'>
                <XStack ai='center' bg='$primary' px='$8' py='$5' br='$2'>
                  <Typography size='$14' col='white'>
                    {find(statusList, { value: selectedStatus })?.label}
                  </Typography>
                  <XStack
                    paddingStart='$10'
                    onPress={() => setSelectedStatus('')}
                  >
                    <CrossWhiteSmIconSvg />
                  </XStack>
                </XStack>
              </XStack>
            )}
          </>
        )}
        {isLoading || isRefetching ? (
          <YStack px='$16' mt='$15'>
            <CustomSkeleton
              height={36}
              width='100%'
              borderRadius={10}
              marginBottom={0}
            />
          </YStack>
        ) : (
          <Typography px='$16' mt='$24' semiBold size='$18'>
            {find(filtersList, { value: filter })?.label}
          </Typography>
        )}
      </YStack>
      {isLoading || isRefetching ? (
        <YStack px='$16' mt='$15'>
          {[...Array(3)].map((_, index) => (
            <CustomSkeleton
              key={index}
              height={195}
              width='100%'
              borderRadius={12}
            />
          ))}
        </YStack>
      ) : (
        <FlashList
          refreshControl={
            <RefreshControl refreshing={isRefetching} onRefresh={refetch} />
          }
          overScrollMode='never'
          showsVerticalScrollIndicator={false}
          data={tasksList}
          keyExtractor={item => item.taskId}
          estimatedItemSize={165}
          renderItem={({ item }) => (
            <SingleTask
              task={item}
              onPress={() =>
                router.navigate(`/private/task/task-detail/${item.taskId}`)
              }
            />
          )}
          ListEmptyComponent={
            <EmptyListItem
              isLoading={isLoading || filterLoading}
              title={t('home.noTaskAvailable')}
            />
          }
          removeClippedSubviews={false}
          onEndReached={loadMore}
          onEndReachedThreshold={0.5}
          ListFooterComponent={
            <XStack p='$24' w='100%' ai='center' jc='center'>
              {isFetchingNextPage && <DefaultSpinner />}
            </XStack>
          }
        />
      )}
      <AddNewTaskSheet
        bottomSheetRef={bottomSheetRef}
        widgetType={widgetType}
      />
    </YStack>
  );
};

export default Home;
