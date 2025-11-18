import { FC, RefObject, useState } from 'react';
import BottomSheet, {
  BottomSheetBackdrop,
  BottomSheetTextInput,
} from '@gorhom/bottom-sheet';
import { Portal, XStack, YStack } from 'tamagui';
import Typography from 'ui/typography';
import AvatarImage from 'ui/general/AvatarImage';
import { RefreshControl } from 'react-native-gesture-handler';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { UploadIconSvg, XCloseIconSvg } from 'assets/icons';
import { SelectedHiveType } from 'app/private/hive';
import {
  useInfiniteQuery,
  useMutation,
  useQueryClient,
} from '@tanstack/react-query';
import { AxiosApiResponse } from 'types & schemas/common.types';
import axios from 'axios';
import { IHiveCommentType } from 'types & schemas/hive/hive.types';
import { FlashList } from '@shopify/flash-list';
import EmptyListItem from 'ui/general/EmptyListItem';
import DefaultSpinner from 'ui/spinner/DefaultSpinner';
import dMoment from 'utils/dMoment.utils';
import { useTranslation } from 'react-i18next';
import i18n from 'utils/i18n';
import IconButton from 'ui/general/IconButton';
import { Keyboard, Platform } from 'react-native';
import useUpdateEffect from 'hooks/useUpdateEffect';

type CommentPostType = {
  hiveId: number;
  body: string;
};

type IPropsType = {
  bottomSheetRef: RefObject<BottomSheet>;
  selectedHive: SelectedHiveType;
  handleClose?: VoidFunction;
};

