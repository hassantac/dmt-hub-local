import { Circle, Image, XStack, YStack } from 'tamagui';
import { FC, useRef, useState } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Modal, Platform } from 'react-native';
import {
  CameraImageSwitchIconSvg,
  CameraVideoSwitchIconSvg,
  CreateCameraCloseIcon,
  CreateCameraFlashIcon,
  CreateCameraFlipIcon,
} from 'assets/icons';
import {
  CameraType,
  CameraView,
  CameraMode,
  FlashMode,
  useCameraPermissions,
  useMicrophonePermissions,
} from 'expo-camera';
import { StatusBar } from 'expo-status-bar';
import useEffectOnce from 'hooks/useEffectOnce';
import Typography from 'ui/typography';
import Button from 'ui/button';
import CameraFullScreen from 'components/hive/CameraFullScreen';
import { ICameraMediaType } from 'types & schemas/common.types';
import Video from 'react-native-video';
import { useTranslation } from 'react-i18next';

interface PropTypes {
  open: boolean;
  handleClose: VoidFunction;
  isVideoAllowed?: boolean;
  handleSaveMedia: (val: ICameraMediaType) => void;
}

const CameraDialog: FC<PropTypes> = ({
  open,
  handleClose,
  isVideoAllowed = true,
  handleSaveMedia,
}) => {
  const { t } = useTranslation();
  const cameraRef = useRef<CameraView>(null);

  const { top, bottom } = useSafeAreaInsets();

  const [type, setType] = useState<CameraType>('back');
  const [flashMode, setFlashMode] = useState<FlashMode>('off');
  const [cameraMode, setCameraMode] = useState<CameraMode>('picture');
  const [recording, setRecording] = useState(false);
  const [permission, requestPermission] = useCameraPermissions();
  const [microphonePermission, requestMicrophonePermission] =
    useMicrophonePermissions();
  const [cameraVisible, setCameraVisible] = useState(true);

  const [loadedData, setLoadedData] = useState<ICameraMediaType | null>(null);

  useEffectOnce(() => {
    if (isVideoAllowed) {
      requestMicrophonePermission();
    }
    requestPermission()
      .then(value => {
        value.granted && setType('back');
      })
      .catch(() => {});
  });

  const toggleCameraType = () => {
    setFlashMode('off');
    setCameraVisible(false);
    setTimeout(() => {
      setType(current => (current === 'back' ? 'front' : 'back'));
      setCameraVisible(true);
    }, 100);
  };

  function toggleFlash() {
    setFlashMode(current => (current === 'off' ? 'on' : 'off'));
  }

  const startRecording = async () => {
    setRecording(true);
    const video = await cameraRef.current?.recordAsync({
      maxDuration: 60,
    });

    if (!video) {
      setRecording(true);
      return;
    }

    setLoadedData({
      sourceType: 'video',
      uri: video.uri,
      type: 'video/mp4',
      name: `story-${Date.now()}.mp4`,
    });
  };

  const takePicture = async () => {
    const photo = await cameraRef.current?.takePictureAsync({
      exif: false,
      quality: 1,
      base64: true,
    });

    if (!photo || !photo.uri || !photo.base64) {
      return;
    }

    setLoadedData({
      sourceType: 'image',
      uri: photo.uri,
      name: `image-${Date.now()}.jpg`,
      type: 'image/jpeg',
    });
  };

  const stopRecording = async () => {
    setRecording(false);
    await cameraRef.current?.stopRecording();
  };

  const closeDialog = () => {
    handleClose();

    setTimeout(() => {
      if (!!loadedData) {
        setLoadedData(null);
      }
    }, 100);
  };

  if (!open) {
    return <></>;
  }

  return (
    <Modal animationType='slide' transparent visible>
      {!!loadedData ? (
        <>
          <YStack bw='$1' bg='black' f={1}>
            {loadedData.sourceType === 'video' ? (
              <Video
                source={{ uri: loadedData.uri }}
                controls={true}
                repeat
                resizeMode='contain'
                style={{ flex: 1 }}
              />
            ) : (
              <Image
                source={{ uri: loadedData.uri }}
                f={1}
                objectFit='contain'
                resizeMethod='auto'
                resizeMode='contain'
              />
            )}

            <XStack
              pos='absolute'
              w='100%'
              h='$58'
              px='$28'
              bottom={bottom + 10}
              ai='center'
              gap='$5'
              bg='rgba(0,0,0,0.5)'
            >
              <Button
                fullWidth
                onPress={() => {
                  handleSaveMedia(loadedData);
                  closeDialog();
                }}
                px='$20'
                py='$10'
              >
                {t('home.select')}
              </Button>
            </XStack>
          </YStack>
          <XStack
            jc='space-between'
            pos='absolute'
            w='100%'
            px='$28'
            top={top + 16}
          >
            <YStack ai='flex-end' f={1}>
              <XStack onPress={() => setLoadedData(null)}>
                <CreateCameraCloseIcon />
              </XStack>
            </YStack>
          </XStack>
        </>
      ) : (
        <>
          {!permission ? (
            <YStack f={1} ai='center' jc='center' bg='black'>
              <XStack
                jc='flex-end'
                pos='absolute'
                w='100%'
                px='$28'
                top={top + 16}
              >
                <YStack ai='flex-end' f={1}>
                  <XStack onPress={() => closeDialog()}>
                    <CreateCameraCloseIcon />
                  </XStack>
                </YStack>
              </XStack>
              <Typography size='$12' col='#fff' mb='$10'>
                {t('common.weNeedPermission')}
              </Typography>
              <Button
                onPress={() => {
                  requestPermission()
                    .then(value => {
                      value.granted && setType('back');
                    })
                    .catch(() => {});
                }}
                px='$24'
              >
                {t('common.grantPermission')}
              </Button>
            </YStack>
          ) : (
            <YStack f={1} bg='black'>
              <StatusBar translucent animated style='inverted' />
              {cameraVisible && (
                <CameraFullScreen
                  active={open && !loadedData}
                  flash={flashMode}
                  ref={cameraRef}
                  facing={type}
                  mode={cameraMode}
                  videoQuality='720p'
                >
                  <XStack
                    jc='space-between'
                    pos='absolute'
                    w='100%'
                    px='$28'
                    top={top + 16}
                    zi='$5'
                  >
                    {type === 'back' ? (
                      <YStack
                        onPress={() => toggleFlash()}
                        disabled={recording}
                      >
                        <CreateCameraFlashIcon />
                      </YStack>
                    ) : null}
                    <XStack f={1} ai='center' jc='center'>
                      <Typography size='$15' col='#fff' bold>
                        {cameraMode === 'picture'
                          ? t('common.photo')
                          : t('common.video')}
                      </Typography>
                    </XStack>
                    <YStack ai='flex-end' disabled={recording}>
                      <XStack onPress={() => closeDialog()}>
                        <CreateCameraCloseIcon />
                      </XStack>
                    </YStack>
                  </XStack>
                  <XStack
                    jc='space-between'
                    pos='absolute'
                    w='100%'
                    h='$58'
                    px='$28'
                    bottom={bottom + 32}
                    ai='center'
                    zi='$5'
                  >
                    <YStack
                      ai='center'
                      onPress={() => toggleCameraType()}
                      disabled={recording}
                      h='$40'
                      w='$40'
                      jc='center'
                    >
                      <CreateCameraFlipIcon />
                    </YStack>
                    <YStack
                      onPress={() => {
                        if (cameraMode === 'picture') {
                          takePicture();
                        } else {
                          if (recording) {
                            stopRecording();
                          } else {
                            startRecording();
                          }
                        }
                      }}
                    >
                      <Circle bg='#00A2A080' p={recording ? '$8' : '$4'}>
                        <Circle
                          bw='$1'
                          boc='white'
                          h='$49'
                          w='$49'
                          bg={recording ? '#D20101' : '#242535'}
                        />
                      </Circle>
                    </YStack>
                    {isVideoAllowed ? (
                      <YStack
                        disabled={recording}
                        ai='center'
                        onPress={() =>
                          setCameraMode(state =>
                            state === 'picture' ? 'video' : 'picture'
                          )
                        }
                        h='$40'
                        w='$40'
                        jc='center'
                      >
                        {cameraMode === 'picture' ? (
                          <CameraVideoSwitchIconSvg />
                        ) : (
                          <CameraImageSwitchIconSvg />
                        )}
                      </YStack>
                    ) : (
                      <XStack />
                    )}
                  </XStack>
                </CameraFullScreen>
              )}
            </YStack>
          )}
        </>
      )}
    </Modal>
  );
};

export default CameraDialog;
