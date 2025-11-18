import { API_BASE_URL, SAEED_AUTH_KEY } from 'config';
import { FC, useState } from 'react';
import { Avatar, AvatarProps, XStack } from 'tamagui';
import * as SecureStore from 'expo-secure-store';
import DefaultSpinner from 'ui/spinner/DefaultSpinner';

type IPropTypes = {
  uri?: string;
  docId?: string;
} & AvatarProps;

const AvatarImage: FC<IPropTypes> = ({ uri, docId, ...props }) => {
  const [isLoading, setLoading] = useState(false);

  return (
    <Avatar circular size='$64' bc='#EDEDED' {...props}>
      {docId ? (
        <>
          <Avatar.Image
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
            width='100%'
            height='100%'
          />
          {isLoading && (
            <XStack w='100%' h='100%' ai='center' jc='center'>
              <DefaultSpinner />
            </XStack>
          )}
        </>
      ) : uri ? (
        <Avatar.Image source={{ uri: uri }} />
      ) : (
        <Avatar.Image
          source={require('assets/images/empty-image.png')}
          alt='profile'
        />
      )}
    </Avatar>
  );
};

export default AvatarImage;
