import { FlashList } from '@shopify/flash-list';
import { useInfiniteQuery } from '@tanstack/react-query';
import axios from 'axios';
import { useAderpCount } from 'hooks/useInboxCounts';
import { Dispatch, FC, SetStateAction } from 'react';
import { useTranslation } from 'react-i18next';
import { RefreshControl } from 'react-native';
import { ScrollView, XStack } from 'tamagui';
import { AxiosApiResponse } from 'types & schemas/common.types';
import CustomSkeleton from 'ui/general/CustomSkeleton';
import EmptyListItem from 'ui/general/EmptyListItem';
import i18n from 'utils/i18n';
import ADERPItem from './ADERPItem';
import { IADERPDetails } from 'types & schemas/aderp/aderp.types';
import useGlobalState from 'states/global.state';
import { ITAFilterType } from 'types & schemas/inbox/inbox.types';
import useADERPFilters from 'hooks/useADERPFilters';
import useDeepCompareEffect from 'hooks/useDeepCompareEffect';
import { isEmpty, uniqBy } from 'lodash';

interface IPropsType {
  selectedWFType: string;
  setFiltersData: Dispatch<SetStateAction<ITAFilterType[]>>;
}

const ADERPTab: FC<IPropsType> = ({ selectedWFType, setFiltersData }) => {
  const [t] = useTranslation();
  const { user } = useGlobalState();

  const { refetch: refetchCount } = useAderpCount({
    empHrmsId: user?.empHrmsId,
  });
  const { aderpFiltersList } = useADERPFilters();

  useDeepCompareEffect(() => {
    if (!isEmpty(aderpFiltersList) && aderpFiltersList?.length > 0) {
      setFiltersData(uniqBy(aderpFiltersList, 'value'));
    }
  }, [aderpFiltersList]);

  const {
    data: { pages: fetchedPages = [] } = {},
    fetchNextPage,
    isLoading,
    hasNextPage,
    isFetchingNextPage,
    refetch,
    isRefetching,
  } = useInfiniteQuery({
    queryKey: ['aderp/NtfcsList', selectedWFType],
    queryFn: async ({ pageParam }) => {
      const response: AxiosApiResponse<IADERPDetails[]> = await axios.post(
        `/v1/aderp/getNtfcsList`,
        {
          sessionLang: i18n.language === 'en' ? 'US' : 'AR',
          pageSize: 10,
          pageIndex: pageParam.toString(),
          empHrmsId: user?.empHrmsId,
          wfType: selectedWFType,
        }
      );

      return {
        data: response.data?.result,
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
  const ntfcsListData = fetchedPages?.map(data => data?.data ?? []).flat();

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
          data={ntfcsListData}
          keyExtractor={(_, idx) =>
            (_.notificationId + _.itemKey + idx)?.toString()
          }
          renderItem={({ item }) => <ADERPItem aderpData={item} />}
          estimatedItemSize={73}
          removeClippedSubviews={false}
          onEndReached={loadMore}
          onEndReachedThreshold={0.5}
          ListEmptyComponent={
            <EmptyListItem
              isLoading={isLoading}
              title={t('services.noADERP')}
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

export default ADERPTab;
