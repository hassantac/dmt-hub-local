import { FlashList } from '@shopify/flash-list';
import { useInfiniteQuery } from '@tanstack/react-query';
import axios from 'axios';
import { defaultPageSize } from 'config';
import { isEmpty, uniqBy } from 'lodash';
import { Dispatch, FC, SetStateAction } from 'react';
import { useTranslation } from 'react-i18next';
import { RefreshControl } from 'react-native';
import { ScrollView, XStack } from 'tamagui';
import { AxiosApiResponse } from 'types & schemas/common.types';
import {
  IDmtInboxResponseType,
  ITAFilterType,
} from 'types & schemas/inbox/inbox.types';
import EmptyListItem from 'ui/general/EmptyListItem';
import { disableAutoTranslatorHeaders } from 'utils/axiosInterceptor.utils';
import DefaultDmtInboxItem from './DefaultDmtInboxItem';
import CustomSkeleton from 'ui/general/CustomSkeleton';
import useDeepCompareEffect from 'hooks/useDeepCompareEffect';
import { useDmtInboxCounts } from 'hooks/useInboxCounts';

interface IPropsType {
  setFiltersData: Dispatch<SetStateAction<ITAFilterType[]>>;
  selectedStatus: string;
}

const MyInboxDmtTab: FC<IPropsType> = ({ setFiltersData, selectedStatus }) => {
  const [t] = useTranslation();

  const { refetch: refetchCount } = useDmtInboxCounts();

  const {
    data: { pages: fetchedPages = [] } = {},
    fetchNextPage,
    isLoading,
    hasNextPage,
    isFetchingNextPage,
    refetch,
    isRefetching,
  } = useInfiniteQuery({
    queryKey: ['dmthub/inbox/list', selectedStatus],
    queryFn: async ({ pageParam }) => {
      const response: AxiosApiResponse<IDmtInboxResponseType> = await axios.get(
        `/v1/dmthub/inbox/list?offSet=${
          pageParam * defaultPageSize
        }&maxRows=10${
          selectedStatus ? `&serviceIdFilter=${selectedStatus}` : ''
        }`,
        disableAutoTranslatorHeaders
      );

      return {
        data: response.data?.result?.inboxList,
        filters: response?.data?.result?.filters,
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

  const inboxListData = fetchedPages?.map(data => data?.data ?? []).flat();
  const inboxFiltersData = fetchedPages
    ?.map(data => data?.filters ?? [])
    .flat();

  useDeepCompareEffect(() => {
    if (!isEmpty(inboxFiltersData) && inboxFiltersData?.length > 0) {
      setFiltersData(uniqBy(inboxFiltersData, 'value'));
    }
  }, [inboxFiltersData]);

  return (
    <>
      {isLoading || isRefetching ? (
        <ScrollView f={1} pt='$15'>
          {[...Array(6)].map((_, index) => (
            <CustomSkeleton
              key={index}
              height={85}
              width='100%'
              borderRadius={12}
            />
          ))}
        </ScrollView>
      ) : (
        <FlashList
          overScrollMode='never'
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={isRefetching}
              onRefresh={() => {
                refetch();
                refetchCount();
              }}
            />
          }
          data={inboxListData}
          keyExtractor={_ =>
            _.hearingId ? _.hearingId?.toString() : _.requestId?.toString()
          }
          renderItem={({ item }) => <DefaultDmtInboxItem inboxData={item} />}
          estimatedItemSize={73}
          removeClippedSubviews={false}
          onEndReached={loadMore}
          onEndReachedThreshold={0.5}
          ListEmptyComponent={
            <EmptyListItem
              isLoading={isLoading}
              title={t('services.noInbox')}
            />
          }
          ListFooterComponent={
            <XStack p='$24' w='100%' ai='center' jc='center'>
              {isFetchingNextPage}
            </XStack>
          }
        />
      )}
    </>
  );
};

export default MyInboxDmtTab;
