import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  AddIconSVG,
  ChatIconSVG,
  DeletePostIcon,
  HeartIcon,
  ThreeDotsIcon,
} from 'assets/icons';
import axios from 'axios';
import { truncate } from 'lodash';
import { FC, useState } from 'react';
import { Circle, XStack, YStack, YStackProps } from 'tamagui';
import { AxiosApiResponse } from 'types & schemas/common.types';
import { IHiveLikeResponse, IHiveType } from 'types & schemas/hive/hive.types';
import AvatarImage from 'ui/general/AvatarImage';
import IconButton from 'ui/general/IconButton';
import RenderMentionedText from 'ui/general/RenderMentionText';
import Typography from 'ui/typography';
import dMoment from 'utils/dMoment.utils';
import HiveDocsSlider from './HiveDocsSlider';
import { useTranslation } from 'react-i18next';
import { router } from 'expo-router';

interface IPropsType {
  ContainerProps?: YStackProps;
  hive: IHiveType;
  onPressComment?: VoidFunction;
  onPressDelete?: VoidFunction;
  onVideoPlay?: (val: string) => void;
}

const CHARACTERS_TO_SHOW = 100;

const DefaultHiveItem: FC<IPropsType> = ({
  ContainerProps,
  hive,
  onPressComment,
  onPressDelete,
  onVideoPlay = () => {},
}) => {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const [showFull, setShowFull] = useState(false);
  const [liked, setLiked] = useState(hive?.likedByMe);
  const [likedCount, setLikedCount] = useState(hive?.numberOfLikes);

  const { mutate: likePost, isPending: likeLoading } = useMutation({
    mutationKey: ['hive/like'],
    mutationFn: () => axios.post(`/v1/hive/like?hiveId=${hive?.id}`),
    onSuccess: (res: AxiosApiResponse<IHiveLikeResponse>) => {
      if (res.data.status) {
        Promise.all([
          queryClient.refetchQueries({
            queryKey: [`hive/post/list`],
          }),
          queryClient.invalidateQueries({
            queryKey: [`hive/findById`, `${hive?.id}`],
          }),
        ]);
        setLiked(true);
        setLikedCount(res?.data?.result?.numberOfLikes);
      }
    },
  });

  const { mutate: unlikePost, isPending: unlikeLoading } = useMutation({
    mutationKey: ['hive/unLike'],
    mutationFn: () => axios.post(`/v1/hive/unLike?hiveId=${hive?.id}`),
    onSuccess: (res: AxiosApiResponse<IHiveLikeResponse>) => {
      if (res.data.status) {
        Promise.all([
          queryClient.refetchQueries({
            queryKey: [`hive/post/list`],
          }),
          queryClient.invalidateQueries({
            queryKey: [`hive/findById`, `${hive?.id}`],
          }),
        ]);
        setLiked(false);
        setLikedCount(res?.data?.result?.numberOfLikes);
      }
    },
  });

  return (
    <YStack
      bg='white'
      mt='$14'
      onPress={() => {
        router.navigate(`/private/hive/hive-detail/${hive?.id}`);
      }}
      {...ContainerProps}
    >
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
            <XStack onPress={onPressDelete}>
              <DeletePostIcon color='#555555' />
            </XStack>
          )}
        </XStack>
        <YStack pt='$10' gap='$5'>
          <Typography onPress={() => setShowFull(!showFull)}>
            <RenderMentionedText
              value={truncate(hive?.detailEn, {
                length: showFull ? hive?.detailEn?.length : CHARACTERS_TO_SHOW,
                omission: '...',
              })}
              partTypes={[{ trigger: '#' }]}
              size='$14'
              f={1}
              col='#02150F'
            />
            {hive?.detailEn && hive?.detailEn?.length > CHARACTERS_TO_SHOW ? (
              <Typography col='#6F6F6F' medium>
                {showFull ? '' : t('inbox.showMore')}
              </Typography>
            ) : null}
          </Typography>
        </YStack>
      </YStack>
      <HiveDocsSlider
        documents={hive?.documents}
        onVideoPlay={item => onVideoPlay(item)}
        onPress={() => {
          router.navigate(`/private/hive/hive-detail/${hive?.id}`);
        }}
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
            onPress={ev => {
              ev.stopPropagation();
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
          onPress={ev => {
            ev.stopPropagation();
            if (!!onPressComment) {
              onPressComment();
            }
          }}
        >
          <ChatIconSVG />
          <Typography size='$14' col='#131313'>
            {hive?.numberOfComments ?? 0}
          </Typography>
        </XStack>
      </XStack>
    </YStack>
  );
};

export default DefaultHiveItem;
