import { FlashList } from '@shopify/flash-list';
import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { SearchIconSVG } from 'assets/icons';
import axios from 'axios';
import DiscountCard from 'components/discount/DiscountCard';
import { defaultPageSize } from 'config';
import { router } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { RefreshControl } from 'react-native';
import { FlatList } from 'react-native-gesture-handler';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { XStack, YStack } from 'tamagui';
import { AxiosApiResponse } from 'types & schemas/common.types';
import { ICategoriesType, IDiscountType } from 'types & schemas/discount.types';
import EmptyListItem from 'ui/general/EmptyListItem';
import PrimaryHeader from 'ui/general/PrimaryHeader';
import Typography from 'ui/typography';
import { switchKeysBasedOnLanguage } from 'utils/translation.utils';
import CustomSkeleton from 'ui/general/CustomSkeleton';
import DefaultSpinner from 'ui/spinner/DefaultSpinner';

const Discount = () => {
  const { top } = useSafeAreaInsets();
  const [t] = useTranslation();

  const [active, setActive] = useState<number | null>(0);

  const { data: categoriesList = [] } = useQuery({
    queryKey: ['discount/fetchCategories'],
    queryFn: async () => axios.get(`/v1/discounts/fetchCategories`),
    select: (res: AxiosApiResponse<ICategoriesType[]>) => res?.data?.result,
  });

  const {
    data: { pages: fetchedPages = [] } = {},
    refetch,
    fetchNextPage,
    isLoading,
    hasNextPage,
    isFetchingNextPage,
    isRefetching,
  } = useInfiniteQuery({
    queryKey: ['discount/searchBy', active],
    queryFn: async ({ pageParam = 0 }) => {
      const response: AxiosApiResponse<IDiscountType[]> = await axios.get(
        `/v1/discounts/searchBy?offSet=${
          pageParam * defaultPageSize
        }&maxRows=${defaultPageSize}${active ? `&categories=${active}` : ''}`
      );
      return { data: response.data.result, pageNumber: pageParam };
    },
    getNextPageParam: lastPage => {
      if (lastPage?.data?.length < 10) {
        return undefined;
      }
      return lastPage?.pageNumber + 1;
    },
    initialPageParam: 0,
  });

  const loadMore = () => {
    if (hasNextPage && !isFetchingNextPage && !active) {
      fetchNextPage();
    }
  };

  const discountsListData = fetchedPages?.map(data => data?.data ?? []).flat();
  return (
    <YStack f={1} pt={top} bg='white' minHeight='$100' minWidth='$2'>
      <PrimaryHeader
        hasBackBtn
        title={t('home.offers')}
        hasRightBtn
        rightBtnIcon={SearchIconSVG}
        onPressRightBtn={() => router.navigate('/private/discount/search')}
      />

      <YStack f={1}>
        {isLoading ? (
          <XStack px='$16' gap='$10'>
            <CustomSkeleton
              height={36}
              width='10%'
              borderRadius={12}
              marginBottom={0}
            />
            <CustomSkeleton
              height={36}
              width='25%'
              borderRadius={12}
              marginBottom={0}
            />
            <CustomSkeleton
              height={36}
              width='25%'
              borderRadius={12}
              marginBottom={0}
            />
            <CustomSkeleton
              height={36}
              width='15%'
              borderRadius={12}
              marginBottom={0}
            />
          </XStack>
        ) : (
          <YStack>
            <FlatList
              contentContainerStyle={{
                alignSelf: 'flex-start',
              }}
              horizontal
              showsHorizontalScrollIndicator={false}
              extraData={active}
              data={[
                switchKeysBasedOnLanguage({
                  id: 0,
                  nameEn: 'All',
                  nameAr: 'الجميع',
                }),
                ...categoriesList,
              ]}
              keyExtractor={item => item.id.toString()}
              renderItem={({ item, index }) => (
                <XStack
                  alignSelf='flex-start'
                  px='$14'
                  py='$8'
                  bg={item.id === active ? '$primary' : '#F8F8F8'}
                  br='$3'
                  marginStart={index === 0 ? '$16' : '$0'}
                  marginEnd='$6'
                  onPress={() => setActive(item.id)}
                >
                  <Typography
                    size='$14'
                    medium={item.id === active}
                    col={item.id === active ? 'white' : 'black'}
                  >
                    {item?.nameEn}
                  </Typography>
                </XStack>
              )}
            />
          </YStack>
        )}
        <YStack f={1} p='$16'>
          {isLoading || isRefetching ? (
            <YStack>
              <CustomSkeleton height={150} width='100%' borderRadius={12} />
              <CustomSkeleton height={150} width='100%' borderRadius={12} />
              <CustomSkeleton height={150} width='100%' borderRadius={12} />
              <CustomSkeleton height={150} width='100%' borderRadius={12} />
            </YStack>
          ) : (
            <FlashList
              refreshControl={
                <RefreshControl refreshing={isRefetching} onRefresh={refetch} />
              }
              extraData={active}
              showsVerticalScrollIndicator={false}
              data={discountsListData}
              keyExtractor={item => item.id?.toString()}
              renderItem={({ item }) => <DiscountCard discountDetails={item} />}
              estimatedItemSize={154}
              onEndReached={loadMore}
              onEndReachedThreshold={0.5}
              ListEmptyComponent={
                <EmptyListItem
                  isLoading={isLoading}
                  title={t('home.noDiscounts')}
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
    </YStack>
  );
};

export default Discount;
