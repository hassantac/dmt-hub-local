import { useInfiniteQuery } from '@tanstack/react-query';
import axios from 'axios';
import { flatMap } from 'lodash';
import { FC, useRef } from 'react';
import { FlatList } from 'react-native-gesture-handler';
import { XStack, YStack } from 'tamagui';
import { AxiosApiResponse } from 'types & schemas/common.types';
import {
  IHiveType,
  ITransformedStoryGroup,
} from 'types & schemas/hive/hive.types';
import AvatarImage from 'ui/general/AvatarImage';
import DefaultSpinner from 'ui/spinner/DefaultSpinner';
import Typography from 'ui/typography';
import StoryPreviewModal, {
  StoryModalPublicMethods,
} from './storyPreviewModal';

export interface IProps {
  isHome?: boolean;
}

const HiveStories: FC<IProps> = ({ isHome = false }) => {
  const modalRef = useRef<StoryModalPublicMethods>(null);

  const transformStoryData = (
    data: IHiveType[][]
  ): ITransformedStoryGroup[] => {
    if (!data?.length) {
      return [];
    }

    return data.map(parent => {
      const firstItem = parent[0]!;
      const allDocuments = flatMap(parent, item =>
        item.documents.map(doc => ({
          ...doc,
          storyId: item.id,
          likedByMe: item?.likedByMe,
          canDelete: item?.canDelete,
        }))
      );

      return {
        id: `story-${firstItem?.titleEn ?? firstItem?.titleAr}`,
        titleEn: firstItem.titleEn,
        titleAr: firstItem.titleAr,
        stories: allDocuments?.map(doc => ({
          ...doc,
          titleEn: firstItem.titleEn,
          titleAr: firstItem.titleAr,
          detailEn: firstItem.detailEn,
          detailAr: firstItem.detailAr,
          previewDuration: firstItem.previewDuration,
          numberOfLikes: firstItem.numberOfLikes,
          numberOfComments: firstItem.numberOfComments,
        })),
      };
    });
  };

  const {
    data: { pages: fetchedPages = [] } = {},
    fetchNextPage,
    isLoading,
    hasNextPage,
    isFetchingNextPage,
  } = useInfiniteQuery({
    queryKey: ['hive/story/list'],
    queryFn: async ({ pageParam = 0 }) => {
      const response: AxiosApiResponse<IHiveType[][]> = await axios.get(
        `/v1/hive/story/list?offSet=${pageParam * 10}&maxRows=10`
      );
      return {
        data: transformStoryData(response.data.result),
        pageNumber: pageParam,
      };
    },
    getNextPageParam: lastPage => {
      if (lastPage && lastPage?.data?.length < 10) {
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
  const storiesList = fetchedPages?.map(data => data?.data ?? []).flat();

  if (!storiesList?.length) {
    return <></>;
  }

  return (
    <YStack w='100%' bg='white' ai='flex-start'>
      <FlatList
        contentContainerStyle={{ flexGrow: 1 }}
        horizontal
        showsHorizontalScrollIndicator={false}
        data={storiesList}
        keyExtractor={_ => _.id?.toString()}
        renderItem={({ item }) => (
          <YStack
            w={isHome ? '$64' : '$54'}
            ai='center'
            jc='center'
            marginEnd='$6'
            onPress={() => modalRef.current?.show(item?.id)}
          >
            <XStack
              w={isHome ? '$64' : '$54'}
              h={isHome ? '$64' : '$54'}
              ai='center'
              jc='center'
              br='$13'
              bw={1.5}
              boc='$primary'
              mb='$7'
            >
              <AvatarImage
                size={isHome ? '$60' : '$50'}
                docId={item?.stories[0]?.externalDocumentId}
              />
            </XStack>
            <Typography size='$12' col='black' numberOfLines={1}>
              {item?.titleEn}
            </Typography>
          </YStack>
        )}
        onEndReachedThreshold={0.3}
        onEndReached={loadMore}
        ListFooterComponent={
          <XStack f={1} p='$24' ai='center' jc='center'>
            {isFetchingNextPage && <DefaultSpinner />}
          </XStack>
        }
      />
      <StoryPreviewModal ref={modalRef} stories={storiesList} />
    </YStack>
  );
};

export default HiveStories;
