import { FC } from 'react';
import { Image, XStack, YStack, YStackProps } from 'tamagui';
import Typography from 'ui/typography';
import i18n from 'utils/i18n';
import { useTranslation } from 'react-i18next';
import { router } from 'expo-router';
import Button from 'ui/button';

type IPropsType = {
  ContainerProps?: YStackProps;
};

const RasedWidget: FC<IPropsType> = ({ ContainerProps = {} }) => {
  const [t] = useTranslation();
  return (
    <YStack {...ContainerProps}>
      <YStack
        f={1}
        h='$160'
        pos='relative'
        br='$4'
        onPress={() => router.navigate('/private/rased')}
      >
        <Image
          br='$4'
          source={require('assets/images/rased-widget.png')}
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
          <Typography size='$22' semiBold col='white' mb='$2'>
            {t('hive.rased')}
          </Typography>
          <XStack ai='center' w={'70%'} mb='$10'>
            <Typography size='$12' col='white' lineHeight={'$14'}>
              {t('hive.rasedDescription')}
            </Typography>
          </XStack>
          <XStack gap='$10' pt='$5'>
            <Button
              w='$116'
              size='medium'
              onPress={() => router.navigate('/private/rased')}
              labelProps={{
                semiBold: true,
                size: '$12',
              }}
            >
              {t('hive.raiseRequest')}
            </Button>
            <Button
              w='$114'
              size='medium'
              variant='outlinedWhite'
              labelProps={{
                size: '$12',
                medium: true,
              }}
              onPress={ev => {
                ev.stopPropagation();
                router.navigate('/private/rased/guidelines');
              }}
            >
              {t('hive.viewGuideline')}
            </Button>
          </XStack>
        </YStack>
      </YStack>
    </YStack>
  );
};

export default RasedWidget;
