import { useMutation, useQuery } from '@tanstack/react-query';
import { SafeDriverTimerIcon } from 'assets/icons';
import axios from 'axios';
import useGetTaUser from 'hooks/useGetTAUser';
import useCountDownTimer from 'hooks/useCountDownTimer';
import moment from 'moment';
import { useCallback, useEffect, useState } from 'react';
import { Toast } from 'react-native-toast-notifications';
import useDialogState from 'states/dialog.state';
import { Image, XStack, YStack } from 'tamagui';
import { ITaUserAttendanceSummary } from 'types & schemas/attendance.types';
import {
  AxiosApiResponse,
  AxiosErrorResponse,
} from 'types & schemas/common.types';
import ConfirmationDialog from 'ui/dialogs/ConfirmationDialog';
import SwipeToContinueBtn from 'ui/general/SwipeToContinueBtn';
import Typography, { TypographyText } from 'ui/typography';
import { useTranslation } from 'react-i18next';
import ErrorWidget from 'components/widgets/ErrorWidget';

const exempted = 'Exempted';

const SafeDriveAttendance = () => {
  const [t] = useTranslation();
  const { taUser, isLoading: taLoading } = useGetTaUser();
  const { setErrorDialog } = useDialogState();
  const [resetSwipeBtn, setResetSwipeBtn] = useState(() => () => {});
  const [markInTime, setMarkInTime] = useState('');
  const [markInTimeForTimer, setMarkInTimeForTimer] = useState('');
  const [openRefresh, setOpenRefresh] = useState(false);

  const {
    data: driveSafeTime,
    isLoading,
    isError,
    isRefetching,
    refetch,
  } = useQuery({
    queryKey: ['drive-safe/mark-in/status'],
    queryFn: async () => axios.get(`/v1/drive-safe/mark-in/status`),
    select: (
      res: AxiosApiResponse<{
        timeIn: string;
        driveSafeApplicable: boolean;
        exempted?: string;
        messageEn?: string;
        messageAr?: string;
      }>
    ) => res?.data?.result,
    retry: false,
  });

  const { data: attendanceSummary } = useQuery({
    queryKey: ['ta/user/fetchSummary', taUser?.taEmployeeId],
    queryFn: async () =>
      axios.get(
        `/v1/ta/user/fetchSummary?empId=${
          taUser?.taEmployeeId
        }&monthYear=${moment(new Date()).format('YYYY-MM')}`
      ),
    select: (res: AxiosApiResponse<ITaUserAttendanceSummary>) =>
      res?.data?.result,
    enabled: Boolean(!!taUser && !!taUser?.taEmployeeId),
    refetchInterval: data => {
      return !!data?.state?.data?.data?.result?.inTime ? false : 30000;
    },
  });

  const noInTime =
    !attendanceSummary?.inTime || attendanceSummary?.inTime === '00:00';

  const { timeRemaining } = useCountDownTimer({
    startTime: noInTime ? markInTimeForTimer : null,
  });

  useEffect(() => {
    if (driveSafeTime && driveSafeTime?.exempted !== exempted) {
      setMarkInTime(driveSafeTime?.timeIn);
      setMarkInTimeForTimer(driveSafeTime?.timeIn);
    }
  }, [driveSafeTime]);

  const { mutate: markIn, isPending: inLoading } = useMutation({
    mutationKey: ['drive-safe/markIn'],
    mutationFn: () => axios.post('/v1/drive-safe/markIn'),
    onSuccess: (res: AxiosApiResponse<string>) => {
      if (res.data.status) {
        setMarkInTime(res?.data?.result);
        setMarkInTimeForTimer(moment().format('HH:mm:ss'));
        setOpenRefresh(false);
        setResetSwipeBtn(() => {});
      } else {
        Toast.show(res?.data?.error?.message_En ?? res?.data?.result ?? '', {
          type: 'error',
        });
        resetSwipeBtn();
      }
    },
    onError: (err: AxiosErrorResponse) => {
      resetSwipeBtn();
      console.log('error-->', err?.response?.data?.error.message_Ar);
    },
  });

  const onCompleteSwipe = useCallback(
    (reset: () => void) => {
      if (taUser?.active === 1) {
        if (!driveSafeTime?.timeIn) {
          setResetSwipeBtn(() => reset);
          markIn();
        }
      } else if (taUser?.active === 0) {
        setErrorDialog({
          open: true,
          message: t('toast.nonActiveTaUserMessage'),
          btnText: t('message.ok'),
        });
        reset();
      } else {
        setErrorDialog({
          open: true,
          message: t('toast.statusFalseTaUserMessage'),
          btnText: t('message.ok'),
        });
        reset();
      }
    },
    [driveSafeTime, markIn, taUser]
  );

  if (isError) {
    return (
      <ErrorWidget
        title={t('home.safeDrive')}
        ContainerProps={{ mb: '$16' }}
        isLoading={isLoading || isRefetching}
        onReconnect={refetch}
      />
    );
  }

  if (!isLoading && driveSafeTime?.exempted === exempted) {
    return <></>;
  }

  return (
    <YStack f={1} minHeight='$273' pos='relative' br='$4' mb='$16'>
      <Image
        br='$4'
        source={require('assets/images/safe-drive-bg.png')}
        pos='absolute'
        top='$0'
        b='$0'
        l='$0'
        r='$0'
        w='100%'
        h='100%'
      />
      <YStack w='100%' h='100%' p='$16' pt='$20'>
        <YStack mb='$12'>
          <XStack
            ai='center'
            jc='space-between'
            gap='$4'
            $lgMobiles={{ gap: '$8' }}
            mb='$8'
          >
            <YStack
              f={1}
              h='$58'
              px='$10'
              py='$11'
              bg='white'
              bw='$1'
              boc='#E2E9C7'
              br='$2'
              ai='center'
              jc='center'
            >
              <TypographyText
                $lgMobiles={{ fontSize: '$9' }}
                fontSize='$8'
                medium
                col='#8C8C8C'
                mb='$7'
                numberOfLines={1}
              >
                {t('home.permission')}
              </TypographyText>
              <TypographyText
                $lgMobiles={{ fontSize: '$16' }}
                fontSize='$13'
                semiBold
                col='#339E00'
                numberOfLines={1}
              >
                {attendanceSummary?.remainingPermissionBalance ?? '-- --'}
              </TypographyText>
            </YStack>
            <YStack
              f={1}
              h='$58'
              px='$10'
              py='$11'
              bg='white'
              bw='$1'
              boc='#E2E9C7'
              br='$2'
              ai='center'
              jc='center'
            >
              <TypographyText
                $lgMobiles={{ fontSize: '$9' }}
                fontSize='$8'
                medium
                col='#8C8C8C'
                mb='$7'
                numberOfLines={1}
              >
                {t('home.delays')}
              </TypographyText>
              <TypographyText
                $lgMobiles={{ fontSize: '$16' }}
                fontSize='$13'
                semiBold
                col='#776BA3'
                numberOfLines={1}
              >
                {attendanceSummary?.delay ?? '--'}
              </TypographyText>
            </YStack>
            <YStack
              f={1}
              h='$58'
              px='$10'
              py='$11'
              bg='white'
              bw='$1'
              boc='#E2E9C7'
              br='$2'
              ai='center'
              jc='center'
            >
              <TypographyText
                $lgMobiles={{ fontSize: '$9' }}
                fontSize='$8'
                medium
                col='#8C8C8C'
                mb='$7'
                numberOfLines={1}
              >
                {t('home.earlyOut')}
              </TypographyText>
              <TypographyText
                $lgMobiles={{ fontSize: '$16' }}
                fontSize='$13'
                semiBold
                col='#F49D2D'
                numberOfLines={1}
              >
                {attendanceSummary?.earlyOut ?? '--'}
              </TypographyText>
            </YStack>
            <YStack
              f={1}
              h='$58'
              px='$10'
              py='$11'
              bg='white'
              bw='$1'
              boc='#E2E9C7'
              br='$2'
              ai='center'
              jc='center'
            >
              <TypographyText
                $lgMobiles={{ fontSize: '$9' }}
                fontSize='$8'
                medium
                col='#8C8C8C'
                mb='$7'
                numberOfLines={1}
              >
                {t('home.absents')}
              </TypographyText>
              <TypographyText
                $lgMobiles={{ fontSize: '$16' }}
                fontSize='$13'
                semiBold
                col='#E52323'
                numberOfLines={1}
              >
                {attendanceSummary?.absentCount ?? '--'}
              </TypographyText>
            </YStack>
          </XStack>
          <XStack
            $lgMobiles={{ gap: '$8' }}
            ai='center'
            jc='space-between'
            gap='$4'
          >
            <YStack
              px='$16'
              py='$11'
              f={1}
              h='$58'
              bg='white'
              bw='$1'
              boc='#E2E9C7'
              br='$2'
              ai='center'
              jc='center'
            >
              <TypographyText
                $lgMobiles={{ fontSize: '$9' }}
                fontSize='$8'
                medium
                col='#8C8C8C'
                mb='$4'
                numberOfLines={1}
              >
                {t('home.timeIn')}
              </TypographyText>
              <TypographyText
                $lgMobiles={{ fontSize: '$16' }}
                fontSize='$13'
                semiBold
                numberOfLines={1}
              >
                {attendanceSummary?.inTime ?? '-- -- --'}
              </TypographyText>
            </YStack>
            <YStack
              px='$16'
              py='$11'
              f={1}
              h='$58'
              bg='white'
              bw='$1'
              boc='#E2E9C7'
              br='$2'
              ai='center'
              jc='center'
            >
              <TypographyText
                $lgMobiles={{ fontSize: '$9' }}
                fontSize='$8'
                medium
                col='#8C8C8C'
                mb='$4'
                numberOfLines={1}
              >
                {t('home.expectOut')}
              </TypographyText>
              <TypographyText
                $lgMobiles={{ fontSize: '$16' }}
                fontSize='$13'
                semiBold
                numberOfLines={1}
              >
                {attendanceSummary?.expectedOut ?? '-- -- --'}
              </TypographyText>
            </YStack>
          </XStack>
        </YStack>
        <XStack ai='center' jc='space-between' mb='$16'>
          <Typography size='$16' semiBold>
            {t('home.safeDrive')}
          </Typography>
          <XStack
            pos='absolute'
            r='$0'
            bg='white'
            p='$5'
            px='$8'
            gap='$8'
            br='$2'
          >
            <XStack w='$20'>
              <SafeDriverTimerIcon />
            </XStack>
            <Typography size='$16' semiBold>
              {timeRemaining}
            </Typography>
          </XStack>
        </XStack>

        <SwipeToContinueBtn
          onPressRefresh={() => {
            setOpenRefresh(true);
          }}
          showRefresh={
            !!markInTime && noInTime && driveSafeTime?.driveSafeApplicable
          }
          disabled={
            !!markInTime || !noInTime || !driveSafeTime?.driveSafeApplicable
          }
          isLoading={inLoading || isLoading || taLoading}
          title={
            !!markInTime
              ? `${t('home.checkInTime')}: ${markInTime}`
              : t('home.swipeToCheckIn')
          }
          startFrom={!!markInTime ? 'right' : 'left'}
          color='green'
          onCompleteSwipe={onCompleteSwipe}
          ContainerProps={{ mb: '$12' }}
        />
        {!noInTime ? null : (
          <>
            {!markInTime && !driveSafeTime?.driveSafeApplicable ? (
              <Typography size='$10' bold col='#E52323'>
                {driveSafeTime?.messageEn}
              </Typography>
            ) : (
              <Typography size='$10' bold col='#E52323'>
                {t('home.forSafety')}
              </Typography>
            )}
          </>
        )}
      </YStack>
      <ConfirmationDialog
        open={openRefresh}
        handleCancel={() => setOpenRefresh(false)}
        handleSuccess={() => {
          markIn();
        }}
        description={t('home.areYouSure')}
        isLoading={inLoading}
      />
    </YStack>
  );
};

export default SafeDriveAttendance;
