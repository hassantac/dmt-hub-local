import { API_BASE_URL, SAEED_AUTH_KEY } from 'config';
import { FC, memo, useRef } from 'react';
import * as SecureStore from 'expo-secure-store';
import { ITransformedStory } from 'types & schemas/hive/hive.types';

interface StoryVideoProps {
  story: ITransformedStory | null;
  onLoad: (duration: number) => void;
}

const StoryVideo: FC<StoryVideoProps> = ({ story, onLoad }) => {
  try {
    // eslint-disable-next-line global-require
    const Video = require('react-native-video').default;

    const ref = useRef<any>(null);

    return (
      <Video
        ref={ref}
        disableFocus={true}
        source={{
          uri: `${API_BASE_URL}v1/document/download/multirange?extDocId=${encodeURI(
            story?.externalDocumentId as string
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
        controls={false}
        repeat={false}
        playInBackground={false}
        paused={false}
        onLoad={({ duration }: { duration: number }) => onLoad(duration * 1000)}
      />
    );
  } catch (error) {
    return null;
  }
};

export default memo(StoryVideo);
