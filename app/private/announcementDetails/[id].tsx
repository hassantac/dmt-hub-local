import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { useLocalSearchParams } from 'expo-router';
import { isEmpty } from 'lodash';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ScrollView, YStack } from 'tamagui';
import { IAnnouncementsType } from 'types & schemas/announcements.types';
import { AxiosApiResponse } from 'types & schemas/common.types';
import DefaultAttachmentView from 'ui/general/DefaultAttachmentView';
import LoaderComponent from 'ui/general/LoaderComponent';
import PrimaryHeader from 'ui/general/PrimaryHeader';
import ThumbnailImage from 'ui/general/ThumbnailImage';
import Typography from 'ui/typography';
import CustomSkeleton from 'ui/general/CustomSkeleton';
import dMoment from 'utils/dMoment.utils';

const AnnouncementDetails = () => {
  const { top } = useSafeAreaInsets();
  const { id } = useLocalSearchParams();

  const { data: announcementData, isLoading } = useQuery({
    queryKey: ['news/searchById', id],
    queryFn: async () => axios.get(`/v1/announcements/searchById?id=${id}`),
    select: (res: AxiosApiResponse<IAnnouncementsType>) => res?.data?.result,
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
        </YStack>
      ) : (
        <LoaderComponent
          isLoading={isLoading}
          hasData={!isEmpty(announcementData)}
        >
          <ScrollView
            contentContainerStyle={{ flexGrow: 1, paddingBottom: 100 }}
            showsVerticalScrollIndicator={false}
          >
            <YStack p='$16' gap='$16' ai={'center'}>
              <ThumbnailImage
                w='100%'
                h='$219'
                borderRadius='$3'
                overflow='hidden'
                uri={require('assets/images/announcement-empty.png')}
                contentType={announcementData?.media?.contentType}
                docId={announcementData?.media?.externalDocumentId}
              />
              <YStack gap='$8' w='100%'>
                {announcementData?.createdOn ? (
                  <Typography color='#434343' size='$14' medium>
                    {dMoment(announcementData?.createdOn).format(
                      'DD MMMM YYYY'
                    )}
                  </Typography>
                ) : null}
                <Typography size='$18' semiBold col='#1C1C1C'>
                  {announcementData?.subject}
                </Typography>
              </YStack>
              <YStack w='100%' mb='$29'>
                <Typography size='$14' lh='$24'>
                  {announcementData?.body}
                </Typography>
              </YStack>
              {announcementData?.documents?.map(doc => {
                return <DefaultAttachmentView key={doc.docId} {...doc} />;
              })}
            </YStack>
          </ScrollView>
        </LoaderComponent>
      )}
    </YStack>
  );
};

export default AnnouncementDetails;
