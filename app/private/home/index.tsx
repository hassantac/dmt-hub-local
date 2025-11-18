import { useQuery, useQueryClient } from '@tanstack/react-query';
import Announcements from 'components/home/Announcements';
import MyInboxSection from 'components/home/MyInboxSection';
import NewsSection from 'components/home/NewsSection';
import TimeAttendance from 'components/home/TimeAttendance';
import MyWidgets from 'components/widgets/MyWidgets';
import OfficeWidget from 'components/widgets/OfficeWidget';
import TasksWidget from 'components/widgets/TasksWidget';
import useGetTaUser from 'hooks/useGetTAUser';
import { useRef, useState } from 'react';
import { RefreshControl, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { XStack, YStack } from 'tamagui';
import BottomTabNavigator from 'ui/general/BottomTabNavigator';
import HomeHeader from 'ui/general/HomeHeader';
import CustomSkeleton from 'ui/general/CustomSkeleton';
import ProfileSkeleton from 'ui/general/ProfileSkeleton';
import ChairmanTaskWidget from 'components/widgets/ChairmanTaskWidget';
import UnderSecretaryTaskWidget from 'components/widgets/UnderSecretaryTaskWidget';
import BottomSheet from '@gorhom/bottom-sheet';
import AddNewTaskSheet from 'components/task/AddNewTaskSheet';
import RasedWidget from 'components/widgets/RasedWidget';
import HiveWidget from 'components/widgets/HiveWidget';
import axios from 'axios';
import {
  AxiosApiResponse,
  IApplicableHomeWidgetType,
} from 'types & schemas/common.types';
import { includes } from 'lodash';
import AskWidgets from 'components/widgets/AskWidgets';
import HiveStories from 'components/hive/HiveStories';
import CalendarWidget from 'components/widgets/CalendarWidget';
import CmsWidget from 'components/widgets/CmsWidget';
import useEffectOnce from 'hooks/useEffectOnce';
import ADERPWidget from 'components/widgets/ADERPWidget';
import PPCTaskWidget from 'components/widgets/PPCTaskWidget';
import { ITaskWidgetType } from 'types & schemas/task/task.types';
import ServicesWidgets from 'components/widgets/ServicesWidgets';

const Home = () => {
  const { top } = useSafeAreaInsets();
  const queryClient = useQueryClient();

  const bottomSheetRef = useRef<BottomSheet>(null);

  const { taUser, isLoading: isTaUserLoading } = useGetTaUser();

  const [isRefetching, setRefetching] = useState(false);
  const [widgetType, setWidgetType] = useState<ITaskWidgetType | null>(null);

  const { data: availableWidgets = [], isLoading: widgetLoading } = useQuery({
    queryKey: ['dmthub/applicableWidgets'],
    queryFn: async () => axios.get(`/v1/dmthub/applicableWidgets`),
    select: (res: AxiosApiResponse<IApplicableHomeWidgetType[]>) =>
      res?.data?.result?.map(val => val.widgetCode),
  });

  useEffectOnce(() => {
    (async function () {
      await queryClient.prefetchQuery({
        queryKey: ['dmthub/service/access'],
        queryFn: async () =>
          axios.get(`/v1/dmthub/service/access?serviceId=702`),
      });
      await queryClient.prefetchQuery({
        queryKey: ['hearing-inbox/vote/isAllowTab'],
        queryFn: async () => axios.get(`/v1/hearing-inbox/vote/isAllowTab`),
      });
    })();
  });

  const refetch = async () => {
    setRefetching(true);
    await Promise.all([
      queryClient.refetchQueries({ queryKey: ['dmthub/applicableWidgets'] }),
      queryClient.refetchQueries({ queryKey: ['ta/user/fetch'] }),
      queryClient.refetchQueries({ queryKey: ['announcements/list'] }),
      queryClient.refetchQueries({
        queryKey: ['ta/inbox', taUser?.taEmployeeId],
      }),
      queryClient.refetchQueries({
        queryKey: ['ta/inbox/count', taUser?.taEmployeeId],
      }),
      queryClient.refetchQueries({
        queryKey: ['chairmanOffice/count'],
      }),
      queryClient.refetchQueries({ queryKey: ['dmthub/inbox/count'] }),
      queryClient.refetchQueries({ queryKey: ['hearing-inbox/vote/count'] }),
      queryClient.refetchQueries({
        queryKey: ['ta/user/fetchSummary', taUser?.taEmployeeId],
      }),
      queryClient.refetchQueries({
        queryKey: ['drive-safe/mark-in/status'],
      }),
      queryClient.refetchQueries({
        queryKey: [
          'geoLocationAttendance/geofencingAttendanceAccess',
          taUser?.taEmployeeId,
        ],
      }),
      queryClient.refetchQueries({
        queryKey: ['remoteAttendance/remoteAttendanceAccess'],
      }),
      queryClient.refetchQueries({ queryKey: ['news/list'] }),
      queryClient.refetchQueries({
        queryKey: ['taskManagement/task/counts'],
      }),
      queryClient.refetchQueries({
        queryKey: ['chairmanOffice/showCDWidgetPrivilege'],
      }),
      queryClient.refetchQueries({
        queryKey: ['taskManagement/showUSWidgetPrivilege'],
      }),
      queryClient.refetchQueries({
        queryKey: ['taskManagement/widget/count'],
      }),
      queryClient.invalidateQueries({
        queryKey: ['notification/inApp/unReadCount'],
      }),
      queryClient.invalidateQueries({
        queryKey: ['hive/featureImages'],
      }),
      queryClient.invalidateQueries({
        queryKey: ['hive/story/list'],
      }),
      queryClient.invalidateQueries({
        queryKey: ['calendar/isAllow'],
      }),
      queryClient.invalidateQueries({
        queryKey: ['cms/documentInbox/count'],
      }),
      queryClient.invalidateQueries({
        queryKey: ['oracle-fusion/task/count'],
      }),
    ]);

    setRefetching(false);
  };
  const isLoading = isTaUserLoading || isRefetching || widgetLoading;
  return (
    <YStack f={1} pt={top} bg='white'>
      <HomeHeader />
      <ScrollView
        contentContainerStyle={{ flexGrow: 1, marginBottom: 24 }}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={isRefetching} onRefresh={refetch} />
        }
      >
        {isLoading ? (
          <>
            <YStack pt='$13' px='$16' pb='$15'>
              <CustomSkeleton height={163} borderRadius={16} />
            </YStack>
            <XStack f={1} jc='space-between' ml='$15' gap={10}>
              <ProfileSkeleton
                profileSize={36}
                containerWidth='70%'
                containerHeight={63}
              />
              <ProfileSkeleton
                profileSize={36}
                containerWidth='30%'
                containerHeight={63}
              />
            </XStack>
            <YStack pt='$13' px='$16'>
              <CustomSkeleton height={270} borderRadius={16} />
            </YStack>
            <YStack pt='$13' px='$16'>
              <CustomSkeleton height={270} borderRadius={16} />
            </YStack>
            <YStack py='$20' px='$16'>
              <CustomSkeleton height={100} borderRadius={16} />
              <CustomSkeleton height={100} borderRadius={16} />
            </YStack>
            <YStack px='$16'>
              <CustomSkeleton height={270} borderRadius={16} />
            </YStack>
          </>
        ) : (
          <>
            {includes(availableWidgets, 'HIVE') && (
              <YStack my='$10' px='$21' bg='white'>
                <HiveStories isHome />
              </YStack>
            )}

            <YStack pt='$13'>
              {includes(availableWidgets, 'CHAIRMAN_TASKS') && (
                <ChairmanTaskWidget ContainerProps={{ mb: '$24', px: '$16' }} />
              )}
              {includes(availableWidgets, 'UNDERSECRETARY_TASKS') && (
                <UnderSecretaryTaskWidget
                  bottomSheetRef={bottomSheetRef}
                  setWidgetType={setWidgetType}
                  ContainerProps={{ mb: '$24', px: '$16' }}
                />
              )}
              {includes(availableWidgets, 'PPC_TASK') && (
                <PPCTaskWidget
                  setWidgetType={setWidgetType}
                  bottomSheetRef={bottomSheetRef}
                  ContainerProps={{ mb: '$24', px: '$16' }}
                />
              )}
              {includes(availableWidgets, 'ADERP') && (
                <ADERPWidget ContainerProps={{ mb: '$24', px: '$16' }} />
              )}
              {includes(availableWidgets, 'ANNOUNCEMENTS') && (
                <Announcements ContainerProps={{ mb: '$24' }} />
              )}
              {includes(availableWidgets, 'FEATURED_INBOX') && (
                <MyInboxSection />
              )}
              {includes(availableWidgets, 'TA_SERVICES') && (
                <ServicesWidgets ContainerProps={{ mb: '$24' }} />
              )}
              <TimeAttendance
                ContainerProps={{ mb: '$24' }}
                availableWidgets={availableWidgets}
              />
              {includes(availableWidgets, 'CMS') && (
                <CmsWidget ContainerProps={{ mb: '$24', px: '$16' }} />
              )}
              {includes(availableWidgets, 'MEETINGS') && (
                <CalendarWidget ContainerProps={{ px: '$16' }} />
              )}
            </YStack>
            {includes(availableWidgets, 'NEWS') && <NewsSection />}
            {includes(availableWidgets, 'OFFICE_APPS') && (
              <OfficeWidget ContainerProps={{ mt: '$24' }} />
            )}
            <YStack px='$16'>
              {includes(availableWidgets, 'TASKS') && (
                <TasksWidget
                  widgetType='GeneralTask'
                  setWidgetType={setWidgetType}
                  ContainerProps={{ my: '$24' }}
                  bottomSheetRef={bottomSheetRef}
                />
              )}
            </YStack>
            <YStack px='$16'>
              <MyWidgets availableWidgets={availableWidgets} />
            </YStack>
            <AskWidgets
              availableWidgets={availableWidgets}
              ContainerProps={{ mb: '$20' }}
            />
            {includes(availableWidgets, 'RASED') && (
              <RasedWidget ContainerProps={{ mb: '$20', px: '$16' }} />
            )}
            {includes(availableWidgets, 'HIVE') && (
              <HiveWidget ContainerProps={{ mb: '$20', px: '$16' }} />
            )}
            <AddNewTaskSheet
              bottomSheetRef={bottomSheetRef}
              widgetType={widgetType}
            />
          </>
        )}
      </ScrollView>
      <BottomTabNavigator />
    </YStack>
  );
};

export default Home;
