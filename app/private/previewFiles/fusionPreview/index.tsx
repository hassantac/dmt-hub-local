import { ReactNativeZoomableView } from '@openspacelabs/react-native-zoomable-view';
import { API_BASE_URL, SAEED_AUTH_KEY } from 'config';
import { useLocalSearchParams } from 'expo-router';
import { FC, useRef, useState } from 'react';
import { Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Image, XStack, YStack } from 'tamagui';
import PrimaryHeader from 'ui/general/PrimaryHeader';
import DefaultSpinner from 'ui/spinner/DefaultSpinner';
import { screenHeight, screenWidth } from 'utils/screenDimensions';
import * as SecureStore from 'expo-secure-store';
import {
  ChairmanDownloadIconSvg,
  ZoomInIconSvg,
  ZoomOutIconSvg,
} from 'assets/icons';
import { includes } from 'lodash';
import Pdf from 'react-native-pdf';
import IconButton from 'ui/general/IconButton';
import { useTranslation } from 'react-i18next';
import useFusionDownload from 'hooks/useFusionAttachmentDownload';
import useGlobalState from 'states/global.state';

const FusionPreviewFiles = () => {
  const { t } = useTranslation();
  const { docId, docType, docName } = useLocalSearchParams<{
    docId: string;
    docType: string;
    docName: string;
  }>();

  const { top, bottom } = useSafeAreaInsets();
  const type = includes(docType, 'video')
    ? 'video'
    : includes(docType, 'pdf')
    ? 'pdf'
    : 'image';

  const [downloadingItem, setDownloadingItem] = useState<string | null>(null);

  const { mutate, isPending } = useFusionDownload(() => {
    setDownloadingItem(null);
  });

  return (
    <YStack pt={top} pb={bottom} f={1}>
      <PrimaryHeader
        hasBackBtn
        title={t('task.previewFile')}
        hasRightAction
        rightAction={
          <IconButton
            icon={ChairmanDownloadIconSvg}
            br='$1'
            bg='#F8F8F8'
            disabled={isPending}
            onPress={() => {
              setDownloadingItem(docId);
              mutate({
                docId: docId,
                docName: docName,
                docType: docType,
              });
            }}
            isLoading={isPending && downloadingItem === docId}
          />
        }
      />
      <YStack f={1}>
        {type === 'image' && <ImagePreview docId={docId} docName={docName} />}
        {type === 'pdf' && (
          <PdfPreview docId={docId} docType={docType} docName={docName} />
        )}
      </YStack>
    </YStack>
  );
};

export default FusionPreviewFiles;

const ImagePreview: FC<{ docId: string; docName: string }> = ({
  docId,
  docName,
}) => {
  const zoomableViewRef = useRef<ReactNativeZoomableView>(null);
  const { fusionToken } = useGlobalState();
  const [imageHeight, setImageHeight] = useState(303);
  const [imageWidth, setImageWidth] = useState(screenWidth);
  const [isLoading, setLoading] = useState(false);

  return (
    <YStack f={1}>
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
          contentWidth={screenWidth}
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
                Math.min(screenHeight - 60, data?.source?.height) || 303
              );
              setImageWidth(Math.min(screenWidth, data?.source?.width));
            }}
            source={{
              uri: `${API_BASE_URL}v1/oracle-fusion/task/attachment/download?taskNumber=${encodeURI(
                docId
              )}&attachmentName=${docName}`,
              method: 'GET',
              headers: {
                'SAEED-AUTH-KEY': SAEED_AUTH_KEY,
                Authorization: `Bearer ${SecureStore.getItem('app_jwt')}`,
                'oracleFusion-External-Auth': `Bearer ${fusionToken}`,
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
  );
};

const PdfPreview: FC<{ docId: string; docType: string; docName: string }> = ({
  docId,
  docName,
}) => {
  const { fusionToken } = useGlobalState();
  return (
    <YStack flexGrow={1} pos='relative'>
      <Pdf
        trustAllCerts={false}
        source={{
          uri: `${API_BASE_URL}v1/oracle-fusion/task/attachment/download?taskNumber=${encodeURI(
            docId
          )}&attachmentName=${docName}`,
          headers: {
            'SAEED-AUTH-KEY': SAEED_AUTH_KEY,
            Authorization: `Bearer ${SecureStore.getItem('app_jwt')}`,
            'oracleFusion-External-Auth': `Bearer ${fusionToken}`,
          },
          method: 'GET',
        }}
        renderActivityIndicator={() => <DefaultSpinner size={50} />}
        onLoadComplete={numberOfPages => {
          console.log(`Number of pages: ${numberOfPages}`);
        }}
        onPageChanged={page => {
          console.log(`Current page: ${page}`);
        }}
        onError={error => {
          console.log(error);
        }}
        onPressLink={uri => {
          console.log(`Link pressed: ${uri}`);
        }}
        style={{
          flex: 1,
          width: screenWidth,
        }}
      />
    </YStack>
  );
};
