import { useQuery } from '@tanstack/react-query';
import {
  ADERPTabIconSVG,
  CalendarFillIcon,
  CrossWhiteSmIconSvg,
  DmtInboxIcon,
  HearingInboxIcon,
} from 'assets/icons';
import axios from 'axios';
import ADERPTab from 'components/inbox/ADERPTab';
import FusionTab from 'components/inbox/FusionTab';
import HearingInboxTab from 'components/inbox/HearingInboxTab';
import InboxFilter from 'components/inbox/inboxFilters';
import MyInboxDmtTab from 'components/inbox/MyInboxDmtTab';
import MyInboxTATab from 'components/inbox/MyInboxTaTab';
import { useLocalSearchParams } from 'expo-router';
import useAderpPrivilledge from 'hooks/useAderpPriviledge';
import useGetTaUser from 'hooks/useGetTAUser';
import {
  useAderpCount,
  useDmtInboxCounts,
  useFusionCount,
  useHearingInboxCounts,
  useTAInboxCounts,
} from 'hooks/useInboxCounts';
import { find } from 'lodash';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ScrollView } from 'react-native-gesture-handler';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import useGlobalState from 'states/global.state';
import { Stack, XStack, YStack } from 'tamagui';
import { AxiosApiResponse } from 'types & schemas/common.types';
import { ITAFilterType } from 'types & schemas/inbox/inbox.types';
import BottomTabNavigator from 'ui/general/BottomTabNavigator';
import LanguageContentSwitcher from 'ui/general/LanguageContentSwitcher';
import PrimaryHeader from 'ui/general/PrimaryHeader';
import Typography from 'ui/typography';
import { screenWidth } from 'utils/screenDimensions';

type IParamsType = {
  resetFilters?: 'true';
  activeTab?: string;
  isFormWidget?: 'true';
};

