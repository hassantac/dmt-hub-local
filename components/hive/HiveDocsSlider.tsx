import { FC, useState } from 'react';
import { XStack, YStack, YStackProps } from 'tamagui';
import { screenWidth } from 'utils/screenDimensions';
import { IHiveType } from 'types & schemas/hive/hive.types';
import ThumbnailImage from 'ui/general/ThumbnailImage';
import { FlatList } from 'react-native';
import { includes } from 'lodash';

type IPropsType = {
  ContainerProps?: YStackProps;
  documents?: IHiveType['documents'];
  onVideoPlay?: (val: string) => void;
  onPress?: VoidFunction;
};

const DEFAULT_WIDTH = screenWidth - 30;

const HiveDocsSlider: FC<IPropsType> = ({
  ContainerProps = {},
  documents = [],
  onVideoPlay = () => {},
  onPress = () => {},
}) => {
  const [selectedIndex, setSelectedIndex] = useState(0);

  return (
    <YStack pos='relative' {...ContainerProps}>
      <FlatList
        nestedScrollEnabled
        data={documents}
        keyExtractor={_ => _.externalDocumentId}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        renderItem={({ item }) => (
          <XStack
            w={screenWidth}
            h='$300'
            bg='$gray/100'
            px='$16'
            onPress={ev => {
              if (includes(item?.contentType, 'video')) {
                ev.stopPropagation();
                onVideoPlay(item?.externalDocumentId);
              } else {
                onPress();
              }
            }}
          >
            <ThumbnailImage
              contentType={item?.contentType}
              docId={item?.externalDocumentId}
              thumbnailDocId={item?.extDocThumbId}
              showThumbnail
              uri={require('assets/images/hive-default-image.png')}
              br='$4'
              overflow='hidden'
            />
          </XStack>
        )}
        bounces={false}
        onMomentumScrollEnd={event => {
          const offset = event.nativeEvent.contentOffset.x;
          const index = Math.round(offset / DEFAULT_WIDTH);
          setSelectedIndex(index);
        }}
      />
      <XStack
        w='100%'
        jc='center'
        ai='center'
        h='$12'
        pos='absolute'
        l='$0'
        r='$0'
        b='$12'
      >
        <XStack ai='center' px='$12' py='$4' gap='$8'>
          {documents?.map((_, index) => {
            return (
              <YStack
                {...(selectedIndex === index
                  ? { h: '$8', w: '$8', bg: '$primary' }
                  : { h: '$8', w: '$8', bg: '#00000069' })}
                br='$12'
                key={index}
              />
            );
          })}
        </XStack>
      </XStack>
    </YStack>
  );
};

export default HiveDocsSlider;
