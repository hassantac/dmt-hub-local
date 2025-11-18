import { FC, memo, useState } from 'react';
import StoryAnimation from './StoryAnimation';
import {
  runOnJS,
  SharedValue,
  useAnimatedReaction,
  useAnimatedStyle,
  useDerivedValue,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { Image, Spinner, Stack, XStack } from 'tamagui';
import Progress from './Progress';
import StoryHeader from './StoryHeader';
import Typography from 'ui/typography';
import { includes, truncate } from 'lodash';
import * as SecureStore from 'expo-secure-store';
import {
  ITransformedStory,
  ITransformedStoryGroup,
} from 'types & schemas/hive/hive.types';
import { API_BASE_URL, SAEED_AUTH_KEY } from 'config';
import RenderMentionedText from 'ui/general/RenderMentionText';
import { useTranslation } from 'react-i18next';
import { AnimatedXStack } from 'components/AnimatedUIElements';
import VideoStoryItem from './VideoStoryItem';
import useDeepCompareEffect from 'hooks/useDeepCompareEffect';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import axios from 'axios';
import {
  AxiosApiResponse,
  AxiosErrorResponse,
} from 'types & schemas/common.types';
import IconButton from 'ui/general/IconButton';
import { DeletePostIcon, HeartIcon } from 'assets/icons';

interface IPropsType extends ITransformedStoryGroup {
  x: SharedValue<number>;
  index: number;
  activeUser: SharedValue<string | undefined>;
  progress: SharedValue<number>;
  activeStory: SharedValue<number | undefined>;
  onClose: VoidFunction;
  startAnimation: (duration?: number) => void;
  resetAnimation: () => void;
  pauseAnimation: () => void;
}

const CHARACTERS_TO_SHOW = 100;

const StoryItem: FC<IPropsType> = ({
  x,
  id,
  activeUser,
  index,
  stories,
  progress,
  activeStory,
  onClose,
  startAnimation = () => {},
  resetAnimation = () => {},
  pauseAnimation = () => {},
}) => {
  const queryClient = useQueryClient();
  const { t } = useTranslation();

  const { bottom } = useSafeAreaInsets();

  const [showFull, setShowFull] = useState(false);
  const [story, setStory] = useState<ITransformedStory | null>(null);

  const storiesShared = useSharedValue(stories);
  const loading = useSharedValue(true);

  const isActive = useDerivedValue(() => {
    'worklet';
    return activeUser.value === id;
  });

  useDeepCompareEffect(() => {
    storiesShared.value = stories;
  }, [stories]);

  const activeStoryIndex = useDerivedValue(() =>
    storiesShared.value?.findIndex(item => item.docId === activeStory.value)
  );

  const onImageChange = async (shouldResetAnimation?: boolean) => {
    if (!activeStory.value) {
      return;
    }

    if (shouldResetAnimation) {
      resetAnimation();
    }

    const newStory = stories.find(item => item.docId === activeStory.value);

    if (!newStory) {
      return;
    }

    if (story?.docId === newStory.docId) {
      if (!loading.value) {
        startAnimation();
      }
    } else {
      loading.value = true;
      setStory(newStory);
    }
  };

  useAnimatedReaction(
    () => isActive.value,
    (res, prev) => res !== prev && res && runOnJS(onImageChange)(true),
    [isActive.value, onImageChange]
  );

  useAnimatedReaction(
    () => activeStory.value,
    (res, prev) => res !== prev && runOnJS(onImageChange)(),
    [activeStory.value, onImageChange]
  );

  const type = includes(story?.contentType, 'video') ? 'video' : 'image';

  const onContentLoad = (newDuration?: number) => {
    const animationDuration =
      (type === 'video' ? newDuration ?? 300000 : undefined) ??
      Number(story?.previewDuration) * 1000;
    loading.value = false;
    if (isActive.value) {
      startAnimation(animationDuration);
    }
  };

  const { mutate: likeHive, isPending: likeLoading } = useMutation({
    mutationKey: ['hive/like'],
    mutationFn: (hiveId: number) =>
      axios.post(`/v1/hive/like?hiveId=${hiveId}`),
    onSuccess: (res: AxiosApiResponse<unknown>, hiveId) => {
      if (res.data.status) {
        Promise.all([
          queryClient.refetchQueries({
            queryKey: [`hive/story/list`],
          }),
        ]);
        if (!!story && story.docId === activeStory.value) {
          const newList = stories.map(item => {
            if (item.storyId === hiveId) {
              return {
                ...item,
                likedByMe: true,
              };
            }
            return item;
          });
          storiesShared.value = newList;
          if (!!story) {
            setStory({
              ...story,
              likedByMe: true,
            });
          }
        }
      }
    },
    onSettled: () => {
      startAnimation();
    },
  });

  const { mutate: unlikeHive, isPending: unlikeLoading } = useMutation({
    mutationKey: ['hive/unLike'],
    mutationFn: (hiveId: number) =>
      axios.post(`/v1/hive/unLike?hiveId=${hiveId}`),
    onSuccess: (res: AxiosApiResponse<unknown>, hiveId) => {
      if (res.data.status) {
        Promise.all([
          queryClient.refetchQueries({
            queryKey: [`hive/story/list`],
          }),
        ]);
        if (!!story && story.docId === activeStory.value) {
          const newList = stories.map(item => {
            if (item.storyId === hiveId) {
              return {
                ...item,
                likedByMe: false,
              };
            }
            return item;
          });
          storiesShared.value = newList;
          if (!!story) {
            setStory({
              ...story,
              likedByMe: false,
            });
          }
        }
      }
    },
    onSettled: () => {
      startAnimation();
    },
  });
  const { mutate: deleteHive, isPending: isLoading } = useMutation({
    mutationKey: ['hive/delete/story'],

    mutationFn: (body: { hiveId: number }) =>
      axios.post(`/v1/hive/delete?hiveId=${body?.hiveId}`),
    onSuccess: (res: AxiosApiResponse<boolean>) => {
      if (res.data.status) {
        queryClient.invalidateQueries({
          queryKey: ['hive/story/list'],
        });
        onClose();
      }
    },
    onError: (err: AxiosErrorResponse) => {
      console.log('error-->', err?.response?.data?.error.message_Ar);
    },
  });

  const loaderStyle = useAnimatedStyle(() => {
    return {
      opacity: withTiming(loading.value ? 1 : 0, { duration: 300 }),
    };
  });

  return (
    <StoryAnimation x={x} index={index}>
      <StoryHeader onClose={onClose} title={story?.titleEn} />
      <AnimatedXStack
        pos='absolute'
        top={0}
        bottom={0}
        left={0}
        right={0}
        w='100%'
        h='100%'
        ai='center'
        jc='center'
        zIndex='$2'
        bg='black'
        style={loaderStyle}
      >
        <Spinner size='small' />
      </AnimatedXStack>
      <Stack f={1}>
        {!!story && (
          <>
            {type === 'video' ? (
              <VideoStoryItem story={story} onLoad={onContentLoad} />
            ) : (
              <Image
                h='100%'
                w='100%'
                resizeMethod='auto'
                resizeMode='contain'
                objectFit='contain'
                onLoad={() => onContentLoad()}
                source={{
                  uri: `${API_BASE_URL}v1/document/download/stream?extDocId=${encodeURI(
                    story?.externalDocumentId as string
                  )}`,
                  method: 'GET',
                  headers: {
                    'SAEED-AUTH-KEY': SAEED_AUTH_KEY,
                    Authorization: `Bearer ${SecureStore.getItem('app_jwt')}`,
                  },
                }}
              />
            )}
          </>
        )}
      </Stack>
      <XStack pos='absolute' t={0} l={0} r={0} h='$30' bg='rgba(0,0,0,0.51)' />
      <XStack pos='absolute' b={0} l={0} r={0} p='$16' bg='rgba(0,0,0,0.4)'>
        <Typography
          onPress={ev => {
            ev.stopPropagation();
            setShowFull(!showFull);
          }}
        >
          <RenderMentionedText
            value={truncate(story?.detailEn, {
              length: showFull ? story?.detailEn?.length : CHARACTERS_TO_SHOW,
              omission: '...',
            })}
            partTypes={[{ trigger: '#' }]}
            size='$14'
            f={1}
            col='#FFFFFF'
            MentionTextProps={{ col: '#fff' }}
          />
          {story?.detailEn && story?.detailEn?.length > CHARACTERS_TO_SHOW ? (
            <Typography col='white' medium>
              {showFull ? '' : t('inbox.showMore')}
            </Typography>
          ) : null}
        </Typography>
      </XStack>
      <Progress
        length={stories.length}
        progress={progress}
        activeStory={activeStoryIndex}
      />
      <XStack
        onPressIn={ev => {
          ev.stopPropagation();
        }}
        onPress={ev => {
          ev.stopPropagation();
        }}
        onPressOut={ev => {
          ev.stopPropagation();
        }}
        bg='#000'
        pt='$20'
        px='$10'
        pb={bottom + 10}
        w='100%'
        ai='center'
        jc='flex-end'
        zi='$5'
        gap='$10'
      >
        {story?.canDelete && (
          <IconButton
            size='large'
            bg='#222'
            icon={() => (isLoading ? <Spinner /> : <DeletePostIcon />)}
            rounded
            isLoading={likeLoading || unlikeLoading}
            onPress={ev => {
              ev.stopPropagation();
              if (!!story && story.docId === activeStory.value) {
                pauseAnimation();
                deleteHive({
                  hiveId: story?.storyId,
                });
              }
            }}
          />
        )}

        <IconButton
          size='large'
          bg='#222'
          icon={() => (
            <HeartIcon
              strokeColor={story?.likedByMe ? '#DE0707' : '#fff'}
              fillColor={story?.likedByMe ? '#DE0707' : 'transparent'}
            />
          )}
          rounded
          isLoading={likeLoading || unlikeLoading}
          onPress={ev => {
            ev.stopPropagation();
            if (!!story && story.docId === activeStory.value) {
              pauseAnimation();
              if (story?.likedByMe) {
                unlikeHive(story?.storyId);
              } else {
                likeHive(story?.storyId as number);
              }
            }
          }}
        />
      </XStack>
    </StoryAnimation>
  );
};

export default memo(StoryItem);
