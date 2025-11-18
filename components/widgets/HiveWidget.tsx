import { FC } from 'react';
import { Image, XStack, YStack, YStackProps } from 'tamagui';
import Typography from 'ui/typography';
import i18n from 'utils/i18n';
import { useTranslation } from 'react-i18next';
import { router } from 'expo-router';
import Button from 'ui/button';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import {
  AxiosApiResponse,
  IGeneralDocType,
} from 'types & schemas/common.types';
import ThumbnailImage from 'ui/general/ThumbnailImage';

type IPropsType = {
  ContainerProps?: YStackProps;
};

const HiveWidget: FC<IPropsType> = ({ ContainerProps = {} }) => {
  const [t] = useTranslation();

  const { data: featureImages = [] } = useQuery({
    queryKey: ['hive/featureImages'],
    queryFn: async () => axios.get(`/v1/hive/featureImages`),
    select: (
      res: AxiosApiResponse<
        {
          documentInfo: IGeneralDocType;
        }[]
      >
    ) => res?.data?.result,
  });

  const dummyImages = [1, 2, 3]?.slice(featureImages?.length, 3);

  return (
    <YStack {...ContainerProps}>
      <YStack
        f={1}
        h='$240'
        pos='relative'
        br='$4'
        onPress={() => router.navigate('/private/hive')}
      >
        <Image
          br='$4'
          source={require('assets/images/hive-widget.png')}
          pos='absolute'
          top='$0'
          b='$0'
          l='$0'
          r='$0'
          w='100%'
          h='100%'
          scaleX={i18n.language === 'ar' ? -1 : 1}
        />
        <YStack h='100%' w='100%' px='$16' pt='$20' ai={'flex-start'}>
          <XStack ai={'center'}>
            <Image source={require('assets/images/hive-logo.png')} />
            <XStack gap='$7' ai={'center'} pl='$30'>
              {featureImages?.map(val => (
                <ThumbnailImage
                  key={val?.documentInfo?.docId}
                  w='$72'
                  h='$72'
                  br='$2'
                  ImageProps={{ br: '$2' }}
                  showThumbnail
                  showExpandBtn={false}
                  showPlayBtn={false}
                  contentType={val?.documentInfo?.contentType}
                  docId={val?.documentInfo?.externalDocumentId}
                  uri={require('assets/images/hive-default-image.png')}
                  thumbnailDocId={val?.documentInfo?.extDocThumbId}
                />
              ))}
              {dummyImages?.map(val => (
                <Image
                  key={val}
                  h='$72'
                  w='$72'
                  br='$2'
                  source={require('assets/images/hive-default-image.png')}
                />
              ))}
            </XStack>
          </XStack>
          <YStack pt='$10'>
            <Typography size='$22' semiBold col='white' mb='$2'>
              {t('hive.name')}
            </Typography>
            <XStack ai='center' w={'90%'} mb='$10'>
              <Typography size='$12' col='white' lineHeight={'$14'}>
                {t('hive.hiveDescription')}
              </Typography>
            </XStack>
            <XStack pt='$5'>
              <Button
                w='$116'
                size='medium'
                variant='outlinedWhite'
                onPress={() => router.push('/private/hive')}
              >
                {t('hive.viewAll')}
              </Button>
            </XStack>
          </YStack>
        </YStack>
      </YStack>
    </YStack>
  );
};

export default HiveWidget;
