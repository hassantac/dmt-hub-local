import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { useLocalSearchParams } from 'expo-router';
import { useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ScrollView, YStack } from 'tamagui';
import { ICalenderDetailType } from 'types & schemas/calendar.types';
import { AxiosApiResponse } from 'types & schemas/common.types';

import PrimaryHeader from 'ui/general/PrimaryHeader';
import WebView from 'react-native-webview';

const MeetingDetails = () => {
  const { top } = useSafeAreaInsets();
  const [t] = useTranslation();
  const webViewRef = useRef<WebView>(null);

  const { id } = useLocalSearchParams<{ id: string }>();

  const { data: meetingDetail } = useQuery({
    queryKey: ['calendar/fetchById', id],
    queryFn: async () => axios.get(`/v1/calendar/fetchById?id=${id}`),
    select: (res: AxiosApiResponse<ICalenderDetailType>) => res?.data?.result,
    enabled: !!id,
  });

  return (
    <YStack f={1} pt={top} flexGrow={1} bg='white'>
      <PrimaryHeader hasBackBtn title={t('home.meetingDetails')} />
      <ScrollView f={1} contentContainerStyle={{ flexGrow: 1, px: '$16' }}>
        <WebView
          ref={webViewRef}
          originWhitelist={['*']}
          source={{ html: meetingDetail?.bodyInfo?.content as string }}
          javaScriptEnabled
          domStorageEnabled
        />
      </ScrollView>
    </YStack>
  );
};

export default MeetingDetails;
