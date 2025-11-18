import { FlashList } from '@shopify/flash-list';
import { useInfiniteQuery } from '@tanstack/react-query';
import axios from 'axios';
import { defaultPageSize } from 'config';
import { useTranslation } from 'react-i18next';
import { RefreshControl } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { XStack, YStack } from 'tamagui';
import { AxiosApiResponse } from 'types & schemas/common.types';
import EmptyListItem from 'ui/general/EmptyListItem';
import PrimaryHeader from 'ui/general/PrimaryHeader';
import CustomSkeleton from 'ui/general/CustomSkeleton';
import DefaultSpinner from 'ui/spinner/DefaultSpinner';
import { times } from 'lodash';
import { ILeaveRequestResultType } from 'types & schemas/leaveRequests/leaveRequests.types';
import LeaveRequestItem from 'components/services/LeaveRequestItem';
import i18n from 'utils/i18n';

const MyLeaveRequests = () => {
  const { top } = useSafeAreaInsets();
  const [t] = useTranslation();

  const {
    data: { pages: fetchedPages = [] } = {},
    refetch,
    fetchNextPage,
    isLoading,
    hasNextPage,
    isFetchingNextPage,
    isRefetching,
  } = useInfiniteQuery({
    queryKey: ['oracle-fusion/absence/history'],
    queryFn: async ({ pageParam = 0 }) => {
      const response: AxiosApiResponse<ILeaveRequestResultType> =
        await axios.get(
          `/v1/oracle-fusion/absence/history?offSet=${
            pageParam * defaultPageSize
          }&maxRows=${defaultPageSize}&lang=${i18n?.language ?? 'en'}`
        );
      return { data: response.data.result, pageNumber: pageParam };
    },
    getNextPageParam: lastPage => {
      if (!lastPage?.data?.hasMore) {
        return undefined;
      }
      return lastPage?.pageNumber + 1;
    },
    initialPageParam: 0,
  });

  const loadMore = () => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  };

  const listData = fetchedPages
    ?.map(data => data?.data?.leaveHistory ?? [])
    .flat();

  return (
    <YStack f={1} p='$16' pt={top} bg='white' minHeight='$100' minWidth='$2'>
      <PrimaryHeader hasBackBtn title={t('services.myRequests')} />
      <YStack f={1}>
        {isLoading ? (
          <YStack gap='$10'>
            {times(4).map(val => (
              <CustomSkeleton
                key={val}
                height={64}
                width='100%'
                borderRadius={12}
                marginBottom={0}
              />
            ))}
          </YStack>
        ) : (
          <FlashList
            refreshControl={
              <RefreshControl refreshing={isRefetching} onRefresh={refetch} />
            }
            showsVerticalScrollIndicator={false}
            data={listData}
            keyExtractor={(item, idx) => `${item.typeId?.toString()}-${idx}`}
            renderItem={({ item }) => <LeaveRequestItem leaveDetail={item} />}
            estimatedItemSize={154}
            onEndReached={loadMore}
            onEndReachedThreshold={0.5}
            ListEmptyComponent={
              <EmptyListItem
                isLoading={isLoading}
                title={t('services.noRequests')}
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
    </YStack>
  );
};

export default MyLeaveRequests;
