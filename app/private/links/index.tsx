import { FlashList } from '@shopify/flash-list';
import { useInfiniteQuery } from '@tanstack/react-query';
import axios from 'axios';
import SingleLinkItem from 'components/links/SingleLinkItem';
import { defaultPageSize } from 'config';
import { useTranslation } from 'react-i18next';
import { RefreshControl } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { XStack, YStack } from 'tamagui';
import { AxiosApiResponse } from 'types & schemas/common.types';
import { ILinksListType } from 'types & schemas/links.types';
import EmptyListItem from 'ui/general/EmptyListItem';
import PrimaryHeader from 'ui/general/PrimaryHeader';
import { disableAutoTranslatorHeaders } from 'utils/axiosInterceptor.utils';
import CustomSkeleton from 'ui/general/CustomSkeleton';
import DefaultSpinner from 'ui/spinner/DefaultSpinner';

const Links = () => {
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
    queryKey: ['links/list'],
    queryFn: async ({ pageParam = 0 }) => {
      const response: AxiosApiResponse<ILinksListType[]> = await axios.get(
        `/v1/links/list?offSet=${
          pageParam * defaultPageSize
        }&maxRows=${defaultPageSize}`,
        disableAutoTranslatorHeaders
      );
      return { data: response.data.result, pageNumber: pageParam };
    },
    getNextPageParam: lastPage => {
      if (lastPage?.data.length < 10) {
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
  const linksData = fetchedPages?.map(data => data?.data ?? []).flat();

  return (
    <>
      <YStack f={1} pt={top} bg='white' minHeight='$100' minWidth='$2'>
        <PrimaryHeader hasBackBtn title={t('home.links')} />
        <YStack flexGrow={1} px='$16' mt='$8' pb='$20'>
          {isLoading || isRefetching ? (
            <YStack>
              {[...Array(8)].map((_, index) => (
                <CustomSkeleton
                  key={index}
                  height={85}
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
              showsVerticalScrollIndicator={false}
              data={linksData}
              keyExtractor={_ => _.id?.toString()}
              renderItem={({ item }) => <SingleLinkItem linkData={item} />}
              onEndReached={loadMore}
              ListFooterComponent={
                <XStack p='$24' w='100%' ai='center' jc='center'>
                  {isFetchingNextPage && <DefaultSpinner />}
                </XStack>
              }
              ListEmptyComponent={
                <EmptyListItem
                  isLoading={isLoading}
                  title={t('home.noLinks')}
                />
              }
            />
          )}
        </YStack>
      </YStack>
    </>
  );
};

export default Links;
