import { InternetDisconnectIcon } from 'assets/icons';
import * as SplashScreen from 'expo-splash-screen';
import { FC, useEffect, useRef, useState } from 'react';
import { AppState, AppStateStatus } from 'react-native';
import Video, { VideoRef } from 'react-native-video';
import { XStack, YStack } from 'tamagui';
import Button from 'ui/button';
import { TypographyText } from 'ui/typography';
import { screenHeight, screenWidth } from 'utils/screenDimensions';
import NetInfo from '@react-native-community/netinfo';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';

interface IPropsType {
  onFinish: VoidFunction;
  isOffline: boolean;
}

const AnimatedSplashScreen: FC<IPropsType> = ({ onFinish, isOffline }) => {
  const { t } = useTranslation();
  const videoRef = useRef<VideoRef>(null);
  const [shouldRestart, setShouldRestart] = useState(false);
  const [hasStartedPlaying, setHasStartedPlaying] = useState(false);

  useQuery({
    queryKey: ['check_internet_net_info'],
    queryFn: () => NetInfo.refresh(),
    refetchInterval: 1000,
  });

  useEffect(() => {
    const subscription = AppState.addEventListener(
      'change',
      (nextAppState: AppStateStatus) => {
        if (nextAppState === 'active' && hasStartedPlaying) {
          setShouldRestart(true);
        }
      }
    );

    return () => {
      subscription.remove();
    };
  }, [hasStartedPlaying]);

  useEffect(() => {
    if (shouldRestart && videoRef.current) {
      videoRef.current.seek(0);
      setShouldRestart(false);
    }
  }, [shouldRestart]);

  const handlePlaybackStateChange = async ({
    isPlaying,
  }: {
    isPlaying: boolean;
  }) => {
    if (isPlaying && !hasStartedPlaying) {
      setHasStartedPlaying(true);
      try {
        setTimeout(async () => {
          await SplashScreen.hideAsync();
        }, 400);
      } catch (error) {
        console.error('Error hiding splash screen:', error);
      }
    }
  };

  const handleError = (error: any) => {
    console.error('Video playback error:', error);
    // If video fails to play, we can either retry or skip to the next screen
    onFinish();
  };

  const handleLoadStart = () => {
    // Reset video if it was previously playing
    if (videoRef.current) {
      videoRef.current.seek(0);
    }
  };

  return (
    <>
      {!isOffline && (
        <XStack bg='white' width={screenWidth} height={screenHeight}>
          <Video
            disableFocus={true}
            ref={videoRef}
            source={{
              uri: require('assets/splash/splash.mp4'),
              isAsset: true,
            }}
            style={{
              width: screenWidth,
              height: screenHeight,
              aspectRatio: screenWidth / screenHeight,
            }}
            resizeMode='stretch'
            onEnd={onFinish}
            repeat={false}
            playInBackground={false}
            playWhenInactive={false}
            ignoreSilentSwitch='ignore'
            onLoadStart={handleLoadStart}
            onPlaybackStateChanged={handlePlaybackStateChange}
            onError={handleError}
            paused={false}
            rate={1.0}
          />
        </XStack>
      )}

      {isOffline && (
        <YStack
          pos='absolute'
          top='$0'
          left='$0'
          right='$0'
          bottom='$0'
          bg='white'
          jc='center'
          ai='center'
          p='$32'
        >
          <InternetDisconnectIcon />
          <TypographyText mt='$16' fontSize='$20' fontWeight='600'>
            {t('common.youAreOffline')}
          </TypographyText>
          <TypographyText my='$16'>{t('common.connectAndTry')}</TypographyText>
          <Button
            isLoading={true}
            onPress={async () => {}}
            px='$16'
            variant='danger'
          >
            {' '}
            {t('common.waitingForConnect')}{' '}
          </Button>
        </YStack>
      )}
    </>
  );
};

export default AnimatedSplashScreen;
