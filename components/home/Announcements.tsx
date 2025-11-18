import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { router } from 'expo-router';
import useInterval from 'hooks/useInterval';
import { FC, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  FlatList,
  NativeScrollEvent,
  NativeSyntheticEvent,
} from 'react-native';
import { LinearGradient } from 'tamagui/linear-gradient';
import { Circle, Image, XStack, YStack, YStackProps } from 'tamagui';
import { IAnnouncementsType } from 'types & schemas/announcements.types';
import { AxiosApiResponse } from 'types & schemas/common.types';
import Button from 'ui/button';
import EmptyListItem from 'ui/general/EmptyListItem';
import Typography, { TypographyText } from 'ui/typography';
import { screenWidth } from 'utils/screenDimensions';
import { useTranslation } from 'react-i18next';
import * as SecureStore from 'expo-secure-store';
import { API_BASE_URL, SAEED_AUTH_KEY } from 'config';
import { AnnouncementIconSvg } from 'assets/icons';

type IPropsType = {
  ContainerProps?: YStackProps;
};

const Announcements: FC<IPropsType> = ({ ContainerProps = {} }) => {
  const ref = useRef<FlatList>(null);
  const [t] = useTranslation();
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [isManualScroll, setIsManualScroll] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);

  const { data: fetchedAnnouncements = [], isLoading } = useQuery({
    queryKey: ['announcements/list'],
    queryFn: async () => axios.get(`/v1/announcements/list?offSet=0&maxRows=3`),
    select: (res: AxiosApiResponse<IAnnouncementsType[]>) =>
      res?.data?.result || [],
  });

  const announcementsList = useMemo(() => {
    if (!fetchedAnnouncements || !fetchedAnnouncements?.length) return [];
    // Add last item to the beginning and first item to the end
    return [
      fetchedAnnouncements[
        fetchedAnnouncements.length - 1
      ] as IAnnouncementsType,
      ...fetchedAnnouncements,
      fetchedAnnouncements[0] as IAnnouncementsType,
    ];
  }, [fetchedAnnouncements]);

  const scrollToIndex = (index: number, animated = true) => {
    if (!ref.current || isAnimating) return;

    setIsAnimating(true);
    ref?.current?.scrollToOffset({
      offset: index * screenWidth,
      animated,
    });

    // Update the active index for the dots
    const normalizedIndex = index - 1;
    const actualIndex =
      (normalizedIndex + fetchedAnnouncements.length) %
      fetchedAnnouncements.length;
    setSelectedIndex(actualIndex);

    setTimeout(
      () => {
        setIsAnimating(false);
      },
      animated ? 300 : 0
    );
  };

  useInterval(() => {
    if (!isManualScroll && announcementsList.length > 0 && !isAnimating) {
      const nextIndex = (selectedIndex + 1) % fetchedAnnouncements.length;
      scrollToIndex(nextIndex + 1);
    }
  }, 3000);

  useEffect(() => {
    if (announcementsList.length > 0) {
      scrollToIndex(1, false);
    }
  }, [announcementsList.length]);

  const handleMomentumScrollEnd = useCallback(
    (event: NativeSyntheticEvent<NativeScrollEvent>) => {
      if (isAnimating) return;

      const position = event.nativeEvent.contentOffset.x;
      const index = Math.round(position / screenWidth);

      // Handle circular scrolling
      if (index === 0) {
        // If we're at the clone of the last item, jump to the real last item
        scrollToIndex(announcementsList.length - 2, false);
      } else if (index === announcementsList.length - 1) {
        // If we're at the clone of the first item, jump to the real first item
        scrollToIndex(1, false);
      } else {
        scrollToIndex(index, false);
      }

      setIsManualScroll(false);
    },
    [announcementsList.length, scrollToIndex]
  );

  if (!isLoading && !announcementsList?.length) {
    return <></>;
  }

  return (
    <YStack {...ContainerProps}>
      <YStack ai={'flex-start'}>
        <Typography size='$18' semiBold mb='$24' px='$16'>
          {t('home.announcements')}
        </Typography>
      </YStack>

      <FlatList
        ref={ref}
        nestedScrollEnabled
        data={announcementsList}
        keyExtractor={(_, idx) => `${_.id?.toString()}-${idx}`}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        renderItem={item => <SingleSlide item={item.item} />}
        bounces={false}
        onMomentumScrollEnd={handleMomentumScrollEnd}
        onScrollBeginDrag={() => setIsManualScroll(true)}
        ListEmptyComponent={
          <EmptyListItem
            ContainerProps={{ h: '$145', w: screenWidth }}
            isLoading={isLoading}
            title={t('home.noAnnouncements')}
          />
        }
      />

      <XStack w='100%' jc='center' ai='center' h='$12' mt='$12'>
        <XStack ai='center' px='$12' py='$4' gap='$8'>
          {fetchedAnnouncements?.map((_, index) => {
            return (
              <YStack
                {...(selectedIndex === index
                  ? { h: '$8', w: '$8', bg: '$primary' }
                  : { h: '$8', w: '$8', bg: '#EAEAEA' })}
                br='$12'
                key={index}
              />
            );
          })}
        </XStack>
      </XStack>
    </YStack>
  );
};

export default Announcements;

type ISingleSlidePropsType = {
  item: IAnnouncementsType;
};

const SingleSlide: FC<ISingleSlidePropsType> = ({ item }) => {
  const [t] = useTranslation();
  return (
    <YStack
      onPress={() => {
        router.navigate(`/private/announcementDetails/${item?.id}`);
      }}
      width={screenWidth}
      h='$172'
      px='$16'
    >
      <YStack f={1} br='$4' pos='relative' jc='center'>
        <Image
          br='$4'
          source={{
            uri: `${API_BASE_URL}v1/document/download/stream?extDocId=${encodeURI(
              item?.bannerImg?.externalDocumentId as string
            )}`,
            method: 'GET',
            headers: {
              'SAEED-AUTH-KEY': SAEED_AUTH_KEY,
              Authorization: `Bearer ${SecureStore.getItem('app_jwt')}`,
            },
          }}
          pos='absolute'
          top='$0'
          b='$0'
          l='$0'
          r='$0'
          w='100%'
          h='100%'
          zi='unset'
          objectFit='contain'
          resizeMethod='auto'
          resizeMode='contain'
        />
        <LinearGradient
          colors={['rgba(0, 0, 0, 1)', 'rgba(129, 156, 187, 0)']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          width='100%'
          height='100%'
          borderRadius='$4'
          position='absolute'
          top={0}
          bottom={0}
          left={0}
          w='100%'
          h='100%'
          right={0}
        />
        <XStack p='$14'>
          <YStack f={1}>
            <TypographyText
              fontSize='$18'
              semiBold
              col='white'
              mb='$4'
              numberOfLines={1}
            >
              {item.subject}
            </TypographyText>
            <TypographyText
              fontSize='$14'
              medium
              col='#F5F5F5'
              mb='$16'
              numberOfLines={2}
            >
              {item?.body}
            </TypographyText>
            <Button
              size='xSmall'
              bg='white'
              w='$76'
              labelProps={{ color: '#000' }}
            >
              {t('home.more')}
            </Button>
          </YStack>
          {/* <Circle size='$39' bg='#fff' ai='center' jc='center'>
            <AnnouncementIconSvg />
          </Circle> */}
        </XStack>
      </YStack>
    </YStack>
  );
};
