import { API_BASE_URL, SAEED_AUTH_KEY } from 'config';
import { FC, useRef, useState } from 'react';
import { Modal, Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Image, XStack, YStack } from 'tamagui';
import PrimaryHeader from 'ui/general/PrimaryHeader';
import { screenHeight, screenWidth } from 'utils/screenDimensions';
import { ReactNativeZoomableView } from '@openspacelabs/react-native-zoomable-view';
import { useTranslation } from 'react-i18next';
import { ZoomInIconSvg, ZoomOutIconSvg } from 'assets/icons';
import DefaultSpinner from 'ui/spinner/DefaultSpinner';

interface PropTypes {
  open: boolean;
  handleClose: VoidFunction;
  docId: string;
  height?: number;
  width?: number;
}
const ImageZoomDialog: FC<PropTypes> = ({
  open,
  handleClose,
  docId,
  height = 303,
  width = screenWidth,
}) => {
  const { t } = useTranslation();
  const { top } = useSafeAreaInsets();
  const zoomableViewRef = useRef<ReactNativeZoomableView>(null);

  const [imageHeight, setImageHeight] = useState(height);
  const [imageWidth, setImageWidth] = useState(width);
  const [isLoading, setLoading] = useState(false);

  return (
    <Modal animationType='slide' transparent visible={open}>
      <YStack bg='white' f={1} pt={top}>
        <PrimaryHeader
          title={t('home.viewDetails')}
          onPressBack={() => {
            handleClose();
          }}
        />

        <YStack flexGrow={1} pos='relative' key={docId}>
          {isLoading && (
            <XStack
              pos='absolute'
              ai='center'
              jc='center'
              t='$0'
              b='$0'
              l='$0'
              r='$0'
              bg='$gray/100'
            >
              <DefaultSpinner />
            </XStack>
          )}
          <ReactNativeZoomableView
            maxZoom={10}
            initialZoom={Platform.OS === 'ios' ? 1.2 : 0.9}
            contentWidth={width}
            contentHeight={imageHeight}
            ref={zoomableViewRef}
          >
            <Image
              h={imageHeight}
              w={imageWidth}
              resizeMethod='auto'
              resizeMode='contain'
              objectFit='contain'
              onLoadStart={() => {
                setLoading(true);
              }}
              onLoadEnd={() => {
                setLoading(false);
              }}
              onLoad={e => {
                const data = e.nativeEvent;
                setImageHeight(
                  Math.min(screenHeight, data?.source?.height) || height
                );
                setImageWidth(
                  Math.min(screenWidth, data?.source?.width) || width
                );
              }}
              source={{
                uri: `${API_BASE_URL}v1/document/download/stream?extDocId=${encodeURI(
                  docId
                )}`,
                method: 'GET',
                headers: {
                  'SAEED-AUTH-KEY': SAEED_AUTH_KEY,
                  Authorization: `Bearer ${SecureStore.getItem('app_jwt')}`,
                },
              }}
            />
          </ReactNativeZoomableView>
          <YStack pos='absolute' r='$16' b='$100' w='$40' bg='$primary' br='$2'>
            <XStack
              w='$40'
              h='$40'
              ai='center'
              jc='center'
              bbw='$1'
              bbc='white'
              onPress={() => zoomableViewRef.current?.zoomBy(0.4)}
            >
              <ZoomInIconSvg />
            </XStack>
            <XStack
              w='$40'
              h='$40'
              ai='center'
              jc='center'
              onPress={() => zoomableViewRef.current?.zoomBy(-0.4)}
            >
              <ZoomOutIconSvg />
            </XStack>
          </YStack>
        </YStack>
      </YStack>
    </Modal>
  );
};

export default ImageZoomDialog;
