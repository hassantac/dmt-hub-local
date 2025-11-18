import { ReactNativeZoomableView } from '@openspacelabs/react-native-zoomable-view';
import { useQuery } from '@tanstack/react-query';
import {
  ChairmanDownloadIconSvg,
  ZoomInIconSvg,
  ZoomOutIconSvg,
} from 'assets/icons';
import * as FileSystem from 'expo-file-system';
import { useLocalSearchParams } from 'expo-router';
import useAderpAttachmentDownload from 'hooks/useAderpAttachmentDownload';
import { includes } from 'lodash';
import { FC, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Platform } from 'react-native';
import Pdf from 'react-native-pdf';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Image, XStack, YStack } from 'tamagui';
import IconButton from 'ui/general/IconButton';
import PrimaryHeader from 'ui/general/PrimaryHeader';
import DefaultSpinner from 'ui/spinner/DefaultSpinner';
import { screenHeight, screenWidth } from 'utils/screenDimensions';

const AderpPreviewFiles = () => {
  const { t } = useTranslation();
  const { docType, docId, fileData, fileName } = useLocalSearchParams<{
    fileData: string;
    docType: string;
    docId: string;
    fileName: string;
  }>();

  const { top, bottom } = useSafeAreaInsets();
  const type = includes(docType, 'video')
    ? 'video'
    : includes(docType, 'pdf')
    ? 'pdf'
    : 'image';

  const [downloadingItem, setDownloadingItem] = useState<string | null>(null);

  const download = useAderpAttachmentDownload();

  const { data: aderpPreviewAttachmentURI = '', isLoading } = useQuery({
    queryKey: ['/aderp/previewAttachment', docId],
    queryFn: async () => {
      const fileUri = FileSystem.documentDirectory + fileName;

      await FileSystem.writeAsStringAsync(fileUri, fileData, {
        encoding: FileSystem.EncodingType.Base64,
      });
      return fileUri;
    },

    select: (res: string) => {
      return res;
    },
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
            disabled={isLoading}
            onPress={() => {
              setDownloadingItem(docId);
              download({
                fileContent: fileData,
                attachmentId: docId,
                extension: fileName?.split('.').pop() || '',
                onFullSuccess: () => setDownloadingItem(null),
              });
            }}
            isLoading={isLoading && downloadingItem === docId}
          />
        }
      />
      <YStack f={1}>
        {type === 'image' && (
          <ImagePreview
            docId={docId}
            aderpPreviewAttachmentURI={aderpPreviewAttachmentURI}
          />
        )}
        {type === 'pdf' && (
          <PdfPreview aderpPreviewAttachmentURI={aderpPreviewAttachmentURI} />
        )}
      </YStack>
    </YStack>
  );
};

export default AderpPreviewFiles;

const ImagePreview: FC<{
  docId: string;
  aderpPreviewAttachmentURI: string;
}> = ({ docId, aderpPreviewAttachmentURI }) => {
  const zoomableViewRef = useRef<ReactNativeZoomableView>(null);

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
              uri: aderpPreviewAttachmentURI,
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

const PdfPreview: FC<{
  aderpPreviewAttachmentURI: string;
}> = ({ aderpPreviewAttachmentURI }) => {
  return (
    <YStack flexGrow={1} pos='relative'>
      <Pdf
        trustAllCerts={false}
        source={{
          uri: aderpPreviewAttachmentURI,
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
