import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { router } from 'expo-router';
import { useCalendarCounts } from 'hooks/useCalendarCounts';
import { FC } from 'react';
import { useTranslation } from 'react-i18next';
import { Image, XStack, YStack, YStackProps } from 'tamagui';
import { AxiosApiResponse } from 'types & schemas/common.types';
import Typography from 'ui/typography';
import i18n from 'utils/i18n';
import ErrorWidget from './ErrorWidget';

type IPropsType = {
  ContainerProps?: YStackProps;
};

const CalendarWidget: FC<IPropsType> = ({ ContainerProps = {} }) => {
  const { t } = useTranslation();
  const {
    totalCounts,
    isError: countError,
    refetch: countRefetch,
    isLoading: countLoading,
    isRefetching: countRefetching,
  } = useCalendarCounts();

  const { data: isWidgetAllowed, refetch } = useQuery({
    queryKey: ['calendar/isAllow'],
    queryFn: async () => axios.get(`/v1/calendar/isAllow`),
    select: (res: AxiosApiResponse<boolean>) => res?.data?.result,
    retry: false,
  });

  if (!isWidgetAllowed || countLoading) {
    return <></>;
  }

  if (countError) {
    return (
      <ErrorWidget
        title={t('meeting.meetingCalendar')}
        ContainerProps={ContainerProps}
        onReconnect={() => {
          countRefetch();
          refetch();
        }}
        isLoading={countLoading || countRefetching}
      />
    );
  }

  return (
    <YStack
      onPress={() => {
        router.navigate('/private/meetings');
      }}
      {...ContainerProps}
    >
      <YStack f={1} h='$166' pos='relative' br='$4' mb='$17'>
        <Image
          br='$4'
          source={require('assets/images/calender.png')}
          pos='absolute'
          top='$0'
          b='$0'
          l='$0'
          r='$0'
          w='100%'
          h='100%'
          scaleX={i18n.language === 'ar' ? -1 : 1}
        />
        <YStack h='100%' w='100%' p='$24'>
          <XStack ai={'center'} gap='$5' mb='$3'>
            <Typography size='$12' semiBold col='white'>
              {t('meeting.meetingCalendar')}
            </Typography>
            <XStack
              width='$20'
              height='$20'
              p='$4'
              br='$13'
              ai='center'
              jc='center'
              aspectRatio={1}
              zi='$1'
              bg='#FF0A0A'
            >
              <Typography size='$11' semiBold color='#fff'>
                {totalCounts || 0}
              </Typography>
            </XStack>
          </XStack>

          <Typography
            $lgMobiles={{ fontSize: '$14', maxWidth: '$230' }}
            size='$13'
            medium
            col='#DCE7FF'
            mb='$14'
            lineHeight={'$19'}
            maxWidth='95%'
          >
            {t('meeting.widgetDescription')}
          </Typography>
          <XStack mb='$5' gap='$8'>
            <XStack
              onPress={() => router.navigate('/private/meetings')}
              bg='#00A2A0'
              py='$10'
              px='$15'
              br='$10'
              ai='center'
              gap='$5'
            >
              <Typography size='$12' semiBold col='white'>
                {t('meeting.yourMeetings')}
              </Typography>
            </XStack>
            {/* <XStack
                onPress={() => bottomSheetRef.current?.expand()}
                bg='#00A2A0'
                py='$5'
                px='$15'
                br='$10'
                ai='center'
                gap='$5'
              >
                <AddIconSVG />
                <Typography size='$12' semiBold col='white'>
                  Add New
                </Typography>
              </XStack> */}
          </XStack>
        </YStack>
      </YStack>
    </YStack>
  );
};

export default CalendarWidget;
