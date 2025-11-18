import {
  ChatIcon,
  DmtGptIconSvg,
  DmtHubIconSvg,
  ServicesIconSvg,
} from 'assets/icons';
import { router, usePathname } from 'expo-router';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { XStack, YStack } from 'tamagui';
import Typography from 'ui/typography';
import useGetTaUser from 'hooks/useGetTAUser';
import {
  useAderpCount,
  useDmtInboxCounts,
  useFusionCount,
  useHearingInboxCounts,
  useTAInboxCounts,
} from 'hooks/useInboxCounts';
import useGlobalState from 'states/global.state';
import useAderpPrivilledge from 'hooks/useAderpPriviledge';

const BottomTabNavigator = () => {
  const { bottom } = useSafeAreaInsets();
  const pathName = usePathname();
  const { t } = useTranslation();
  const { user, fusionToken } = useGlobalState();

  const { taUser } = useGetTaUser();

  const { aderpPrivilege } = useAderpPrivilledge();
  const { totalCounts: taCounts } = useTAInboxCounts({
    taEmployeeId: taUser?.taEmployeeId as number,
  });

    const showAderpTab = !!user?.empHrmsId && aderpPrivilege?.aderpInbox;
    const showFusionTab = !!fusionToken && aderpPrivilege?.oracleFusionInbox;

  const { totalCounts: dmtCounts } = useDmtInboxCounts();
  const { totalCounts: hearingCounts } = useHearingInboxCounts();
  const { totalCounts: aderpCounts } = useAderpCount({
    empHrmsId: user?.empHrmsId as number,
    enabled: showAderpTab,
  });
  const { totalCounts: fusionCounts } = useFusionCount({
    enabled: !!fusionToken && showFusionTab,
  });

  const totalCounts =
    taCounts + dmtCounts + hearingCounts + aderpCounts + fusionCounts;

  const btRoutesList = useMemo(() => {
    return [
      {
        id: '/private/home',
        label: 'tabNavigator.dmtHub',
        icon: DmtHubIconSvg,
        onPress: () => router.navigate('/private/home'),
      },
      {
        id: '/private/services',
        label: 'tabNavigator.services',
        icon: ServicesIconSvg,
        onPress: () => router.navigate('/private/services'),
      },
      {
        id: '/private/chatbot',
        label: 'tabNavigator.dmtGPT',
        icon: DmtGptIconSvg,
        onPress: () => router.navigate('/private/Chatbot'),
      },
      {
        id: '/private/inbox',
        label: 'tabNavigator.inboxs',
        icon: ChatIcon,
        onPress: () => router.navigate('/private/inbox'),
      },
    ];
  }, []);

  return (
    <XStack
      maxHeight='$100'
      w='100%'
      bg='white'
      btlr='$4'
      btrr='$4'
      shadowColor='#546374AD'
      shadowOpacity={0.32}
      shadowRadius='$15'
      shadowOffset={{
        width: '$0',
        height: '$-10',
      }}
      elevation={Platform.OS === 'android' ? 3 : 0}
      pb={bottom}
    >
      {btRoutesList.map((route, index) => (
        <YStack
          key={index}
          f={1}
          ai='center'
          jc='center'
          px='$2'
          py='$7'
          pos='relative'
          onPress={route.onPress}
        >
          {route.id === '/private/inbox' && totalCounts ? (
            <XStack
              minWidth='$22'
              minHeight='$22'
              p='$4'
              br='$13'
              ai='center'
              jc='center'
              aspectRatio={1}
              zi='$1'
              pos='absolute'
              t='$4'
              r='$16'
              bg='red'
            >
              <Typography size='$10' semiBold color='white'>
                {totalCounts}
              </Typography>
            </XStack>
          ) : null}
          <route.icon isActive={route.id.includes(pathName)} />
          <Typography
            $lgMobiles={{
              fontSize: '$14',
            }}
            size='$11'
            medium={route.id.includes(pathName)}
            col={route.id.includes(pathName) ? '$primary' : '#8C8C8C'}
            mt='$6'
            numberOfLines={1}
          >
            {t(route.label)}
          </Typography>
        </YStack>
      ))}
    </XStack>
  );
};

export default BottomTabNavigator;
