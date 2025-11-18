import { XStack, YStack } from 'tamagui';
import AvatarImage from './AvatarImage';
import Typography, { TypographyText } from 'ui/typography';
import IconButton from './IconButton';
import BottomSheet from '@gorhom/bottom-sheet';
import { NotificationIconSvg, QrCodeIconSvg } from 'assets/icons';
import { useRef } from 'react';
import BusinessCardSheet from 'components/home/BusinessCardSheet';
import { router } from 'expo-router';
import useGlobalState from 'states/global.state';
import { useTranslation } from 'react-i18next';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { AxiosApiResponse } from 'types & schemas/common.types';

const HomeHeader = () => {
  const bottomSheetRef = useRef<BottomSheet>(null);
  const { user } = useGlobalState();
  const [t] = useTranslation();

  const { data: notificationsCount = 0 } = useQuery({
    queryKey: ['notification/inApp/unReadCount'],
    queryFn: async () => axios.get(`/v1/notification/inApp/unReadCount`),
    select: (res: AxiosApiResponse<number>) => res?.data?.result,
  });

  return (
    <XStack
      pt='$16'
      paddingEnd='$16'
      paddingStart='$16'
      ai='center'
      jc='space-between'
      gap='$10'
    >
      <XStack
        ai='center'
        f={1}
        gap='$10'
        onPress={() => router.navigate('/private/profile')}
      >
        <AvatarImage
          docId={user?.profileImage?.externalDocumentId}
          size='$52'
        />
        <YStack f={1} ai={'flex-start'}>
          <Typography size='$16' semiBold col='$gray/800' mb='$2'>
            {t('home.welcome')}
          </Typography>
          <TypographyText
            fontSize='$14'
            col='$gray/200'
            mb='$2'
            numberOfLines={1}
          >
            {user?.nameEn}
          </TypographyText>
        </YStack>
      </XStack>
      <XStack ai='center' gap='$8'>
        <IconButton
          icon={QrCodeIconSvg}
          onPress={() => bottomSheetRef.current?.expand()}
        />
        <IconButton
          icon={() => (
            <XStack
              w='100%'
              h='100%'
              ai='center'
              jc='center'
              position='relative'
            >
              {notificationsCount ? (
                <XStack
                  minWidth='$22'
                  minHeight='$22'
                  p='$4'
                  br='$13'
                  ai='center'
                  jc='center'
                  aspectRatio={1}
                  zi='$1'
                  pos='absolute'
                  t='$-15'
                  r='$-12'
                  bg='red'
                >
                  <Typography size='$10' semiBold color='white'>
                    {notificationsCount}
                  </Typography>
                </XStack>
              ) : null}
              <NotificationIconSvg />
            </XStack>
          )}
          onPress={() => router.navigate('/private/notification')}
        />
      </XStack>
      <BusinessCardSheet bottomSheetRef={bottomSheetRef} />
    </XStack>
  );
};

export default HomeHeader;
