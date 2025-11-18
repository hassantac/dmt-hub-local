import { useInfiniteQuery } from '@tanstack/react-query';
import axios from 'axios';
import { useTranslation } from 'react-i18next';
import { FlatList } from 'react-native-gesture-handler';
import { XStack, YStack } from 'tamagui';
import { AxiosApiResponse } from 'types & schemas/common.types';
import { INewsDetailsType } from 'types & schemas/news.types';
import DefaultNewsCard from 'ui/general/DefaultNewsCard';
import EmptyListItem from 'ui/general/EmptyListItem';
import DefaultSpinner from 'ui/spinner/DefaultSpinner';
import Typography from 'ui/typography';
import { screenWidth } from 'utils/screenDimensions';

const NewsSection = () => {
  const [t] = useTranslation();
  const {
    data: { pages: fetchedPages = [] } = {},
    fetchNextPage,
    isLoading,
    hasNextPage,
    isFetchingNextPage,
  } = useInfiniteQuery({
    queryKey: ['news/list'],
    queryFn: async ({ pageParam = 0 }) => {
      const response: AxiosApiResponse<INewsDetailsType[]> = await axios.get(
        `/v1/news/list?offSet=${pageParam * 5}&maxRows=5`
      );
      return { data: response.data.result, pageNumber: pageParam };
    },
    getNextPageParam: lastPage => {
      if (lastPage && lastPage?.data?.length < 5) {
        return undefined;
      }
      return lastPage?.pageNumber + 1;
    },
    initialPageParam: 0,
  });

  const loadMore = () => {
    if (hasNextPage && !isFetchingNextPage && !isLoading) {
      fetchNextPage();
    }
  };
  const newsList = fetchedPages?.map(data => data?.data ?? []).flat();

  if (!newsList?.length) {
    return <></>;
  }

  return (
    <YStack pt='$24' pb='$34' bg='#F8F8F8'>
      <YStack ai='flex-start'>
        <Typography px='$16' size='$18' semiBold color='#141414' mb='$16'>
          {t('home.news')}
        </Typography>
      </YStack>

      <FlatList
        horizontal
        showsHorizontalScrollIndicator={false}
        data={newsList}
        keyExtractor={(_, index) => index.toString()}
        renderItem={({ item, index }) => (
          <DefaultNewsCard
            item={item}
            ContainerProps={{
              marginEnd: '$12',
              marginStart: index === 0 ? '$16' : '$0',
            }}
          />
        )}
        onEndReachedThreshold={0.3}
        onEndReached={loadMore}
        ListFooterComponent={
          <XStack f={1} p='$24' ai='center' jc='center'>
            {isFetchingNextPage && <DefaultSpinner />}
          </XStack>
        }
        ListEmptyComponent={
          <EmptyListItem
            ContainerProps={{ h: '$263', w: screenWidth }}
            isLoading={isLoading}
            title={t('home.noNewsYet')}
          />
        }
      />
    </YStack>
  );
};

export default NewsSection;
