import useAderpPrivilledge from 'hooks/useAderpPriviledge';
import useEffectOnce from 'hooks/useEffectOnce';
import { useAderpCount, useFusionCount } from 'hooks/useInboxCounts';
import { FC, useState } from 'react';
import useGlobalState from 'states/global.state';
import FetchFusionToken from 'utils/fetchFusionToken';
import ErrorWidget from './ErrorWidget';
import { useTranslation } from 'react-i18next';
import { Image, Stack, XStack, YStack, YStackProps } from 'tamagui';
import i18n from 'utils/i18n';
import Typography from 'ui/typography';
import { router } from 'expo-router';
import DefaultSpinner from 'ui/spinner/DefaultSpinner';

interface IPropsType {
  ContainerProps?: YStackProps;
}

const ADERPWidget: FC<IPropsType> = ({ ContainerProps }) => {
  const { t } = useTranslation();
  const { user, fusionToken } = useGlobalState();
  const [isError, setIsError] = useState(false);

  const {
    aderpPrivilege,
    isError: aderpError,
    refetch,
  } = useAderpPrivilledge();

   const showAderpTab = !!user?.empHrmsId && aderpPrivilege?.aderpInbox;
   const showFusionTab = !!fusionToken && aderpPrivilege?.oracleFusionInbox;

   const { totalCounts: aderpCounts, isLoading: aderpLoading } = useAderpCount({
     empHrmsId: user?.empHrmsId as number,
     enabled: showAderpTab,
   });

   const { totalCounts: fusionCounts, isLoading: fusionLoading } =
     useFusionCount({
       enabled: !!fusionToken && showFusionTab,
     });

   useEffectOnce(() => {
     (async function () {
       await FetchFusionToken(
         () => {},
         () => {},
         () => {
           setIsError(true);
         }
       );
     })();
   });

  

  if (isError && aderpError) {
    return (
      <ErrorWidget
        title={t('services.ADERP')}
        ContainerProps={ContainerProps}
        onReconnect={() => {
          FetchFusionToken(
            () => {
              setIsError(false);
            },
            () => {
              setIsError(false);
            },
            () => {
              setIsError(true);
            }
          );
          refetch();
        }}
      />
    );
  }

  if (!showAderpTab && !showFusionTab) {
    return <></>;
  }

  return (
    <YStack {...ContainerProps}>
      <YStack f={1} pos='relative' br='$4'>
        <XStack pos='absolute' top='$0' b='$0' l='$0' r='$0' br='$4'>
          <Image
            br='$4'
            source={require('assets/images/aderp-bg.png')}
            w='100%'
            h='100%'
            scaleX={i18n.language === 'ar' ? -1 : 1}
          />
        </XStack>
        <YStack h='100%' w='100%' px='$18' pt='$22' pb='$16'>
          <Image
            source={require('assets/images/aderp-logo.png')}
            w='$110'
            h='$34'
          />
          <YStack gap='$9' mt='$18' w='100%'>
            {showAderpTab && (
              <XStack
                py='$7'
                px='$6'
                gap='$16'
                ai='center'
                bg='#FFFFFF'
                br='$2'
                onPress={() => {
                  router.navigate({
                    pathname: '/private/inbox',
                    params: {
                      activeTab: '6',
                      isFormWidget: 'true',
                    },
                  });
                }}
              >
                <Stack w='$3' h='100%' bg='#0093F9' />
                <XStack f={1} ai='center'>
                  <Typography size='$14' semiBold col='#000'>
                    {t('services.ADERP')}
                  </Typography>
                </XStack>
                <XStack
                  width='$20'
                  height='$20'
                  p='$4'
                  br='$13'
                  ai='center'
                  jc='center'
                  aspectRatio={1}
                  zi='$1'
                  bg='#FF0A0A'
                >
                  {aderpLoading ? (
                    <DefaultSpinner size={18} color='#fff' />
                  ) : (
                    <Typography size='$11' semiBold color='#fff'>
                      {aderpCounts || 0}
                    </Typography>
                  )}
                </XStack>
              </XStack>
            )}
            {showFusionTab && (
              <XStack
                py='$7'
                px='$6'
                gap='$16'
                ai='center'
                bg='#FFFFFF'
                br='$2'
                onPress={() => {
                  router.navigate({
                    pathname: '/private/inbox',
                    params: {
                      activeTab: '8',
                      isFormWidget: 'true',
                    },
                  });
                }}
              >
                <Stack w='$3' h='100%' bg='#0093F9' />
                <XStack f={1} ai='center'>
                  <Typography size='$14' semiBold col='#000'>
                    {t('inbox.fusion')}
                  </Typography>
                </XStack>
                <XStack
                  width='$20'
                  height='$20'
                  p='$4'
                  br='$13'
                  ai='center'
                  jc='center'
                  aspectRatio={1}
                  zi='$1'
                  bg='#FF0A0A'
                >
                  {fusionLoading ? (
                    <DefaultSpinner size={18} color='#fff' />
                  ) : (
                    <Typography size='$11' semiBold color='#fff'>
                      {fusionCounts || 0}
                    </Typography>
                  )}
                </XStack>
              </XStack>
            )}
          </YStack>
        </YStack>
      </YStack>
    </YStack>
  );
};

export default ADERPWidget;