const Inbox = () => {
  const { top } = useSafeAreaInsets();
  const [t] = useTranslation();
  const scrollViewRef = useRef<ScrollView>(null);
  const { taUser } = useGetTaUser();
  const { user, fusionToken } = useGlobalState();

  const { data: hearingInboxPrivilege } = useQuery({
    queryKey: ['hearing-inbox/vote/isAllowTab'],
    queryFn: async () => axios.get(`/v1/hearing-inbox/vote/isAllowTab`),
    select: (res: AxiosApiResponse<boolean>) => {
      return res.data.result;
    },
  });

  const { aderpPrivilege } = useAderpPrivilledge();

  const { totalCounts: taCounts } = useTAInboxCounts({
    taEmployeeId: taUser?.taEmployeeId as number,
  });
  const { totalCounts: dmtCounts } = useDmtInboxCounts();
  const { totalCounts: aderpCounts } = useAderpCount({
    empHrmsId: user?.empHrmsId as number,
    enabled: aderpPrivilege?.aderpInbox,
  });
  const { totalCounts: hearingCounts } = useHearingInboxCounts();
  const { totalCounts: fusionCounts } = useFusionCount({
    enabled: !!fusionToken,
  });

  const { resetFilters, activeTab, isFormWidget } =
    useLocalSearchParams<IParamsType>();

  const [selectedTab, setSelectedTab] = useState(activeTab ?? '1');
  const [filtersData, setFiltersData] = useState<ITAFilterType[]>([]);
  const [selectedStatus, setSelectedStatus] = useState('');

  useEffect(() => {
    if (resetFilters && resetFilters === 'true') {
      setSelectedStatus('');
    }
  }, [resetFilters]);

  useEffect(() => {
    if (isFormWidget && isFormWidget === 'true') {
      scrollViewRef.current?.scrollToEnd({ animated: true });
    }
  }, [isFormWidget]);

  const showAderpTab = !!user?.empHrmsId && aderpPrivilege?.aderpInbox;
  const showFusionTab = !!fusionToken && aderpPrivilege?.oracleFusionInbox;

  const menusList = useMemo(
    () => [
      {
        id: '1',
        title: `${t('services.timeAttendance')}`,
        count: taCounts,
        icon: (
          <CalendarFillIcon
            color={selectedTab === '1' ? '#00A2A0' : '#5F5F5F'}
          />
        ),
        Component: (
          <MyInboxTATab
            selectedStatus={selectedStatus}
            setFiltersData={setFiltersData}
          />
        ),
      },
      {
        id: '2',
        title: `${t('services.dmtHum')}`,
        count: dmtCounts,
        icon: (
          <DmtInboxIcon color={selectedTab === '2' ? '#00A2A0' : '#5F5F5F'} />
        ),
        Component: (
          <MyInboxDmtTab
            selectedStatus={selectedStatus}
            setFiltersData={setFiltersData}
          />
        ),
      },
      ...(hearingInboxPrivilege
        ? [
            {
              id: '3',
              title: `${t('inbox.hearings')}`,
              count: hearingCounts,
              icon: (
                <HearingInboxIcon
                  color={selectedTab === '3' ? '#00A2A0' : '#5F5F5F'}
                />
              ),
              Component: (
                <HearingInboxTab
                  selectedStatus={selectedStatus}
                  setFiltersData={setFiltersData}
                />
              ),
            },
          ]
        : []),
      ...(showAderpTab
        ? [
            {
              id: '6',
              title: `${t('services.ADERP')}`,
              count: aderpCounts,
              icon: (
                <ADERPTabIconSVG
                  color={selectedTab === '6' ? '#00A2A0' : '#5F5F5F'}
                />
              ),
              Component: (
                <ADERPTab
                  selectedWFType={selectedStatus}
                  setFiltersData={setFiltersData}
                />
              ),
            },
          ]
        : []),
      ...(!!showFusionTab
        ? [
            {
              id: '8',
              title: `${t('inbox.fusion')}`,
              count: fusionCounts,
              icon: (
                <ADERPTabIconSVG
                  color={selectedTab === '8' ? '#00A2A0' : '#5F5F5F'}
                />
              ),
              Component: (
                <FusionTab
                  selectedStatus={selectedStatus}
                  setFiltersData={setFiltersData}
                />
              ),
            },
          ]
        : []),
    ],
    [
      selectedTab,
      filtersData,
      selectedStatus,
      taCounts,
      dmtCounts,
      hearingCounts,
      aderpCounts,
      hearingInboxPrivilege,
      showAderpTab,
      fusionCounts,
      showFusionTab,
    ]
  );

  const Component = find(menusList, { id: selectedTab })?.Component ?? null;

  const menuWidth = Math.max(130, screenWidth / Math.min(3, menusList.length));

  return (
    <YStack
      f={1}
      pt={top}
      bg='white'
      minHeight='$100'
      minWidth='$2'
      pos='relative'
    >
      <PrimaryHeader
        hasBackBtn={false}
        title={t('services.myInbox')}
        hasRightAction
        rightAction={
          <InboxFilter
            filtersList={filtersData}
            selectedStatus={selectedStatus}
            setSelectedStatus={setSelectedStatus}
          />
        }
        zi='$2'
      />
      <YStack px='$16' py='$10'>
        <XStack w='100%' ai='flex-start' bbw='$1' bbc='#E4E4E4'>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            ref={scrollViewRef}
          >
            {menusList.map(val => (
              <YStack
                key={val.id}
                w={menuWidth}
                ai='center'
                onPress={() => {
                  if (val.id === selectedTab) return;
                  setFiltersData([]);
                  setSelectedStatus('');
                  setTimeout(() => {
                    setSelectedTab(val.id);
                  }, 0);
                }}
              >
                <Stack pos='relative'>
                  {val.icon}
                  {val.count ? (
                    <XStack
                      minWidth='$22'
                      minHeight='$22'
                      br='$13'
                      aspectRatio={1}
                      p='$4'
                      bg='red'
                      ai='center'
                      jc='center'
                      pos='absolute'
                      t='$0'
                      r='$-30'
                    >
                      <Typography m='$0' p='$0' size='$12' col='#fff'>
                        {val?.count ?? 0}
                      </Typography>
                    </XStack>
                  ) : null}
                </Stack>

                <XStack
                  gap='$6'
                  mt='$6'
                  w='100%'
                  ai='center'
                  jc='center'
                  pb='$12'
                  bbw='$5'
                  bbc={val.id === selectedTab ? '$primary' : 'transparent'}
                >
                  <Typography
                    px='$10'
                    size='$12'
                    medium
                    col={val.id === selectedTab ? '$primary' : '#898989'}
                  >
                    {val.title}
                  </Typography>
                </XStack>
              </YStack>
            ))}
          </ScrollView>
        </XStack>
        <XStack w='100%' pt='$15' pb='$5' ai='center' jc='flex-start'>
          {selectedStatus && filtersData?.length > 0 ? (
            <XStack ai='center' bg='$primary' px='$8' py='$5' br='$2'>
              <Typography size='$14' col='white'>
                <LanguageContentSwitcher
                  titleEn={
                    find(filtersData, { value: selectedStatus })?.labelEn
                  }
                  titleAr={
                    find(filtersData, { value: selectedStatus })?.labelAr
                  }
                />
              </Typography>
              <XStack paddingStart='$10' onPress={() => setSelectedStatus('')}>
                <CrossWhiteSmIconSvg />
              </XStack>
            </XStack>
          ) : null}
        </XStack>
      </YStack>
      <YStack px='$16' flexGrow={1}>
        {!!Component ? Component : <></>}
      </YStack>
      <BottomTabNavigator />
    </YStack>
  );
};

export default Inbox;
