import { FlashList } from '@shopify/flash-list';
import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { SearchIconSVG } from 'assets/icons';
import axios from 'axios';
import DiscountCard from 'components/discount/DiscountCard';
import { defaultPageSize } from 'config';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import useDebounce from 'react-use/lib/useDebounce';
import { XStack, YStack } from 'tamagui';
import { AxiosApiResponse } from 'types & schemas/common.types';
import { ICategoriesType, IDiscountType } from 'types & schemas/discount.types';
import TextField from 'ui/forms/TextField';
import EmptyListItem from 'ui/general/EmptyListItem';
import PrimaryHeader from 'ui/general/PrimaryHeader';
import DefaultSpinner from 'ui/spinner/DefaultSpinner';
import Typography from 'ui/typography';
import { switchKeysBasedOnLanguage } from 'utils/translation.utils';

const Discount = () => {
  const { top } = useSafeAreaInsets();

  const [active, setActive] = useState<number | null>(0);
  const [search, setSearch] = useState('');
  const [searchApi, setSearchApi] = useState('');
  const [t] = useTranslation();

  const { data: categoriesList = [] } = useQuery({
    queryKey: ['discount/fetchCategories'],
    queryFn: async () => axios.get(`/v1/discounts/fetchCategories`),
    select: (res: AxiosApiResponse<ICategoriesType[]>) => res?.data?.result,
  });

  const {
    data: { pages: fetchedPages = [] } = {},
    fetchNextPage,
    isLoading,
    hasNextPage,
    isFetchingNextPage,
  } = useInfiniteQuery({
    queryKey: ['discount/searchBy', active, searchApi],
    queryFn: async ({ pageParam = 0 }) => {
      const response: AxiosApiResponse<IDiscountType[]> = await axios.get(
        `/v1/discounts/searchBy?offSet=${
          pageParam * defaultPageSize
        }&maxRows=${defaultPageSize}&company=${searchApi}${
          active ? `&categories=${active}` : ''
        }`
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
    enabled: !!searchApi,
  });

  const loadMore = () => {
    if (hasNextPage && !isFetchingNextPage && !active) {
      fetchNextPage();
    }
  };

  const discountsListData = fetchedPages?.map(data => data?.data ?? []).flat();

  useDebounce(
    () => {
      setSearchApi(search);
    },
    600,
    [search]
  );

  return (
    <YStack f={1} pt={top} bg='white' minHeight='$100' minWidth='$2'>
      <PrimaryHeader hasBackBtn title={t('home.search')} />
      <XStack px='$16'>
        <TextField
          startIcon={<SearchIconSVG />}
          value={search}
          onChangeText={setSearch}
          ContainerProps={{ mb: '$16' }}
        />
      </XStack>
      <YStack flexGrow={1}>
        <FlashList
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
          estimatedItemSize={36}
        />
        <YStack f={1} p='$16'>
          <FlashList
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
        </YStack>
      </YStack>
    </YStack>
  );
};

export default Discount;
