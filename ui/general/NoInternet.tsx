import { useNetInfo } from '@react-native-community/netinfo';
import { InfoIconSVG } from 'assets/icons';
import { useTranslation } from 'react-i18next';
import { XStack, YStack } from 'tamagui';
import Typography from 'ui/typography';
import { screenHeight, screenWidth } from 'utils/screenDimensions';

const NoInternet = () => {
  const { isConnected } = useNetInfo();
  const [t] = useTranslation();

  if (isConnected || isConnected === null) {
    return <></>;
  }

  return (
    <YStack
      w={screenWidth}
      h={screenHeight}
      jc='flex-end'
      zi='$5'
      pos='absolute'
      t='$0'
      b='$0'
      l='$0'
      r='$0'
      bg='rgba(0,0,0,0.6)'
    >
      <XStack w={screenWidth} h='$80' bg='red' p='$16' ai='flex-start' zi='$5'>
        <XStack ai='center' gap='$10' zi='$5'>
          <InfoIconSVG color='#fff' />
          <Typography size='$15' semiBold color='#fff'>
            {t('message.noInternetConnection')}
          </Typography>
        </XStack>
      </XStack>
    </YStack>
  );
};

export default NoInternet;