const AddMassageBottomSheet: FC<IPropsType> = ({
  bottomSheetRef,
  selectedHive,
  handleClose = () => {},
}) => {
  const queryClient = useQueryClient();
  const { bottom } = useSafeAreaInsets();
  const { t } = useTranslation();
  const [comment, setComment] = useState('');
  const [totalComments, setTotalComments] = useState(
    selectedHive?.totalComments || 0
  );

  useUpdateEffect(() => {
    if (selectedHive?.totalComments) {
      setTotalComments(selectedHive?.totalComments);
    }
  }, [selectedHive?.totalComments]);

  const {
    data: { pages: fetchedPages = [] } = {},
    fetchNextPage,
    isLoading,
    hasNextPage,
    isFetchingNextPage,
    isRefetching,
    refetch,
  } = useInfiniteQuery({
    queryKey: ['hive/fetchCommentsById', selectedHive?.hiveId],
    queryFn: async ({ pageParam = 0 }) => {
      const response: AxiosApiResponse<IHiveCommentType[]> = await axios.get(
        `/v1/hive/fetchCommentsById?hiveId=${selectedHive?.hiveId}&offSet=${
          pageParam * 20
        }&maxRows=20`
      );
      return { data: response.data.result, pageNumber: pageParam };
    },
    getNextPageParam: lastPage => {
      if (lastPage && lastPage?.data?.length < 20) {
        return undefined;
      }
      return lastPage?.pageNumber + 1;
    },
    initialPageParam: 0,
    enabled: Boolean(selectedHive?.hiveId),
  });

  const loadMore = () => {
    if (hasNextPage && !isFetchingNextPage && !isLoading) {
      fetchNextPage();
    }
  };
  const comments = fetchedPages?.map(data => data?.data ?? []).flat();

  const { mutate: addComment, isPending: commentLoading } = useMutation({
    mutationKey: ['hive/saveComment'],
    mutationFn: (body: CommentPostType) =>
      axios.post(`/v1/hive/saveComment`, body),
    onSuccess: (res: AxiosApiResponse<unknown>, ctx) => {
      if (res.data.status) {
        Promise.all([
          queryClient.refetchQueries({
            queryKey: [`hive/post/list`],
          }),
          queryClient.invalidateQueries({
            queryKey: [`hive/findById`, `${ctx?.hiveId}`],
          }),
        ]);
        refetch();
        setTotalComments(totalComments + 1);
        setComment('');
      }
    },
  });

  return (
    <Portal>
      <BottomSheet
        keyboardBlurBehavior='restore'
        android_keyboardInputMode='adjustResize'
        enableContentPanningGesture={false}
        handleIndicatorStyle={{
          width: 100,
          height: 4,
          backgroundColor: '#E3E3E3',
        }}
        backdropComponent={dropProps => (
          <BottomSheetBackdrop
            {...dropProps}
            appearsOnIndex={0}
            disappearsOnIndex={-1}
            onPress={() => requestAnimationFrame(() => Keyboard.dismiss())}
          />
        )}
        index={-1}
        containerStyle={{
          borderRadius: 0,
        }}
        ref={bottomSheetRef}
        snapPoints={[580]}
        enablePanDownToClose={false}
        onChange={val => {
          if (val < 0) {
            handleClose();
          }
        }}
      >
        <YStack f={1}>
          <XStack px='$16' pt='$20' mb='$17' ai='center' jc='space-between'>
            <Typography size={'$14'} medium>
              {`${t('home.comments')} (${totalComments})`}
            </Typography>
            <IconButton
              icon={XCloseIconSvg}
              onPress={() => {
                Keyboard.dismiss();
                handleClose();
                bottomSheetRef?.current?.close();
              }}
            />
          </XStack>
          <YStack flexGrow={1} px='$15'>
            <FlashList
              refreshControl={
                <RefreshControl refreshing={isRefetching} onRefresh={refetch} />
              }
              showsVerticalScrollIndicator={false}
              data={comments}
              keyExtractor={_ => _.id?.toString()}
              renderItem={({ item }) => (
                <YStack f={1} pt='$12' mb='$10' w={'100%'} bg='white'>
                  <XStack gap='$12'>
                    <AvatarImage
                      size='$40'
                      docId={item?.user?.profileImage?.externalDocumentId}
                    />
                    <YStack f={1}>
                      <XStack ai='center' jc='space-between' mb='$6'>
                        <Typography
                          size='$11'
                          $lgMobiles={{ fontSize: '$12' }}
                          semiBold
                          numberOfLines={1}
                          col='#000000'
                        >
                          {item?.user?.userNameEn}
                        </Typography>

                        <Typography
                          size='$11'
                          $lgMobiles={{ fontSize: '$12' }}
                          medium
                          col='#242535'
                        >
                          {dMoment(item?.createdOn).fromNow()}
                        </Typography>
                      </XStack>

                      <YStack>
                        <Typography
                          size='$11'
                          $lgMobiles={{ fontSize: '$12' }}
                          col='#000000'
                        >
                          {item?.body}
                        </Typography>
                      </YStack>
                    </YStack>
                  </XStack>
                </YStack>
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
          <YStack
            px='$16'
            bg='#fff'
            btc='$gray/100'
            ai='center'
            jc='center'
            btw={1}
            h={bottom + 60}
            pb={bottom + 10}
            pt='$10'
            shadowColor='#000'
            shadowOpacity={0.2}
            shadowRadius='$2'
            shadowOffset={{
              width: '$0',
              height: '$0',
            }}
            elevation={Platform.OS === 'android' ? 5 : 0}
          >
            <XStack
              f={1}
              bw='$1'
              h='$44'
              w='100%'
              boc='#E9ECEF'
              bg='#F8F9FA'
              br='$10'
            >
              <BottomSheetTextInput
                textAlign={i18n.language === 'ar' ? 'right' : 'left'}
                style={{
                  flex: 1,
                  height: '100%',
                  width: '100%',
                  paddingHorizontal: 16,
                }}
                placeholder={`${t('home.addComment')}...`}
                value={comment}
                onChangeText={setComment}
              />
              <XStack h='100%' ai='center' jc='center' px='$8'>
                <IconButton
                  rotate={
                    !!comment
                      ? i18n.language === 'ar'
                        ? '-90deg'
                        : '90deg'
                      : '0deg'
                  }
                  size='xSmall'
                  bg='transparent'
                  icon={UploadIconSvg}
                  isLoading={commentLoading}
                  disabled={!comment}
                  onPress={() => {
                    addComment({ body: comment, hiveId: selectedHive?.hiveId });
                  }}
                />
              </XStack>
            </XStack>
          </YStack>
        </YStack>
      </BottomSheet>
    </Portal>
  );
};

export default AddMassageBottomSheet;
