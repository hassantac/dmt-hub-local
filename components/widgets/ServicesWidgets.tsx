import {
  LeaveRequestWidgetIcon,
  ManualEntryRequestWidgetIcon,
  PaySlipIconSvg,
  RemoteWorkPermissionWidgetIcon,
  RequestPermissionWidgetIcon,
  SalaryCertificateWidgetIcon,
} from 'assets/icons';
import { FC, useMemo } from 'react';
import { YStack, YStackProps } from 'tamagui';
import Typography from 'ui/typography';
import { useTranslation } from 'react-i18next';
import { AxiosApiResponse } from 'types & schemas/common.types';
import useGetTaUser from 'hooks/useGetTAUser';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { Href, router } from 'expo-router';
import useDialogState from 'states/dialog.state';
import useGlobalState from 'states/global.state';
import { ScrollView } from 'react-native';

type IPropsType = {
  ContainerProps?: YStackProps;
};

const ServicesWidgets: FC<IPropsType> = ({ ContainerProps = {} }) => {
  const { setErrorDialog } = useDialogState();
  const { taUser } = useGetTaUser();
  const [t] = useTranslation();

  const { fusionToken } = useGlobalState();

  const { data: remoteWorkAvailable = false } = useQuery({
    queryKey: ['dmthub/service/access'],
    queryFn: async () => axios.get(`/v1/dmthub/service/access?serviceId=702`),
    select: (res: AxiosApiResponse<boolean>) => res?.data?.result,
  });

  const { data: aderpVisibility = false } = useQuery({
    queryKey: ['oracle-fusion/service/visibility'],
    queryFn: async () => axios.get(`/v1/oracle-fusion/service/visibility`),
    select: (res: AxiosApiResponse<boolean>) => res?.data?.result,
  });

  const showFusionTab = !!fusionToken && aderpVisibility;

  const services = useMemo(
    () => [
      ...(showFusionTab
        ? [
            {
              url: '/private/services/leaveRequest',
              title: t('services.leavesRequest'),
              icon: <LeaveRequestWidgetIcon />,
              checkTa: false,
            },
            {
              url: '/private/services/salaryCertificate',
              title: t('services.salaryCertificate'),
              icon: <SalaryCertificateWidgetIcon />,
              checkTa: false,
            },
            {
              url: '/private/services/paySlip',
              title: t('services.paySlip'),
              icon: <PaySlipIconSvg />,
              checkTa: false,
            },
          ]
        : []),
      {
        url: '/private/services/requestPermission',
        title: t('services.requestPermission'),
        icon: <RequestPermissionWidgetIcon />,
        checkTa: true,
      },
      {
        url: '/private/services/manualRequest',
        title: t('services.manualRequest'),
        icon: <ManualEntryRequestWidgetIcon />,
        checkTa: true,
      },
      ...(remoteWorkAvailable
        ? [
            {
              url: '/private/services/remoteWorkPermission',
              title: t('services.remoteWorkPermission'),
              icon: <RemoteWorkPermissionWidgetIcon />,
              checkTa: false,
            },
          ]
        : []),
    ],
    [remoteWorkAvailable, showFusionTab]
  );

  return (
    <YStack {...ContainerProps}>
      <YStack ai={'flex-start'} px='$16'>
        <Typography size='$18' semiBold mb='$16'>
          {t('services.services')}
        </Typography>
      </YStack>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        {services?.map((val, idx) => (
          <YStack
            f={1}
            h='$99'
            w='$100'
            marginEnd='$12'
            marginStart={idx === 0 ? '$16' : '$0'}
            br='$3'
            p='$10'
            bg='#F9F9F9'
            gap='$10'
            onPress={() => {
              if (val.checkTa) {
                if (taUser?.active === 1) {
                  router.navigate(val.url as Href<string>);
                } else if (taUser?.active === 0) {
                  setErrorDialog({
                    open: true,
                    message: t('toast.nonActiveTaUserMessage'),
                    btnText: t('message.ok'),
                  });
                } else {
                  setErrorDialog({
                    open: true,
                    message: t('toast.statusFalseTaUserMessage'),
                    btnText: t('message.ok'),
                  });
                }
              } else {
                router.navigate(val.url as Href<string>);
              }
            }}
          >
            {val?.icon}
            <Typography size='$12' medium col='#000000' numberOfLines={2}>
              {val?.title}
            </Typography>
          </YStack>
        ))}
      </ScrollView>
    </YStack>
  );
};

export default ServicesWidgets;
