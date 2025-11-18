import { useMutation, useQuery } from '@tanstack/react-query';
import axios from 'axios';
import ErrorWidget from 'components/widgets/ErrorWidget';
import useGetTaUser from 'hooks/useGetTAUser';
import { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Toast } from 'react-native-toast-notifications';
import useDialogState from 'states/dialog.state';
import { Image, XStack, YStack } from 'tamagui';
import { IRemoteAttendanceReport } from 'types & schemas/attendance.types';
import {
  AxiosApiResponse,
  AxiosErrorResponse,
} from 'types & schemas/common.types';
import SwipeToContinueBtn from 'ui/general/SwipeToContinueBtn';
import DefaultSpinner from 'ui/spinner/DefaultSpinner';
import Typography from 'ui/typography';

const RemoteWorkAttendance = () => {
  const [t] = useTranslation();
  const { taUser, isLoading: taLoading } = useGetTaUser();
  const { setErrorDialog } = useDialogState();
  const [resetSwipeBtn, setResetSwipeBtn] = useState(() => () => {});

  const {
    data: remoteAttendanceData,
    isError,
    isLoading,
    refetch,
    isRefetching,
  } = useQuery({
    queryKey: ['remoteAttendance/remoteAttendanceAccess'],
    queryFn: async () =>
      axios.get(`/v1/remoteAttendance/remoteAttendanceAccess`, {
        headers: {
          disable_auto_translation: 'true',
        },
      }),
    select: (res: AxiosApiResponse<IRemoteAttendanceReport>) =>
      res?.data?.result,
    retry: false,
  });

  const { mutate: markIn, isPending: inLoading } = useMutation({
    mutationKey: ['remoteAttendance/markIn'],
    mutationFn: () => axios.post('/v1/remoteAttendance/markIn'),
    onSuccess: (res: AxiosApiResponse<string>) => {
      if (res.data.status) {
        refetch();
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

  const { mutate: markOut, isPending: outLoading } = useMutation({
    mutationKey: ['remoteAttendance/markOut'],
    mutationFn: () => axios.post('/v1/remoteAttendance/markOut'),
    onSuccess: (res: AxiosApiResponse<string>) => {
      if (res.data.status) {
        refetch();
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
        if (remoteAttendanceData?.timeInAllowed) {
          setResetSwipeBtn(() => reset);
          markIn();
        } else if (remoteAttendanceData?.timeOutAllowed) {
          setResetSwipeBtn(() => reset);
          markOut();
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
    [remoteAttendanceData, markIn, markOut, taUser]
  );

  if (isError) {
    return (
      <ErrorWidget
        title={t('home.remoteWorkAttendance')}
        ContainerProps={{ mb: '$16' }}
        isLoading={isLoading || isRefetching}
        onReconnect={refetch}
      />
    );
  }

  if (!remoteAttendanceData?.remoteAttendanceAllowed) {
    return <></>;
  }

  return (
    <YStack f={1} h='$240' pos='relative' br='$4'>
      <Image
        br='$4'
        source={require('assets/images/remote-work.png')}
        pos='absolute'
        top='$0'
        b='$0'
        l='$0'
        r='$0'
        w='100%'
        h='100%'
      />
      <YStack w='100%' h='100%' px='$16' pt='$26' pb='$16'>
        <Typography size='$18' semiBold col='#00A2A0' mb='$15'>
          {t('home.remoteWorkAttendance')}
        </Typography>
        <XStack ai='center' jc='space-between' mb='$24'>
          <YStack ai='flex-start'>
            <Typography size='$14' col='#A3A3A3' mb='$12'>
              {t('home.signInTime')}
            </Typography>
            {isLoading ? (
              <DefaultSpinner />
            ) : (
              <Typography size='$20' semiBold>
                {remoteAttendanceData?.timeIn ?? '-- -- --'}
              </Typography>
            )}
          </YStack>
          <YStack ai='flex-start' paddingEnd='$10'>
            <Typography size='$14' col='#A3A3A3' mb='$12'>
              {t('home.signOutTime')}
            </Typography>
            {isLoading ? (
              <DefaultSpinner />
            ) : (
              <Typography size='$20' semiBold>
                {remoteAttendanceData?.timeOut ?? '-- -- --'}
              </Typography>
            )}
          </YStack>
        </XStack>
        <SwipeToContinueBtn
          disabled={
            !remoteAttendanceData?.timeInAllowed &&
            !remoteAttendanceData?.timeOutAllowed
          }
          isLoading={
            inLoading || outLoading || isLoading || isRefetching || taLoading
          }
          title={
            remoteAttendanceData?.timeOutAllowed
              ? t('home.swipeToCheckOut')
              : t('home.swipeToCheckIn')
          }
          startFrom={remoteAttendanceData?.timeOutAllowed ? 'right' : 'left'}
          color={remoteAttendanceData?.timeOutAllowed ? 'orange' : 'green'}
          onCompleteSwipe={onCompleteSwipe}
          ContainerProps={{
            mt: 'auto',
          }}
        />
      </YStack>
    </YStack>
  );
};

export default RemoteWorkAttendance;
