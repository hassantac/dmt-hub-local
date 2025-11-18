import { useMutation, useQuery } from '@tanstack/react-query';
import { LocationIconSvg, LocationPinIconSvg } from 'assets/icons';
import axios from 'axios';
import { router } from 'expo-router';
import { useLocationCheck } from 'hooks/useLocationCheck';
import {
  useUserLocation,
  startLocationTracking,
  stopLocationTracking,
} from 'hooks/useUserLocation';
import { useCallback, useEffect, useState } from 'react';
import { Toast } from 'react-native-toast-notifications';
import { Image, XStack, YStack } from 'tamagui';
import {
  IGeoFencingAttendanceType,
  IGeoFencingMarkResponseType,
} from 'types & schemas/attendance.types';
import {
  AxiosApiResponse,
  AxiosErrorResponse,
} from 'types & schemas/common.types';
import SwipeToContinueBtn from 'ui/general/SwipeToContinueBtn';
import Typography from 'ui/typography';
import { toMercator } from '@turf/turf';
import { find } from 'lodash';
import useGetTaUser from 'hooks/useGetTAUser';
import useDialogState from 'states/dialog.state';
import { useTranslation } from 'react-i18next';

type IStateType = {
  timeInAllowed: boolean;
  timeOutAllowed: boolean;
  timeIn: string;
  timeOut: string;
};

