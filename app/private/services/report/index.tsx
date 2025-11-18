import { FlashList } from '@shopify/flash-list';
import { DataCalendarIcon, DownloadSmIconSvg } from 'assets/icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { XStack, YStack } from 'tamagui';
import PrimaryHeader from 'ui/general/PrimaryHeader';
import BottomSheet from '@gorhom/bottom-sheet';
import { Fragment, useRef, useState } from 'react';
import ReportDetailSheet from 'ui/sheets/ReportDetailSheet';
import IconButton from 'ui/general/IconButton';
import moment from 'moment';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { AxiosApiResponse } from 'types & schemas/common.types';
import {
  IReportFormType,
  ITaReportType,
} from 'types & schemas/report/report.types';
import { RefreshControl } from 'react-native';
import EmptyListItem from 'ui/general/EmptyListItem';
import DefaultReportItem from 'components/services/DefaultReportItem';
import DashedLine from 'ui/general/DashedLine';
import { useTranslation } from 'react-i18next';
import { disableAutoTranslatorHeaders } from 'utils/axiosInterceptor.utils';
import useDownloadTaReport from 'hooks/useDownloadTAReport';
import i18n from 'utils/i18n';
import CustomSkeleton from 'ui/general/CustomSkeleton';

const report = () => {
  const bottomSheetRef = useRef<BottomSheet>(null);
  const { top } = useSafeAreaInsets();

  const { mutate, isPending } = useDownloadTaReport();

  const [filterData, setFilterData] = useState<IReportFormType>({
    startDate: moment().startOf('month').format('YYYY-MM-DD'),
    endDate: moment().endOf('month').format('YYYY-MM-DD'),
  });

  const {
    data: reportsList = [],
    isLoading,
    isRefetching,
    refetch,
  } = useQuery({
    queryKey: ['ta/report', filterData.startDate, filterData.endDate],
    queryFn: async () =>
      axios.get(
        `/v1/ta/report?fromDate=${filterData.startDate}&toDate=${filterData.endDate}`,
        disableAutoTranslatorHeaders
      ),
    select: (res: AxiosApiResponse<ITaReportType[]>) => res?.data?.result ?? [],
  });
  const [t] = useTranslation();

  return (
    <YStack f={1} pt={top} bg='white' minWidth='$2'>
      <PrimaryHeader
        hasBackBtn
        title={t('services.report')}
        hasRightAction
        rightAction={
          <XStack ai='center' gap='$8'>
            <IconButton
              isLoading={isPending}
              icon={() => <DownloadSmIconSvg color='#28303F' />}
              onPress={() => {
                mutate({
                  fromDate: filterData?.startDate,
                  toDate: filterData?.endDate,
                  lang: i18n.language === 'ar' ? 'ar' : 'en',
                });
              }}
            />
            <IconButton
              icon={() => <DataCalendarIcon />}
              onPress={() => {
                bottomSheetRef.current?.expand();
              }}
            />
          </XStack>
        }
      />
              
      {isLoading || isRefetching ? (
        <>
          {[...Array(10)].map((_, i) => (
              <YStack key={i} >
                <XStack px="$16" pb="$4" pt="$20" gap="$8" jc="space-between">
                  <CustomSkeleton height={70} width="17%" borderRadius={12} />
                  <CustomSkeleton height={70} width="17%" borderRadius={12} />
                  <CustomSkeleton height={70} width="17%" borderRadius={12} />
                  <CustomSkeleton height={70} width="17%" borderRadius={12} />
                  <CustomSkeleton height={70} width="17%" borderRadius={12} />
                </XStack>
                
              <DashedLine color="#d6d6d6" />
            </YStack>
          ))}
        </>
      ) : (
        <YStack
        $lgMobiles={{
          mt: '$24',
          marginEnd: '$16',
          marginStart: '$16',
        }}
        mt='$15'
        marginEnd='$12'
        marginStart='$12'
        f={1}
        bg={isLoading || !reportsList?.length ? 'transparent' : '#F8F8F8'}
        br='$2'
      >
        <FlashList
          overScrollMode='never'
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={isRefetching} onRefresh={refetch} />
          }
          data={reportsList}
          keyExtractor={(_, index) => index.toString()}
          renderItem={({ item }) => (
            <Fragment>
              <DefaultReportItem reportItem={item} />
              <DashedLine />
            </Fragment>
          )}
          estimatedItemSize={73}
          ListEmptyComponent={
            <EmptyListItem
              isLoading={isLoading}
              title={t('services.noReport')}
            />
          }
        />
      </YStack>
      )}

      
      <ReportDetailSheet
        bottomSheetRef={bottomSheetRef}
        filterData={filterData}
        onGenerateReport={data => {
          setFilterData(data);
        }}
      />
    </YStack>
  );
};

export default report;
