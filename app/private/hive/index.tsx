import BottomSheet from '@gorhom/bottom-sheet';
import { FlashList } from '@shopify/flash-list';
import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { CirclePlusIcon, HiveGridIconSvg, HiveListIconSvg } from 'assets/icons';
import axios from 'axios';
import AddMassageBottomSheet from 'components/hive/AddMassageBottomSheet';
import DefaultHiveGridItem from 'components/hive/DefaultHiveGridItem';
import DefaultHiveItem from 'components/hive/DefaultHiveItem';
import HiveStories from 'components/hive/HiveStories';
import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { RefreshControl } from 'react-native';
import { FlatList, ScrollView } from 'react-native-gesture-handler';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { XStack, YStack } from 'tamagui';
import {
  AxiosApiResponse,
  AxiosErrorResponse,
} from 'types & schemas/common.types';
import { IHiveType } from 'types & schemas/hive/hive.types';
import ConfirmationDialog from 'ui/dialogs/ConfirmationDialog';
import VideoPlayerDialog from 'ui/dialogs/VideoPlayerDialog';
import EmptyListItem from 'ui/general/EmptyListItem';
import PrimaryHeader from 'ui/general/PrimaryHeader';
import DefaultSpinner from 'ui/spinner/DefaultSpinner';
import AddStoryBottomSheet from '../../../components/hive/AddStoryBottomSheet';

export type SelectedHiveType = {
  hiveId: number;
  totalComments?: number;
};