const GeoFencingAttendance = () => {

  const { taUser, isLoading: taLoading } = useGetTaUser();
  const { setErrorDialog } = useDialogState();
  const [resetSwipeBtn, setResetSwipeBtn] = useState(() => () => {});
  const [t] = useTranslation();

  const [timeAttendanceData, setTimeAttendanceData] = useState<IStateType>({
    timeInAllowed: false,
    timeOutAllowed: false,
    timeIn: '',
    timeOut: '',
  });

  const { userLocation } = useUserLocation(
    Boolean(!!timeAttendanceData?.timeIn && !!timeAttendanceData?.timeOut)
  );

  const {
    data: attendanceData,
    isLoading,
    refetch,
    isRefetching,
  } = useQuery({
    queryKey: [
      'geoLocationAttendance/geofencingAttendanceAccess',
      taUser?.taEmployeeId,
    ],
    queryFn: async () =>
      axios.get(
        `/v1/geoLocationAttendance/geofencingAttendanceAccess?taEmployeeId=${taUser?.taEmployeeId}`,
        {
          headers: {
            disable_auto_translation: 'true',
          },
        }
      ),
    select: (res: AxiosApiResponse<IGeoFencingAttendanceType>) =>
      res?.data?.result,
    enabled: Boolean(!!taUser && !!taUser?.taEmployeeId),
  });



  useEffect(() => {
    if (!!attendanceData) {
      setTimeAttendanceData({
        timeIn: attendanceData?.timeIn,
        timeInAllowed: attendanceData?.timeInAllowed,
        timeOut: attendanceData?.timeOut,
        timeOutAllowed: attendanceData?.timeOutAllowed,
      });
    }
  }, [attendanceData]);

  const handleStartTracking = async () => {
    await startLocationTracking();
  };

  const handleStopTracking = () => {
    stopLocationTracking();
  };

  useEffect(() => {
    if (attendanceData?.timeIn && attendanceData?.timeOut) {
      handleStopTracking();
    } else {
      handleStartTracking();
    }
  }, [attendanceData]);

  const { isInside: isUserInside, locationId } = useLocationCheck(
    userLocation,
    attendanceData?.gfLocations ?? []
  );

  const convertCoordsInArchGis = () => {
    if (!userLocation) return null;

    const { latitude, longitude } = userLocation;
    const point = {
      type: 'Point',
      coordinates: [longitude, latitude],
    };
    const mercatorPoint = toMercator(point);
    return mercatorPoint;
  };

  const { mutate: markIn, isPending: inLoading } = useMutation({
    mutationKey: ['geoLocationAttendance/markIn'],
    mutationFn: () => {
      const arcPoints = convertCoordsInArchGis();
      return axios.post('/v1/geoLocationAttendance/markIn', {
        locationCoordinates: arcPoints?.coordinates?.toString(),
        locationId: locationId,
      });
    },
    onSuccess: (res: AxiosApiResponse<IGeoFencingMarkResponseType>) => {
      if (res.data.status) {
        setTimeAttendanceData({
          ...timeAttendanceData,
          timeIn: res?.data?.result?.actionTime,
          timeInAllowed: res?.data?.result?.timeInAllowed,
          timeOutAllowed: res?.data?.result?.timeOutAllowed,
        });

        refetch();
        setResetSwipeBtn(() => {});
      } else {
        Toast.show(res?.data?.error?.message_En || '', {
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
    mutationKey: ['geoLocationAttendance/markOut'],
    mutationFn: () => {
      const arcPoints = convertCoordsInArchGis();
      return axios.post('/v1/geoLocationAttendance/markOut', {
        locationCoordinates: arcPoints?.coordinates?.toString(),
        locationId: locationId,
      });
    },
    onSuccess: (res: AxiosApiResponse<IGeoFencingMarkResponseType>) => {
      if (res.data.status) {
        setTimeAttendanceData({
          ...timeAttendanceData,
          timeOut: res?.data?.result?.actionTime,
          timeInAllowed: res?.data?.result?.timeInAllowed,
          timeOutAllowed: res?.data?.result?.timeOutAllowed,
        });
        refetch();
        setResetSwipeBtn(() => {});
      } else {
        Toast.show(res?.data?.error?.message_En ?? '', {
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
        if (attendanceData?.timeInAllowed) {
          setResetSwipeBtn(() => reset);
          markIn();
        } else if (attendanceData?.timeOutAllowed) {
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
    [attendanceData, markIn, markOut, taUser]
  );

  if (!isLoading && !attendanceData?.attendanceAllowed) {
    return <></>;
  }

  return (
    <YStack
      f={1}
      h='$255'
      pos='relative'
      br='$4'
      mb='$16'
      onPress={() => router.navigate('/private/geoFencingMap')}
    >
      <XStack pos='absolute' top='$0' b='$0' l='$0' r='$0' br='$4'>
        <Image
          br='$4'
          source={require('assets/images/check-out.png')}
          w='100%'
          h='100%'
        />
      </XStack>

      <YStack w='100%' h='100%' p='$16'>
        <YStack f={1} jc='space-between' mb='$16'>
          <XStack ai='center' jc='space-between' gap='$10'>
            <Typography size='$18' semiBold col='#00A2A0' mb='$5'>
              {t('home.taGeofencing')}
            </Typography>
            <XStack ai='center' gap='$8'>
              <LocationIconSvg />
              <Typography size='$12' medium color='#434343'>
                {t('home.viewDetails')}
              </Typography>
            </XStack>
          </XStack>
          {isUserInside && locationId ? (
            <XStack ai='center' gap='$6' mb='$33'>
              <LocationPinIconSvg />
              <Typography size='$12' medium col='#E52323'>
                {find(attendanceData?.gfLocations, { locationId })?.locNameEn}
              </Typography>
            </XStack>
          ) : null}
          <XStack ai='center' jc='space-between' mb='$24'>
            <YStack ai='flex-start'>
              <Typography size='$14' col='#A3A3A3' mb='$12'>
                {t('home.checkIn')}
              </Typography>
              <Typography size='$20' semiBold>
                {timeAttendanceData?.timeIn
                  ? timeAttendanceData?.timeIn
                  : '-- -- --'}
              </Typography>
            </YStack>
            <YStack ai='flex-start' paddingEnd='$10'>
              <Typography size='$14' col='#A3A3A3' mb='$12'>
                {t('home.checkOut')}
              </Typography>
              <Typography size='$20' semiBold>
                {timeAttendanceData?.timeOut
                  ? timeAttendanceData?.timeOut
                  : '-- -- --'}
              </Typography>
            </YStack>
          </XStack>
        </YStack>
        <SwipeToContinueBtn
          disabled={
            (!timeAttendanceData?.timeInAllowed &&
              !timeAttendanceData?.timeOutAllowed) ||
            !isUserInside
          }
          isLoading={
            inLoading || outLoading || isLoading || isRefetching || taLoading
          }
          title={
            timeAttendanceData?.timeOutAllowed
              ? t('home.swipeToCheckOut')
              : t('home.swipeToCheckIn')
          }
          startFrom={timeAttendanceData?.timeOutAllowed ? 'right' : 'left'}
          color={timeAttendanceData?.timeOutAllowed ? 'orange' : 'green'}
          onCompleteSwipe={onCompleteSwipe}
          ContainerProps={{
            mt: 'auto',
          }}
        />
      </YStack>
    </YStack>
  );
};

export default GeoFencingAttendance;
