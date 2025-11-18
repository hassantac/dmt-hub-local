import { API_BASE_URL, SAEED_AUTH_KEY } from 'config';
import { FC, useRef, useState } from 'react';
import { Circle, Image, ImageProps, XStack, XStackProps } from 'tamagui';
import * as SecureStore from 'expo-secure-store';
import Video, { VideoRef } from 'react-native-video';
import {
  DownloadSmIconSvg,
  ImageExpandIconSvg,
  VideoPlayIcon,
} from 'assets/icons';
import { includes } from 'lodash';
import IconButton from './IconButton';
import ImageZoomDialog from 'ui/dialogs/ImageZoomDialog';
import useDownloadAttachment from 'hooks/useDownloadAttachment';
import DefaultSpinner from 'ui/spinner/DefaultSpinner';

type IPropTypes = {
  contentType?: string;
  uri?: number;
  docId?: string;
  thumbnailDocId?: string;
  ImageProps?: ImageProps;
  showThumbnail?: boolean;
  showExpandBtn?: boolean;
  showPlayBtn?: boolean;
  EmptyContainerProps?: XStackProps;
} & XStackProps;

const ThumbnailImage: FC<IPropTypes> = ({
  EmptyContainerProps = {},
  contentType = 'image/png',
  uri,
  docId,
  thumbnailDocId,
  ImageProps = {},
  showThumbnail = false,
  showExpandBtn = true,
  showPlayBtn = true,
  ...props
}) => {
  const videoRef = useRef<VideoRef>(null);
  const [isLoading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);

  const type = includes(contentType, 'video')
    ? 'video'
    : includes(contentType, 'pdf')
    ? 'pdf'
    : 'image';

  const { mutate: downloadAttachment, isPending: docDownloadLoading } =
    useDownloadAttachment();

  return (
    <XStack pos='relative' key={docId} {...props}>
      {docId && type === 'video' ? (
        <>
          {showThumbnail ? (
            <XStack h='100%' w='100%' pos='relative' ai='center' jc='center'>
              {showPlayBtn && (
                <Circle size='$40' bg='white' zi='$2'>
                  <VideoPlayIcon />
                </Circle>
              )}
              {thumbnailDocId ? (
                <Image
                  {...ImageProps}
                  h='100%'
                  w='100%'
                  onLoadStart={() => {
                    setLoading(true);
                  }}
                  onLoadEnd={() => {
                    setLoading(false);
                  }}
                  source={{
                    uri: `${API_BASE_URL}v1/document/download/stream?extDocId=${encodeURI(
                      thumbnailDocId as string
                    )}`,
                    method: 'GET',
                    headers: {
                      'SAEED-AUTH-KEY': SAEED_AUTH_KEY,
                      Authorization: `Bearer ${SecureStore.getItem('app_jwt')}`,
                    },
                  }}
                  pos='absolute'
                  top='$0'
                  b='$0'
                  l='$0'
                  r='$0'
                />
              ) : (
                <Image
                  {...ImageProps}
                  h='100%'
                  w='100%'
                  source={uri}
                  pos='absolute'
                  top='$0'
                  b='$0'
                  l='$0'
                  r='$0'
                />
              )}
            </XStack>
          ) : (
            <Video
              disableFocus={true}
              ref={videoRef}
              source={{
                uri: `${API_BASE_URL}v1/document/download/multirange?extDocId=${encodeURI(
                  docId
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
          )}
        </>
      ) : docId && type === 'pdf' ? (
        <>
          <XStack
            pos='absolute'
            ai='center'
            jc='center'
            t='$0'
            b='$0'
            l='$0'
            r='$0'
            {...EmptyContainerProps}
          >
            <Image
              source={uri}
              w='100%'
              h='100%'
              resizeMethod='auto'
              objectFit='contain'
            />
          </XStack>
          <IconButton
            size='small'
            rounded
            bg='rgba(0,0,0,0.71)'
            icon={() => <DownloadSmIconSvg />}
            pos='absolute'
            b='$10'
            r='$10'
            isLoading={docDownloadLoading}
            onPress={() => downloadAttachment(docId)}
          />
        </>
      ) : docId ? (
        <>
          <Image
            {...ImageProps}
            h='100%'
            w='100%'
            onLoadStart={() => {
              setLoading(true);
            }}
            onLoadEnd={() => {
              setLoading(false);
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
          {showExpandBtn && (
            <IconButton
              onPress={ev => {
                ev.stopPropagation();
                setOpen(true);
              }}
              size='small'
              rounded
              bg='rgba(0,0,0,0.71)'
              icon={ImageExpandIconSvg}
              pos='absolute'
              b='$10'
              r='$10'
            />
          )}

          <ImageZoomDialog
            docId={docId}
            open={open}
            handleClose={() => setOpen(false)}
          />
        </>
      ) : uri ? (
        <XStack
          w='100%'
          h='100%'
          ai='center'
          jc='center'
          {...EmptyContainerProps}
        >
          <Image
            source={uri}
            w='100%'
            h='100%'
            resizeMethod='auto'
            objectFit='contain'
          />
        </XStack>
      ) : (
        <XStack w='100%' h='100%' bg='#F7F7F7' ai='center' jc='center'>
          <Image
            source={require('assets/images/empty-image.png')}
            h='$64'
            w='$64'
          />
        </XStack>
      )}
      {isLoading && (
        <XStack
          pos='absolute'
          ai='center'
          jc='center'
          t='$0'
          b='$0'
          l='$0'
          r='$0'
          borderRadius={props.br || props.borderRadius || '$3'}
          bg='$gray/100'
        >
          <DefaultSpinner />
        </XStack>
      )}
    </XStack>
  );
};

export default ThumbnailImage;
