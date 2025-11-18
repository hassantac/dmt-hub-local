import { API_BASE_URL, SAEED_AUTH_KEY } from 'config';
import { includes } from 'lodash';
import { FC, useState } from 'react';
import { Image, XStack, YStack, YStackProps } from 'tamagui';
import { IHiveType } from 'types & schemas/hive/hive.types';
import * as SecureStore from 'expo-secure-store';
import { screenWidth } from 'utils/screenDimensions';
import DefaultSpinner from 'ui/spinner/DefaultSpinner';
import { StackIconSvg, VideoSmIconSvg } from 'assets/icons';
import { router } from 'expo-router';

interface IPropsType {
  ContainerProps?: YStackProps;
  hive: IHiveType;
}

const DefaultHiveGridItem: FC<IPropsType> = ({ ContainerProps, hive }) => {
  const [isLoading, setLoading] = useState(false);

  const numberOfDocs = hive?.documents?.length;
  const firstDoc = hive?.documents?.[0];

  const docType = includes(firstDoc?.contentType, 'video')
    ? 'video'
    : includes(firstDoc?.contentType, 'pdf')
    ? 'pdf'
    : 'image';

  if (!firstDoc || docType === 'pdf') {
    return <></>;
  }

  return (
    <YStack
      bg='rgba(0,0,0,0.3)'
      w={screenWidth / 3}
      h='$135'
      pos='relative'
      onPress={() => {
        router.navigate(`/private/hive/hive-detail/${hive?.id}`);
      }}
      {...ContainerProps}
    >
      {isLoading && (
        <XStack
          pos='absolute'
          ai='center'
          jc='center'
          t='$0'
          b='$0'
          l='$0'
          r='$0'
          borderRadius={
            ContainerProps?.br || ContainerProps?.borderRadius || 'unset'
          }
          bg='$gray/100'
        >
          <DefaultSpinner />
        </XStack>
      )}
      {numberOfDocs === 1 && docType === 'video' ? (
        <XStack zi='$2' pos='absolute' t='$4' r='$10'>
          <VideoSmIconSvg />
        </XStack>
      ) : numberOfDocs > 1 ? (
        <XStack zi='$2' pos='absolute' t='$4' r='$4'>
          <StackIconSvg />
        </XStack>
      ) : null}
      {docType === 'video' && !firstDoc?.extDocThumbId ? (
        <Image
          h='100%'
          w='100%'
          source={require('assets/images/hive-default-image.png')}
        />
      ) : (
        <Image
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
              docType === 'video'
                ? (firstDoc?.extDocThumbId as string)
                : firstDoc?.externalDocumentId
            )}`,
            method: 'GET',
            headers: {
              'SAEED-AUTH-KEY': SAEED_AUTH_KEY,
              Authorization: `Bearer ${SecureStore.getItem('app_jwt')}`,
            },
          }}
        />
      )}
    </YStack>
  );
};

export default DefaultHiveGridItem;
