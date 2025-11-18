import {
  CalendarFillIcon,
  CalenderIconSVG,
  LeaveRequestIconSvg,
  NoteEditIconSVG,
  PaySlipIconSvg,
  RemoteWorkPermissionIconSvg,
  SalaryCertificateIconSvg,
  SearchIconSVG,
  SecurityIconSvg,
  SubtractIcon,
  TASummaryIcon,
} from 'assets/icons';
import { Href, router } from 'expo-router';
import useGetTaUser from 'hooks/useGetTAUser';
import { ReactNode, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import useDialogState from 'states/dialog.state';
import { ScrollView, XStack, YStack } from 'tamagui';
import TextField from 'ui/forms/TextField';
import BottomTabNavigator from 'ui/general/BottomTabNavigator';
import PrimaryHeader from 'ui/general/PrimaryHeader';
import Typography from 'ui/typography';
import CustomSkeleton from 'ui/general/CustomSkeleton';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { AxiosApiResponse } from 'types & schemas/common.types';
import useGlobalState from 'states/global.state';

const services = () => {
  const { top } = useSafeAreaInsets();
  const { taUser, isLoading } = useGetTaUser();

  const { setErrorDialog } = useDialogState();
  const [activeTab, setActiveTab] = useState<'TA' | 'ADERP'>('TA');
  const [search, setSearch] = useState('');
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

  const tabs: { id: 'TA' | 'ADERP'; title: string; Icon: ReactNode }[] = [
    {
      id: 'TA',
      title: t('services.timeAttendance'),
      Icon: (
        <CalendarFillIcon color={activeTab === 'TA' ? '#00A2A0' : '#656565'} />
      ),
    },
    ...(showFusionTab
      ? [
          {
            id: 'ADERP' as 'ADERP',
            title: t('inbox.fusion'),
            Icon: (
              <CalendarFillIcon
                color={activeTab === 'ADERP' ? '#00A2A0' : '#656565'}
              />
            ),
          },
        ]
      : []),
  ];

  const services = useMemo(
    () =>
      [
        ...(activeTab === 'TA'
          ? [
              {
                url: '/private/services/requestPermission',
                title: t('services.requestPermission'),
                icon: <SecurityIconSvg />,
                checkTa: true,
              },
              {
                url: '/private/services/manualRequest',
                title: t('services.manualRequest'),
                icon: <NoteEditIconSVG />,
                checkTa: true,
              },
              {
                url: '/private/services/attendanceViolation',
                title: t('services.attendanceViolation'),
                icon: <CalenderIconSVG />,
                checkTa: true,
              },
              {
                url: '/private/services/summary',
                title: t('services.summary'),
                icon: <TASummaryIcon />,
                checkTa: true,
              },
              {
                url: '/private/services/report',
                title: t('services.attendanceReports'),
                icon: <SubtractIcon />,
                checkTa: true,
              },
              ...(remoteWorkAvailable
                ? [
                    {
                      url: '/private/services/remoteWorkPermission',
                      title: t('services.remoteWorkPermission'),
                      icon: <RemoteWorkPermissionIconSvg />,
                      checkTa: false,
                    },
                  ]
                : []),
            ]
          : [
              {
                url: '/private/services/leaveRequest',
                title: t('services.leavesRequest'),
                icon: <LeaveRequestIconSvg />,
                checkTa: false,
              },
              {
                url: '/private/services/salaryCertificate',
                title: t('services.salaryCertificate'),
                icon: <SalaryCertificateIconSvg />,
                checkTa: false,
              },
              {
                url: '/private/services/paySlip',
                title: t('services.paySlip'),
                icon: <PaySlipIconSvg />,
                checkTa: false,
              },
            ]),
      ].filter(val => val.title?.includes(search)),
    [search, remoteWorkAvailable, activeTab]
  );

  return (
    <YStack f={1} pt={top} bg='white'>
      <PrimaryHeader hasBackBtn={false} title={t('services.services')} />
      <ScrollView
        contentContainerStyle={{
          flexGrow: 1,
          mb: '$20',
          $lgMobiles: { mb: '$24' },
        }}
        showsVerticalScrollIndicator={false}
      >
        {isLoading ? (
          <>
            <YStack px='$16'>
              <CustomSkeleton height={40} width='100%' borderRadius={10} />
            </YStack>
            <XStack
              px='$16'
              mt='$10'
              gap='$8'
              f={1}
              jc='space-between'
              flexWrap='wrap'
            >
              <CustomSkeleton
                height={115}
                width='30.5%'
                borderRadius={12}
                marginBottom={10}
              />
              <CustomSkeleton
                height={115}
                width='30.5%'
                borderRadius={12}
                marginBottom={10}
              />
              <CustomSkeleton
                height={115}
                width='30.5%'
                borderRadius={12}
                marginBottom={10}
              />
              <CustomSkeleton
                height={115}
                width='30.5%'
                borderRadius={12}
                marginBottom={10}
              />
              <CustomSkeleton
                height={115}
                width='30.5%'
                borderRadius={12}
                marginBottom={10}
              />
              <CustomSkeleton
                height={115}
                width='30.5%'
                borderRadius={12}
                marginBottom={10}
              />
            </XStack>
          </>
        ) : (
          <YStack px='$16'>
            <TextField
              value={search}
              onChangeText={setSearch}
              startIcon={<SearchIconSVG />}
              bg='#F7F7F7'
              variant='medium'
              placeholder={t('services.searchForServices')}
              placeholderTextColor='#707070'
              ContainerProps={{
                mb: '$20',
                $lgMobiles: { mb: '$24', mt: '$24' },
              }}
              borderColor='#E8E8E8'
              height='$45'
              fontSize='$14'
              col='black'
              px='$10'
              py='$12'
              br='$3'
            />
            <YStack f={1}>
              <XStack ai='flex-start' bbw='$1' bbc='#E4E4E4'>
                {tabs.map(val => (
                  <YStack
                    ai='center'
                    key={val.id}
                    onPress={() => {
                      if (activeTab !== val.id) {
                        setActiveTab(val.id);
                      }
                    }}
                  >
                    {val.Icon}
                    <XStack
                      pb='$12'
                      bbw='$5'
                      bbc={activeTab === val.id ? '$primary' : 'transparent'}
                    >
                      <Typography
                        px='$10'
                        size='$12'
                        medium
                        col={activeTab === val.id ? '$primary' : '#585858'}
                      >
                        {val.title}
                      </Typography>
                    </XStack>
                  </YStack>
                ))}
              </XStack>
              <XStack
                px='$-2'
                mt='$20'
                $lgMobiles={{ mt: '$30' }}
                f={1}
                flexWrap='wrap'
              >
                {services.map(val => (
                  <YStack key={val.url} w='33.3%' px='$4' mb='$8'>
                    <YStack
                      f={1}
                      minHeight='$119'
                      bg='#F8F8F8'
                      px='$6'
                      pt='$15'
                      pb='$22'
                      ai='center'
                      jc='center'
                      br='$3'
                      disabled={isLoading}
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
                      <XStack mb='$12'>{val.icon}</XStack>
                      <Typography size='$12' medium ta='center'>
                        {val.title}
                      </Typography>
                    </YStack>
                  </YStack>
                ))}
              </XStack>
            </YStack>
          </YStack>
        )}
      </ScrollView>
      <BottomTabNavigator />
    </YStack>
  );
};

export default services;
