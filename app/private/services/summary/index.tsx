import { useQuery } from '@tanstack/react-query';
import {
  ArrowInIcon,
  ArrowOutIcon,
  BusinessCalculatorIcon,
  DataCalendarIcon,
  EcommerceIcon,
  TASummaryDelayIconSvg,
  TimeAndDataIcon,
  TimeClockIconSVG,
} from 'assets/icons';
import axios from 'axios';
import useGetTaUser from 'hooks/useGetTAUser';
import moment from 'moment';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ScrollView, XStack, YStack } from 'tamagui';
import { ITaUserAttendanceSummary } from 'types & schemas/attendance.types';
import { AxiosApiResponse } from 'types & schemas/common.types';
import PrimaryHeader from 'ui/general/PrimaryHeader';
import MonthPicker from 'react-native-month-year-picker';
import Typography from 'ui/typography';
import { useCallback, useState } from 'react';
import IconButton from 'ui/general/IconButton';
import { useTranslation } from 'react-i18next';
import CustomSkeleton from 'ui/general/CustomSkeleton';

const summary = () => {
  const [t] = useTranslation();
  const { taUser } = useGetTaUser();
  const { top } = useSafeAreaInsets();

  const [openDatePicker, setOpenDatePicker] = useState(false);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString());

  const { data: attendanceSummary, isLoading } = useQuery({
    queryKey: ['ta/user/fetchSummary', selectedDate],
    queryFn: async () =>
      axios.get(
        `/v1/ta/user/fetchSummary?empId=${
          taUser?.taEmployeeId
        }&monthYear=${moment(selectedDate).format('YYYY-MM')}`
      ),
    select: (res: AxiosApiResponse<ITaUserAttendanceSummary>) =>
      res?.data?.result,
    enabled: Boolean(!!taUser && !!taUser?.taEmployeeId),
  });

  const onValueChange = useCallback(
    (event, newDate: Date) => {
      const newSelected = newDate?.toISOString() || selectedDate;

      setOpenDatePicker(false);
      setSelectedDate(newSelected);
    },
    [selectedDate, openDatePicker]
  );

  return (
    <YStack f={1} pt={top + 5} bg='white'>
      <PrimaryHeader
        hasBackBtn
        title={t('services.summary')}
        hasRightAction
        rightAction={
          <IconButton
            icon={() => <DataCalendarIcon />}
            onPress={() => {
              setOpenDatePicker(true);
            }}
          />
        }
        zi='$2'
      />
      <ScrollView
        contentContainerStyle={{ flexGrow: 1, mb: '$24', px: '$16' }}
        showsVerticalScrollIndicator={false}
      >
        {isLoading ? (
          <>
            <YStack mt='$16'>
              <XStack f={1} gap='$16'>
                <CustomSkeleton height={150} width='48%' borderRadius={12} />
                <CustomSkeleton height={150} width='48%' borderRadius={12} />
              </XStack>
            </YStack>
            <YStack>
              <XStack f={1} gap='$16'>
                <CustomSkeleton height={150} width='48%' borderRadius={12} />
                <CustomSkeleton height={150} width='48%' borderRadius={12} />
              </XStack>
            </YStack>
            <YStack px='$5'>
              <CustomSkeleton height={125} width='100%' borderRadius={12} />
              <CustomSkeleton height={125} width='100%' borderRadius={12} />
              <CustomSkeleton height={125} width='100%' borderRadius={12} />
              <CustomSkeleton height={125} width='100%' borderRadius={12} />
            </YStack>
          </>
        ) : (
          <>
            <YStack mt='$16'>
              <XStack f={1} gap='$16'>
                <YStack
                  bw={1}
                  br='$3'
                  py='$21'
                  px='$24'
                  borderColor={'#2F5DFF'}
                  bg={'#F5F9FF'}
                  w={'48%'}
                  f={1}
                >
                  <YStack mb='$16'>
                    <Typography size={'$16'} medium>
                      {t('services.total')}
                    </Typography>
                    <Typography size={'$16'} medium>
                      {t('services.delays')}
                    </Typography>
                  </YStack>
                  <Typography size={'$24'} semiBold col={'#2F5DFF'}>
                    {attendanceSummary?.delayCount ?? '--'}
                  </Typography>
                </YStack>
                <YStack
                  bw={1}
                  br='$3'
                  py='$21'
                  px='$24'
                  borderColor={'#FF552F'}
                  bg={'#FFF6F1'}
                  w={'48%'}
                  f={1}
                >
                  <YStack mb='$16'>
                    <Typography size={'$16'} medium>
                      {t('services.total')}
                    </Typography>
                    <Typography size={'$16'} medium>
                      {t('services.absents')}
                    </Typography>
                  </YStack>
                  <Typography size={'$24'} semiBold col={'#FF552F'}>
                    {attendanceSummary?.absentCount ?? '--'}
                  </Typography>
                </YStack>
              </XStack>
            </YStack>
            <YStack mt='$16' mb='$30'>
              <XStack f={1} gap='$16'>
                <YStack
                  bw={1}
                  br='$3'
                  py='$21'
                  px='$24'
                  borderColor={'#A0D427'}
                  bg={'#FCFFF5'}
                  w={'48%'}
                  f={1}
                >
                  <YStack mb='$16'>
                    <Typography size={'$16'} medium>
                      {t('services.total')}
                    </Typography>
                    <Typography size={'$16'} medium>
                      {t('services.earlyOuts')}
                    </Typography>
                  </YStack>
                  <Typography size={'$24'} semiBold col={'#A0D427'}>
                    {attendanceSummary?.earlyCount ?? '--'}
                  </Typography>
                </YStack>
                <YStack
                  bw={1}
                  br='$3'
                  py='$21'
                  px='$24'
                  borderColor={'#67C5CF'}
                  bg={'#F5FEFF'}
                  w={'48%'}
                  f={1}
                >
                  <YStack mb='$16'>
                    <Typography size={'$16'} medium>
                      {t('services.total')}
                    </Typography>
                    <Typography size={'$16'} medium>
                      {t('services.missing')}
                    </Typography>
                  </YStack>
                  <Typography size={'$24'} semiBold col={'#67C5CF'}>
                    {Number(attendanceSummary?.missingIn) +
                      Number(attendanceSummary?.missingOut)}
                  </Typography>
                </YStack>
              </XStack>
            </YStack>
            <YStack>
              <Typography size={'$16'} medium>
                {t('services.attendanceSummarized')}
              </Typography>
              <YStack
                f={1}
                bg={'#F8F8F8'}
                br='$3'
                py='$20'
                px='$16'
                mt='$14'
                $lgMobiles={{
                  mt: '$17',
                }}
              >
                <XStack justifyContent='space-between'>
                  <XStack
                    gap={'$8'}
                    pr='$20'
                    $lgMobiles={{ pr: '$30' }}
                    ai={'center'}
                  >
                    <TimeAndDataIcon />
                    <YStack gap={'$1'}>
                      <Typography
                        size={'$12'}
                        fontWeight={400}
                        color={'#899B9B'}
                      >
                        {t('services.absentDays')}
                      </Typography>
                      <Typography size={'$14'} fontWeight={500}>
                        {attendanceSummary?.absentCount ?? '-- --'}
                      </Typography>
                    </YStack>
                  </XStack>
                  <XStack gap={'$8'}>
                    <EcommerceIcon />
                    <YStack gap={'$1'}>
                      <Typography
                        size={'$10'}
                        $lgMobiles={{ fontSize: '$12' }}
                        fontWeight={400}
                        color={'#899B9B'}
                      >
                        {t('services.permissionBalance')}
                      </Typography>
                      <Typography size={'$14'} fontWeight={500}>
                        {attendanceSummary?.remainingPermissionBalance ??
                          '-- --'}
                      </Typography>
                    </YStack>
                  </XStack>
                </XStack>
              </YStack>
              <YStack
                f={1}
                bg={'#F8F8F8'}
                br='$3'
                py='$20'
                px='$16'
                mt='$14'
                $lgMobiles={{
                  mt: '$17',
                }}
              >
                <XStack justifyContent='space-between'>
                  <XStack gap={'$8'} ai={'center'}>
                    <TASummaryDelayIconSvg />
                    <YStack gap={'$1'}>
                      <Typography
                        size={'$12'}
                        fontWeight={400}
                        color={'#899B9B'}
                      >
                        {t('services.delays')}
                      </Typography>
                      <Typography size={'$14'} fontWeight={500}>
                        {attendanceSummary?.delay ?? '-- --'}
                      </Typography>
                    </YStack>
                  </XStack>
                  <XStack gap={'$8'} pr='$30' ai={'center'}>
                    <TimeClockIconSVG />
                    <YStack gap={'$1'}>
                      <Typography
                        size={'$12'}
                        fontWeight={400}
                        color={'#899B9B'}
                      >
                        {t('services.earlyOut')}
                      </Typography>
                      <Typography size={'$14'} fontWeight={500}>
                        {attendanceSummary?.earlyOut ?? '-- --'}
                      </Typography>
                    </YStack>
                  </XStack>
                </XStack>
                <XStack gap={'$8'} mt='$16' ai={'center'}>
                  <BusinessCalculatorIcon />
                  <YStack gap={'$1'}>
                    <Typography size={'$12'} fontWeight={400} color={'#899B9B'}>
                      {t('services.delaysAndEarlyOuts')}
                    </Typography>
                    <Typography size={'$14'} fontWeight={500}>
                      {attendanceSummary?.delayEarlyOut ?? '-- --'}
                    </Typography>
                  </YStack>
                </XStack>
              </YStack>
              <YStack
                f={1}
                bg={'#F8F8F8'}
                br='$3'
                py='$20'
                px='$16'
                mt='$14'
                mb='$10'
                $lgMobiles={{
                  mt: '$17',
                }}
              >
                <XStack justifyContent='space-between'>
                  <XStack gap={'$8'} ai={'center'}>
                    <ArrowInIcon />
                    <YStack gap={'$1'}>
                      <Typography
                        size={'$12'}
                        fontWeight={400}
                        color={'#899B9B'}
                      >
                        {t('services.missingIns')}
                      </Typography>
                      <Typography size={'$14'} fontWeight={500}>
                        {attendanceSummary?.missingIn ?? '--'}
                      </Typography>
                    </YStack>
                  </XStack>
                  <XStack gap={'$8'} pr='$30' ai={'center'}>
                    <ArrowOutIcon />
                    <YStack gap={'$1'}>
                      <Typography
                        size={'$12'}
                        fontWeight={400}
                        color={'#899B9B'}
                      >
                        {t('services.missingOuts')}
                      </Typography>
                      <Typography size={'$14'} fontWeight={500}>
                        {attendanceSummary?.missingOut ?? '--'}
                      </Typography>
                    </YStack>
                  </XStack>
                </XStack>
              </YStack>
            </YStack>
          </>
        )}
      </ScrollView>
      {openDatePicker && (
        <MonthPicker
          value={new Date(selectedDate)}
          onChange={onValueChange}
          maximumDate={new Date()}
        />
      )}
    </YStack>
  );
};

export default summary;
