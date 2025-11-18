import { FlashList } from '@shopify/flash-list';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { useLocalSearchParams } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Circle, XStack, YStack } from 'tamagui';
import { ICalenderDetailType } from 'types & schemas/calendar.types';
import { AxiosApiResponse } from 'types & schemas/common.types';
import PrimaryHeader from 'ui/general/PrimaryHeader';
import Typography from 'ui/typography';
import { getNameColorSync } from 'utils/getNameInitials';

const MeetingParticipants = () => {
  const { top } = useSafeAreaInsets();
  const [t] = useTranslation();

  const { id } = useLocalSearchParams<{ id: string }>();

  const { data: meetingDetail } = useQuery({
    queryKey: ['calendar/fetchById', id],
    queryFn: async () => axios.get(`/v1/calendar/fetchById?id=${id}`),
    select: (res: AxiosApiResponse<ICalenderDetailType>) => res?.data?.result,
    enabled: !!id,
  });

  return (
    <YStack f={1} pt={top} flexGrow={1} bg='white'>
      <PrimaryHeader hasBackBtn title={t('meeting.participants')} />
      <FlashList
        contentContainerStyle={{ paddingHorizontal: 16 }}
        data={meetingDetail?.attendees}
        keyExtractor={(_, idx) => `${_.userInfo?.name}-${idx}`}
        estimatedItemSize={40}
        renderItem={({ item }) => {
          const { initials, color } = getNameColorSync(item?.userInfo?.name);
          return (
            <XStack w='100%' mb='$18' gap='$8'>
              <Circle size='$40' bg={color}>
                <Typography size='$16' semiBold col='white'>
                  {initials}
                </Typography>
              </Circle>
              <YStack f={1}>
                <Typography size='$14' medium col='#000' mb='$2'>
                  {item?.userInfo?.name}
                </Typography>
                <Typography
                  size='$14'
                  col={item?.type === 'required' ? '#009D52' : '#4E4E4E'}
                  tt='capitalize'
                >
                  {item?.type}
                </Typography>
              </YStack>
            </XStack>
          );
        }}
      />
    </YStack>
  );
};

export default MeetingParticipants;
