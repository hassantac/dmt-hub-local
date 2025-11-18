import { FlashList } from '@shopify/flash-list';
import { useInfiniteQuery } from '@tanstack/react-query';
import axios from 'axios';
import { useFusionCount } from 'hooks/useInboxCounts';
import { Dispatch, FC, SetStateAction } from 'react';
import { useTranslation } from 'react-i18next';
import { RefreshControl } from 'react-native';
import { ScrollView, XStack } from 'tamagui';
import { AxiosApiResponse } from 'types & schemas/common.types';
import CustomSkeleton from 'ui/general/CustomSkeleton';
import EmptyListItem from 'ui/general/EmptyListItem';
import useGlobalState from 'states/global.state';
import { IFusionListType } from 'types & schemas/fusion/fusion.types';
import { defaultPageSize } from 'config';
import { disableAutoTranslatorHeaders } from 'utils/axiosInterceptor.utils';
import FusionItem from './FusionItem';
import { ITAFilterType } from 'types & schemas/inbox/inbox.types';
import useDeepCompareEffect from 'hooks/useDeepCompareEffect';
import { isEmpty, uniqBy } from 'lodash';
import i18n from 'utils/i18n';

interface IPropsType {
  selectedStatus: string;
  setFiltersData: Dispatch<SetStateAction<ITAFilterType[]>>;
}

const FusionTab: FC<IPropsType> = ({ selectedStatus, setFiltersData }) => {
  const [t] = useTranslation();
  const { fusionToken } = useGlobalState();

  const { refetch: refetchCount } = useFusionCount({
    enabled: !!fusionToken,
  });

  const {
    data: { pages: fetchedPages = [] } = {},
    fetchNextPage,
    isLoading,
    hasNextPage,
    isFetchingNextPage,
    refetch,
    isRefetching,
  } = useInfiniteQuery({
    queryKey: ['oracle-fusion/task/list'],
    queryFn: async ({ pageParam }) => {
      const response: AxiosApiResponse<IFusionListType> = await axios.get(
        `/v1/oracle-fusion/task/list?offSet=${
          pageParam * defaultPageSize
        }&maxRows=${defaultPageSize}&lang=${i18n.language ?? 'en'}`,
        disableAutoTranslatorHeaders
      );

      return {
        data: response.data?.result?.taskList,
        filters: response?.data?.result?.filters,
        totalRecords: response?.data?.result?.totalResults,
        pageNumber: pageParam,
      };
    },
    initialPageParam: 0,
    getNextPageParam: (lastPage, allPages) => {
      const totalRecords = lastPage.totalRecords;

      const fetchedRecords = allPages.reduce(
        (total, page) => total + page.data.length,
        0
      );

      if (fetchedRecords >= totalRecords) {
        return undefined;
      }

      if (lastPage?.data?.length < defaultPageSize) {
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
  const dataList = fetchedPages?.map(data => data?.data ?? []).flat();
  const fusionTasks = selectedStatus
    ? dataList?.filter(val => val?.taskDefinationName === selectedStatus)
    : dataList;
  const filtersData = fetchedPages?.map(data => data?.filters ?? []).flat();

  useDeepCompareEffect(() => {
    if (!isEmpty(filtersData) && filtersData?.length > 0) {
      setFiltersData(uniqBy(filtersData, 'value'));
    }
  }, [filtersData]);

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
          data={fusionTasks}
          keyExtractor={_ => _.number?.toString()}
          renderItem={({ item }) => <FusionItem data={item} />}
          estimatedItemSize={73}
          removeClippedSubviews={false}
          onEndReached={loadMore}
          onEndReachedThreshold={0.5}
          ListEmptyComponent={
            <EmptyListItem isLoading={isLoading} title={t('inbox.noFusion')} />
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

export default FusionTab;
