import { XStack, YStack } from 'tamagui';
import { FC } from 'react';
import { Modal } from 'react-native';
import { CreateCameraCloseIcon } from 'assets/icons';
import Video from 'react-native-video';
import * as SecureStore from 'expo-secure-store';
import { API_BASE_URL, SAEED_AUTH_KEY } from 'config';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

interface PropTypes {
  open: boolean;
  handleClose: VoidFunction;
  docId?: string;
}

const VideoPlayerDialog: FC<PropTypes> = ({ open, handleClose, docId }) => {
  const { top } = useSafeAreaInsets();

  return (
    <Modal animationType='slide' transparent visible={open}>
      {docId ? (
        <>
          <YStack bw='$1' bg='black' f={1}>
            <Video
              disableFocus={true}
              source={{
                uri: `${API_BASE_URL}v1/document/download/multirange?extDocId=${encodeURI(
                  docId as string
                )}`,
                headers: {
                  'SAEED-AUTH-KEY': SAEED_AUTH_KEY,
                  Authorization: `Bearer ${SecureStore.getItem('app_jwt')}`,
                },
                startPosition: 0,
                isAsset: true,
              }}
              style={{
                width: '100%',
                height: '100%',
              }}
              resizeMode='contain'
              controls={true}
              playInBackground={false}
              paused={false}
            />
          </YStack>
          <XStack jc='space-between' pos='absolute' w='100%' px='$28' top={top}>
            <YStack ai='flex-end' f={1}>
              <XStack onPress={handleClose}>
                <CreateCameraCloseIcon />
              </XStack>
            </YStack>
          </XStack>
        </>
      ) : null}
    </Modal>
  );
};

export default VideoPlayerDialog;
