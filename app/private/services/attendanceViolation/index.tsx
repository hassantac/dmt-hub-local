import BottomSheet from '@gorhom/bottom-sheet';
import { FlashList } from '@shopify/flash-list';
import { useQuery } from '@tanstack/react-query';
import { DataCalendarIcon } from 'assets/icons';
import axios from 'axios';
import AttendanceViolationFilterSheet from 'components/services/AttendanceViolationFilterSheet';
import DefaultAttendanceViolationItem from 'components/services/DefaultAttendanceViolationItem';
import useGetTaUser from 'hooks/useGetTAUser';
import moment from 'moment';
import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { RefreshControl } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { YStack } from 'tamagui';
import { ITaAttendanceViolationType } from 'types & schemas/attendance.types';
import { AxiosApiResponse } from 'types & schemas/common.types';
import { IReportFormType } from 'types & schemas/report/report.types';
import EmptyListItem from 'ui/general/EmptyListItem';
import PrimaryHeader from 'ui/general/PrimaryHeader';
import CustomSkeleton from 'ui/general/CustomSkeleton';

const AttendanceViolation = () => {
  const { top } = useSafeAreaInsets();
  const bottomSheetRef = useRef<BottomSheet>(null);
  const { taUser } = useGetTaUser();

  const [filterData, setFilterData] = useState<IReportFormType>({
    startDate: moment().startOf('month').format('YYYY-MM-DD'),
    endDate: moment().endOf('month').format('YYYY-MM-DD'),
  });

  const {
    data: violationList = [],
    isLoading,
    isRefetching,
    refetch,
  } = useQuery({
    queryKey: [
      'ta/user/fetchViolationList',
      filterData?.startDate,
      filterData?.endDate,
    ],
    queryFn: async () =>
      axios.get(
        `/v1/ta/user/fetchViolationList?empId=${taUser?.taEmployeeId}&fromDate=${filterData?.startDate}&toDate=${filterData?.endDate}`
      ),
    select: (res: AxiosApiResponse<ITaAttendanceViolationType[]>) =>
      res?.data?.result ?? [],
    enabled: Boolean(!!taUser && !!taUser?.taEmployeeId),
  });

  const [t] = useTranslation();

  return (
    <YStack f={1} pt={top} bg='white' minHeight='$100' minWidth='$2'>
      <PrimaryHeader
        hasBackBtn
        title={t('services.attendanceViolations')}
        hasRightBtn
        rightBtnIcon={() => <DataCalendarIcon />}
        onPressRightBtn={() => {
          bottomSheetRef.current?.expand();
        }}
      />
    { isLoading || isRefetching ? (
          <YStack px='$16' py='$10'>
             {[...Array(6)].map((_, index) => (
              <CustomSkeleton key={index} height={114} width="100%" borderRadius={12} />
            ))}
          </YStack>
        ) : 
        (
          <YStack flexGrow={1} px='$16' py='$10'>
            <FlashList
              overScrollMode='never'
              showsVerticalScrollIndicator={false}
              refreshControl={
                <RefreshControl refreshing={isRefetching} onRefresh={refetch} />
              }
              data={violationList}
              keyExtractor={(_, index) => index?.toString()}
              renderItem={({ item }) => (
                <DefaultAttendanceViolationItem violationItem={item} />
              )}
              estimatedItemSize={114}
              ListEmptyComponent={
                <EmptyListItem
                  isLoading={isLoading}
                  title={t('services.noViolations')}
                />
              }
            />
          </YStack>
        )}
      <AttendanceViolationFilterSheet
        bottomSheetRef={bottomSheetRef}
        filterData={filterData}
        onGenerateReport={data => {
          setFilterData(data);
        }}
      />
    </YStack>
  );
};

export default AttendanceViolation;
