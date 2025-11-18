import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { useLocalSearchParams } from 'expo-router';
import { includes, isEmpty } from 'lodash';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ScrollView, YStack } from 'tamagui';
import { AxiosApiResponse } from 'types & schemas/common.types';
import { INewsDetailsType } from 'types & schemas/news.types';
import DefaultAttachmentView from 'ui/general/DefaultAttachmentView';
import LoaderComponent from 'ui/general/LoaderComponent';
import PrimaryHeader from 'ui/general/PrimaryHeader';
import ThumbnailImage from 'ui/general/ThumbnailImage';
import Typography from 'ui/typography';
import CustomSkeleton from 'ui/general/CustomSkeleton';
import dMoment from 'utils/dMoment.utils';

const NewsDetails = () => {
  const { top } = useSafeAreaInsets();
  const { id } = useLocalSearchParams();

  const { data: newsData, isLoading } = useQuery({
    queryKey: ['news/searchById', id],
    queryFn: async () => axios.get(`/v1/news/searchById?id=${id}`),
    select: (res: AxiosApiResponse<INewsDetailsType>) => res?.data?.result,
    enabled: !!id,
  });

  return (
    <YStack f={1} pt={top} bg='white'>
      <PrimaryHeader hasBackBtn />
      {isLoading ? (
        <YStack px='$16' pt='$16'>
          <CustomSkeleton height={220} width='100%' borderRadius={12} />
          <CustomSkeleton height={20} width='75%' borderRadius={10} />
          <CustomSkeleton height={20} width='40%' borderRadius={10} />
          <CustomSkeleton height={20} width='60%' borderRadius={10} />
          <CustomSkeleton height={20} width='40%' borderRadius={10} />
          <CustomSkeleton height={20} width='80%' borderRadius={10} />
          <CustomSkeleton height={20} width='45%' borderRadius={10} />
        </YStack>
      ) : (
        <LoaderComponent isLoading={isLoading} hasData={!isEmpty(newsData)}>
          <ScrollView
            contentContainerStyle={{ flexGrow: 1, paddingBottom: 100 }}
            showsVerticalScrollIndicator={false}
          >
            <YStack p='$16' gap='$16' ai='flex-start'>
              <ThumbnailImage
                w='100%'
                h='$219'
                borderRadius='$3'
                overflow='hidden'
                uri={require('assets/images/news-empty.png')}
                contentType={newsData?.media?.contentType}
                docId={newsData?.media?.externalDocumentId}
              />
              <YStack f={1}>
                <Typography size='$18' semiBold mb='$8'>
                  {newsData?.subject}
                </Typography>
                <Typography color='#A6A6A6' size='$14' medium mb='$16'>
                  {dMoment(newsData?.creationDate).format('MMMM DD,YYYY')}
                </Typography>
              </YStack>
              <Typography size='$14' lh='$24' pt='$20'>
                {newsData?.body}
              </Typography>
              {includes(newsData?.media?.contentType, 'pdf') && (
                <DefaultAttachmentView
                  contentType={newsData?.media?.contentType as string}
                  docName={newsData?.media?.docName as string}
                  docId={newsData?.media?.docId as number}
                  externalDocumentId={
                    newsData?.media?.externalDocumentId as string
                  }
                />
              )}
            </YStack>
          </ScrollView>
        </LoaderComponent>
      )}
    </YStack>
  );
};

export default NewsDetails;
