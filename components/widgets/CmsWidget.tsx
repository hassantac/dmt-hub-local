import { router } from 'expo-router';
import { useCMSInboxCounts } from 'hooks/useCMSInboxCounts';
import { FC, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import useGlobalState from 'states/global.state';
import { Image, XStack, YStack, YStackProps } from 'tamagui';
import Button from 'ui/button';
import Typography from 'ui/typography';

import i18n from 'utils/i18n';
import ErrorWidget from './ErrorWidget';
import RefreshCmsToken from 'utils/getCmsUser';

type IPropsType = {
  ContainerProps?: YStackProps;
};

const CmsWidget: FC<IPropsType> = ({ ContainerProps = {} }) => {
  const [t] = useTranslation();
  const { cmsToken } = useGlobalState();
  const { totalCounts: inboxCount } = useCMSInboxCounts();
  const [isError, setIsError] = useState(false);

  useEffect(() => {
    RefreshCmsToken(
      () => {},
      () => {},
      () => {
        setIsError(true);
      }
    );
  }, []);

  if (isError) {
    return (
      <ErrorWidget
        title={t('cms.cms')}
        ContainerProps={ContainerProps}
        onReconnect={() => {
          RefreshCmsToken(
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
        }}
      />
    );
  }

  if (!cmsToken) {
    return <></>;
  }

  return (
    <YStack {...ContainerProps}>
      <YStack
        f={1}
        h='$165'
        pos='relative'
        br='$4'
        onPress={() => router.navigate('/private/cms')}
      >
        <Image
          br='$4'
          source={require('assets/images/cms-widget.png')}
          pos='absolute'
          top='$0'
          b='$0'
          l='$0'
          r='$0'
          w='100%'
          h='100%'
          scaleX={i18n.language === 'ar' ? -1 : 1}
        />
        <YStack h='100%' w='100%' px='$16' pt='$24' ai={'flex-start'}>
          <XStack ai='center' gap='$4' mb='$4'>
            <Typography size='$18' semiBold col='#000'>
              {t('cms.cms')}
            </Typography>
            <XStack
              minWidth='$20'
              minHeight='$20'
              p='$4'
              br='$13'
              ai='center'
              jc='center'
              aspectRatio={1}
              zi='$1'
              bg='#FF0A0A'
            >
              <Typography size='$11' semiBold color='#fff'>
                {inboxCount}
              </Typography>
            </XStack>
          </XStack>
          <YStack mb='$12'>
            <Typography size='$14' col='#000' lineHeight={'$16'}>
              {t('cms.correspondence')}
            </Typography>
            <Typography size='$14' col='#000' lineHeight={'$16'}>
              {t('cms.managementSystem')}
            </Typography>
          </YStack>
          <Button
            h='$35'
            w='$117'
            labelProps={{ size: '$12', semiBold: true, color: '#fff' }}
            onPress={() => {
              router.navigate('/private/cms');
            }}
          >
            {t('home.clickHere')}
          </Button>
        </YStack>
      </YStack>
    </YStack>
  );
};

export default CmsWidget;
