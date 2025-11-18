import { FC } from 'react';
import { YStack, YStackProps } from 'tamagui';
import Typography from 'ui/typography';
import SafeDriveAttendance from './SafeDriveAttendence';
import GeoFencingAttendance from './GeoFencingAttendance';
import RemoteWorkAttendance from './RemoteWorkAttendance';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import {
  AxiosApiResponse,
  IApplicableHomeWidgetType,
} from 'types & schemas/common.types';
import { IGeoFencingAttendanceType } from 'types & schemas/attendance.types';
import useGetTaUser from 'hooks/useGetTAUser';
import { useTranslation } from 'react-i18next';
import { includes } from 'lodash';
import ErrorWidget from 'components/widgets/ErrorWidget';

type IPropsType = {
  ContainerProps?: YStackProps;
  availableWidgets?: IApplicableHomeWidgetType['widgetCode'][];
};

const TimeAttendance: FC<IPropsType> = ({
  ContainerProps = {},
  availableWidgets = [],
}) => {
  const { taUser } = useGetTaUser();
  const [t] = useTranslation();
  const {
    data: geoFencingData,
    isError,
    isLoading,
    isRefetching,
    refetch,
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
    retry: false,
    enabled: Boolean(!!taUser && !!taUser?.taEmployeeId),
  });

  if (
    !includes(availableWidgets, 'TA_DRIVE_SAFE') &&
    !includes(availableWidgets, 'TA_GEOFENCING') &&
    !includes(availableWidgets, 'TA_REMOTE')
  ) {
    return <></>;
  }

  return (
    <YStack px='$16' {...ContainerProps}>
      <YStack ai={'flex-start'}>
        <Typography size='$18' semiBold mb='$16'>
          {t('home.timeAttendance')}
        </Typography>
      </YStack>
      {includes(availableWidgets, 'TA_DRIVE_SAFE') && <SafeDriveAttendance />}
      {geoFencingData?.attendanceAllowed &&
      includes(availableWidgets, 'TA_GEOFENCING') ? (
        <GeoFencingAttendance />
      ) : isError ? (
        <ErrorWidget
          title={t('home.taGeofencing')}
          ContainerProps={{ mb: '$16' }}
          isLoading={isLoading || isRefetching}
          onReconnect={refetch}
        />
      ) : null}
      {includes(availableWidgets, 'TA_REMOTE') && <RemoteWorkAttendance />}
    </YStack>
  );
};

export default TimeAttendance;
