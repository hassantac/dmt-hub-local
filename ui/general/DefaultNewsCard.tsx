import { router } from 'expo-router';
import { FC } from 'react';
import { XStack, YStack, YStackProps } from 'tamagui';
import { INewsDetailsType } from 'types & schemas/news.types';
import Typography, { TypographyText } from 'ui/typography';
import ThumbnailImage from './ThumbnailImage';
import dMoment from 'utils/dMoment.utils';

type IPropsType = {
  item: INewsDetailsType;
  ContainerProps?: YStackProps;
};

const DefaultNewsCard: FC<IPropsType> = ({ ContainerProps = {}, item }) => {
  return (
    <YStack
      w='$263'
      bg='white'
      borderRadius='$3'
      p='$12'
      minHeight='$278'
      jc='space-between'
      {...ContainerProps}
      onPress={() => {
        router.navigate(`/private/newsDetails/${item?.id}`);
      }}
    >
      <XStack w='100%' h='$166' br='$3' pos='relative' mb='$12'>
        <ThumbnailImage
          uri={require('assets/images/news-empty.png')}
          contentType={item?.media?.contentType}
          docId={item?.media?.externalDocumentId}
          thumbnailDocId={item?.thumbnailDocuments?.externalDocumentId}
          h='100%'
          w='100%'
          br='$3'
          showThumbnail
          overflow='hidden'
        />
        {!!item?.topic && (
          <XStack
            px='$10'
            py='$6'
            pos='absolute'
            top='$10'
            right='$8'
            bg='rgba(255, 43, 43, 0.73)'
            br='$2'
          >
            <Typography size='$12' semiBold col='white'>
              {item.topic?.nameEn}
            </Typography>
          </XStack>
        )}
      </XStack>
      <YStack jc='space-between'>
        <TypographyText fontSize='$16' semiBold mb='$12' numberOfLines={2}>
          {item?.subject}
        </TypographyText>
        <Typography size='$14' medium col='#A6A6A6' mb='$9'>
          {dMoment(item?.creationDate).format('MMMM DD,YYYY')}
        </Typography>
      </YStack>
    </YStack>
  );
};

export default DefaultNewsCard;