const Hive = () => {
  const { top } = useSafeAreaInsets();
  const bottomSheetStoryRef = useRef<BottomSheet>(null);
  const bottomSheetMassageRef = useRef<BottomSheet>(null);
  const [t] = useTranslation();
  const queryClient = useQueryClient();

  const [selectedHive, setSelectedHive] = useState<SelectedHiveType | null>(
    null
  );
  const [selectedHiveVideo, setSelectedHiveVideo] = useState<string>('');
  const [openDeleteConfirmation, setOpenDeleteConfirmation] =
    useState<boolean>(false);
  const [viewType, setViewType] = useState<'grid' | 'list'>('grid');

  const { data: hivePrivilege } = useQuery({
    queryKey: ['hive/isSaveOrUpdateAllowed'],
    queryFn: async () =>
      axios.get(`/v1/hive/isSaveOrUpdateAllowed`, {
        headers: {
          disable_auto_translation: 'true',
        },
      }),
    select: (res: AxiosApiResponse<boolean>) => res?.data?.result,
  });

  const { mutate: deleteHive, isPending: isDeleteLoading } = useMutation({
    mutationKey: ['hive/delete', selectedHive?.hiveId],

    mutationFn: () =>
      axios.post(`/v1/hive/delete?hiveId=${selectedHive?.hiveId}`),
    onSuccess: (res: AxiosApiResponse<boolean>) => {
      if (res.data.status) {
        queryClient.invalidateQueries({
          queryKey: ['hive/post/list'],
        });
        setOpenDeleteConfirmation(false);
      }
    },
    onError: (err: AxiosErrorResponse) => {
      console.log('error-->', err?.response?.data?.error.message_Ar);
    },
  });

  const {
    data: { pages: fetchedPages = [] } = {},
    fetchNextPage,
    isLoading,
    hasNextPage,
    isFetchingNextPage,
    isRefetching,
    refetch,
  } = useInfiniteQuery({
    queryKey: ['hive/post/list'],
    queryFn: async ({ pageParam = 0 }) => {
      const response: AxiosApiResponse<IHiveType[]> = await axios.get(
        `/v1/hive/post/list?offSet=${pageParam * 15}&maxRows=15`
      );
      return { data: response.data.result, pageNumber: pageParam };
    },
    getNextPageParam: lastPage => {
      if (lastPage && lastPage?.data?.length < 15) {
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
  const postsList = fetchedPages?.map(data => data?.data ?? []).flat();
  console.log(postsList, 'postsList');

  return (
    <YStack f={1} pt={top}>
      <PrimaryHeader hasBackBtn title={t('hive.name')} />
      <ScrollView
        contentContainerStyle={{ flexGrow: 1, marginBottom: 10 }}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isRefetching}
            onRefresh={() => {
              refetch();
              queryClient.refetchQueries({ queryKey: ['hive/story/list'] });
            }}
          />
        }
      >
        <YStack px='$21' bg='white' pb='$8'>
          <HiveStories />
        </YStack>
        <XStack w='100%' ai='center' h='$33' bg='white'>
          <XStack
            f={1}
            h='100%'
            ai='center'
            jc='center'
            bbw='$3'
            bbc={viewType === 'grid' ? '$primary' : 'transparent'}
            bg={viewType === 'grid' ? '#F7FAFA' : 'transparent'}
            onPress={() => setViewType('grid')}
          >
            <HiveGridIconSvg
              color={viewType === 'grid' ? '#00A2A0' : '#707070'}
            />
          </XStack>
          <XStack
            f={1}
            h='100%'
            ai='center'
            jc='center'
            bbw='$3'
            bbc={viewType === 'list' ? '$primary' : 'transparent'}
            bg={viewType === 'list' ? '#F7FAFA' : 'transparent'}
            onPress={() => setViewType('list')}
          >
            <HiveListIconSvg
              color={viewType === 'list' ? '#00A2A0' : '#707070'}
            />
          </XStack>
        </XStack>
        {viewType === 'grid' ? (
          <YStack mb='$14' mt='$8' bg='white' flexGrow={1}>
            <FlatList
              showsVerticalScrollIndicator={false}
              data={postsList}
              numColumns={3}
              keyExtractor={_ => _.id?.toString()}
              renderItem={({ item }) => <DefaultHiveGridItem hive={item} />}
              removeClippedSubviews={false}
              onEndReached={loadMore}
              onEndReachedThreshold={0.5}
              ListEmptyComponent={
                <EmptyListItem
                  isLoading={isLoading}
                  title={t('common.noRecordFound')}
                />
              }
              ListFooterComponent={
                <XStack p='$24' w='100%' ai='center' jc='center'>
                  {isFetchingNextPage && <DefaultSpinner />}
                </XStack>
              }
            />
          </YStack>
        ) : (
          <YStack mb='$14'>
            <FlashList
              nestedScrollEnabled
              showsVerticalScrollIndicator={false}
              data={postsList}
              keyExtractor={_ => _.id?.toString()}
              renderItem={({ item }) => (
                <DefaultHiveItem
                  hive={item}
                  onPressComment={() => {
                    setSelectedHive({
                      hiveId: item?.id,
                      totalComments: item?.numberOfComments,
                    });
                    bottomSheetMassageRef?.current?.expand();
                  }}
                  onVideoPlay={docId => {
                    setSelectedHiveVideo(docId);
                  }}
                  onPressDelete={() => {
                    setOpenDeleteConfirmation(true);
                    setSelectedHive({
                      hiveId: item?.id,
                    });
                  }}
                />
              )}
              estimatedItemSize={55}
              removeClippedSubviews={false}
              onEndReached={loadMore}
              onEndReachedThreshold={0.5}
              ListEmptyComponent={
                <EmptyListItem
                  isLoading={isLoading}
                  title={t('common.noRecordFound')}
                />
              }
              ListFooterComponent={
                <XStack p='$24' w='100%' ai='center' jc='center'>
                  {isFetchingNextPage && <DefaultSpinner />}
                </XStack>
              }
            />
          </YStack>
        )}
      </ScrollView>
      {hivePrivilege && (
        <YStack
          position='absolute'
          right='$10'
          bottom='$3'
          onPress={() => bottomSheetStoryRef.current?.expand()}
        >
          <CirclePlusIcon />
        </YStack>
      )}
      <AddStoryBottomSheet bottomSheetRef={bottomSheetStoryRef} />
      <AddMassageBottomSheet
        bottomSheetRef={bottomSheetMassageRef}
        selectedHive={selectedHive!}
        handleClose={() => {
          setSelectedHive(null);
        }}
      />
      <VideoPlayerDialog
        open={!!selectedHiveVideo}
        handleClose={() => {
          setSelectedHiveVideo('');
        }}
        docId={selectedHiveVideo}
      />

      <ConfirmationDialog
        open={openDeleteConfirmation}
        handleCancel={() => setOpenDeleteConfirmation(false)}
        handleSuccess={() => {
          deleteHive();
        }}
        description={t('hive.deleteConfirmation')}
        isLoading={isDeleteLoading}
      />
    </YStack>
  );
};

export default Hive;
