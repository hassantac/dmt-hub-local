import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ChatIconSVG, DeletePostIcon, HeartIcon } from 'assets/icons';
import axios from 'axios';
import { isEmpty } from 'lodash';
import { useEffect, useRef, useState } from 'react';
import { Circle, ScrollView, XStack, YStack } from 'tamagui';
import {
  AxiosApiResponse,
  AxiosErrorResponse,
} from 'types & schemas/common.types';
import { IHiveLikeResponse, IHiveType } from 'types & schemas/hive/hive.types';
import AvatarImage from 'ui/general/AvatarImage';
import IconButton from 'ui/general/IconButton';
import Typography from 'ui/typography';
import dMoment from 'utils/dMoment.utils';
import { useTranslation } from 'react-i18next';
import { router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import PrimaryHeader from 'ui/general/PrimaryHeader';
import LoaderComponent from 'ui/general/LoaderComponent';
import HiveDocsSlider from 'components/hive/HiveDocsSlider';
import AddMassageBottomSheet from 'components/hive/AddMassageBottomSheet';
import VideoPlayerDialog from 'ui/dialogs/VideoPlayerDialog';
import BottomSheet from '@gorhom/bottom-sheet';
import CustomSkeleton from 'ui/general/CustomSkeleton';
import RenderMentionedText from 'ui/general/RenderMentionText';
import ConfirmationDialog from 'ui/dialogs/ConfirmationDialog';

const HiveDetail = () => {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const { top } = useSafeAreaInsets();

  const { id } = useLocalSearchParams<{ id: string }>();
  const bottomSheetMassageRef = useRef<BottomSheet>(null);

  const [selectedHiveVideo, setSelectedHiveVideo] = useState<string>('');
  const [openDeleteConfirmation, setOpenDeleteConfirmation] =
    useState<boolean>(false);
  const [liked, setLiked] = useState(false);
  const [likedCount, setLikedCount] = useState(0);

  const {
    data: hive,
    isLoading,
    refetch,
  } = useQuery({
    queryKey: ['hive/findById', id],
    queryFn: async () => axios.get(`/v1/hive/findById?hiveId=${id}`),
    select: (res: AxiosApiResponse<IHiveType>) => res?.data?.result,
    enabled: !!id,
  });

  useEffect(() => {
    setLiked(hive?.likedByMe as boolean);
  }, [hive?.likedByMe]);

  useEffect(() => {
    setLikedCount(hive?.numberOfLikes || (0 as number));
  }, [hive?.numberOfLikes]);

  const { mutate: likePost, isPending: likeLoading } = useMutation({
    mutationKey: ['hive/like'],
    mutationFn: () => axios.post(`/v1/hive/like?hiveId=${id}`),
    onSuccess: (res: AxiosApiResponse<IHiveLikeResponse>) => {
      if (res.data.status) {
        Promise.all([
          refetch(),
          queryClient.refetchQueries({
            queryKey: [`hive/post/list`],
          }),
        ]);
        setLiked(true);
        setLikedCount(res?.data?.result?.numberOfLikes);
      }
    },
  });

  const { mutate: unlikePost, isPending: unlikeLoading } = useMutation({
    mutationKey: ['hive/unLike'],
    mutationFn: () => axios.post(`/v1/hive/unLike?hiveId=${id}`),
    onSuccess: (res: AxiosApiResponse<IHiveLikeResponse>) => {
      if (res.data.status) {
        Promise.all([
          refetch(),
          queryClient.refetchQueries({
            queryKey: [`hive/post/list`],
          }),
        ]);
        setLiked(false);
        setLikedCount(res?.data?.result?.numberOfLikes);
      }
    },
  });

  const { mutate: deleteHive, isPending: isDeleteLoading } = useMutation({
    mutationKey: ['hive/delete', id],
    mutationFn: () => axios.post(`/v1/hive/delete?hiveId=${id}`),
    onSuccess: (res: AxiosApiResponse<boolean>) => {
      if (res.data.status) {
        queryClient.invalidateQueries({
          queryKey: ['hive/post/list'],
        });
        setOpenDeleteConfirmation(false);
        router.back();
      }
    },
    onError: (err: AxiosErrorResponse) => {
      console.log('error-->', err?.response?.data?.error.message_Ar);
    },
  });
  return (
    <YStack f={1} pt={top + 5} bg='white'>
      <PrimaryHeader hasBackBtn title={t('hive.post')} />
      <LoaderComponent
        isLoading={isLoading}
        hasData={!isEmpty(hive)}
        LoadingSkeletons={
          <>
            <YStack px='$16' mt='$15'>
              <CustomSkeleton height={20} width='70%' borderRadius={10} />
              <CustomSkeleton height={150} width='100%' borderRadius={10} />
            </YStack>
            <YStack px='$16'>
              <CustomSkeleton height={90} width='100%' borderRadius={10} />
              <CustomSkeleton height={175} width='100%' borderRadius={12} />
              <CustomSkeleton height={195} width='100%' borderRadius={12} />
              <CustomSkeleton height={195} width='100%' borderRadius={12} />
            </YStack>
          </>
        }
      >
        <ScrollView
          contentContainerStyle={{ flexGrow: 1 }}
          showsVerticalScrollIndicator={false}
        >
          <YStack bg='white'>
            <YStack py='$15' px='$16'>
              <XStack ai='center' jc='space-between'>
                <XStack ai='center' gap='$8'>
                  <AvatarImage
                    uri={require('assets/images/hive-logo.png')}
                    size='$40'
                  />
                  <YStack>
                    <XStack ai='center' gap='$4' mb='$2'>
                      <Typography size='$14' semiBold col='#252525'>
                        {hive?.titleEn}
                      </Typography>
                    </XStack>
                    <XStack ai='center' gap='$4'>
                      <Typography size='$12' semiBold col='#4C4C4C'>
                        {dMoment(hive?.createdOn).format('DD MM YYYY')}
                      </Typography>
                      <XStack ai={'center'} jc={'center'}>
                        <Circle size='$3' bg='#68727D' mx='$4' />
                        <Typography size='$12' col='#68727D'>
                          {dMoment(hive?.createdOn).format('HH:mm')}
                        </Typography>
                      </XStack>
                    </XStack>
                  </YStack>
                </XStack>
                {hive?.canDelete && (
                  <XStack
                    onPress={() => {
                      setOpenDeleteConfirmation(true);
                    }}
                  >
                    <DeletePostIcon color='#555555' />
                  </XStack>
                )}
              </XStack>
            </YStack>
            <HiveDocsSlider
              documents={hive?.documents}
              onVideoPlay={item => setSelectedHiveVideo(item)}
            />
            <XStack px='$16' gap='$10' mb='$10' mt='$16'>
              <XStack ai='center' jc='center' gap='$6'>
                <IconButton
                  icon={() => (
                    <HeartIcon
                      strokeColor={liked ? '#DE0707' : '#28303F'}
                      fillColor={liked ? '#DE0707' : 'transparent'}
                    />
                  )}
                  size='xSmall'
                  isLoading={likeLoading || unlikeLoading}
                  onPress={() => {
                    if (liked) {
                      unlikePost();
                    } else {
                      likePost();
                    }
                  }}
                />
                <Typography size='$14' col='#131313'>
                  {likedCount || 0}
                </Typography>
              </XStack>
              <XStack
                ai='center'
                jc='center'
                gap='$6'
                onPress={() => bottomSheetMassageRef?.current?.expand()}
              >
                <ChatIconSVG />
                <Typography size='$14' col='#131313'>
                  {hive?.numberOfComments || 0}
                </Typography>
              </XStack>
            </XStack>
            <YStack px='$16' pt='$12' gap='$5'>
              <Typography>
                <RenderMentionedText
                  value={hive?.detailEn as string}
                  partTypes={[{ trigger: '#' }]}
                  size='$14'
                  f={1}
                  col='#02150F'
                />
              </Typography>
            </YStack>
          </YStack>
        </ScrollView>
      </LoaderComponent>
      <AddMassageBottomSheet
        bottomSheetRef={bottomSheetMassageRef}
        selectedHive={{
          hiveId: hive?.id as number,
          totalComments: hive?.numberOfComments || 0,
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

export default HiveDetail;
