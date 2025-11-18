import { CalanderIconSvg, CallIconSvg } from 'assets/icons';
import { useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ScrollView, View, XStack, YStack } from 'tamagui';
import PrimaryHeader from 'ui/general/PrimaryHeader';
import Typography from 'ui/typography';
import IconButton from 'ui/general/IconButton';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { AxiosApiResponse } from 'types & schemas/common.types';
import AvatarImage from 'ui/general/AvatarImage';
import { IDiscountType } from 'types & schemas/discount.types';
import LoaderComponent from 'ui/general/LoaderComponent';
import { isEmpty } from 'lodash';
import * as Linking from 'expo-linking';
import ThumbnailImage from 'ui/general/ThumbnailImage';
import DefaultAttachmentView from 'ui/general/DefaultAttachmentView';
import CustomSkeleton from 'ui/general/CustomSkeleton';
import { useTranslation } from 'react-i18next';
import dMoment from 'utils/dMoment.utils';

const DiscountDetails = () => {
  const { top } = useSafeAreaInsets();
  const { id } = useLocalSearchParams();

  const { t } = useTranslation();

  const { data: discountDetails, isLoading } = useQuery({
    queryKey: ['discounts/searchById', id],
    queryFn: async () => axios.get(`/v1/discounts/searchById?id=${id}`),
    select: (res: AxiosApiResponse<IDiscountType>) => res?.data?.result,
    enabled: !!id,
  });

  return (
    <YStack f={1} pt={top} bg='white' minHeight='$100' minWidth='$2'>
      <PrimaryHeader hasBackBtn />
      {isLoading ? (
        <>
          <YStack pos={'relative'} px='$16'>
            <CustomSkeleton height={150} width='100%' borderRadius={12} />
            <YStack
              pos='absolute'
              b='$-25'
              l='$18'
              height='$74'
              width='$74'
              borderRadius='$12'
              borderColor='white'
              borderWidth={5}
              backgroundColor='#F8F8F8'
            ></YStack>
          </YStack>
          <YStack px='$16' mt='$40'>
            <CustomSkeleton height={20} width='75%' borderRadius={10} />
            <CustomSkeleton height={20} width='40%' borderRadius={10} />
          </YStack>
        </>
      ) : (
        <LoaderComponent
          isLoading={isLoading}
          hasData={!isEmpty(discountDetails)}
        >
          <ScrollView
            contentContainerStyle={{ flexGrow: 1, paddingBottom: 200 }}
            showsVerticalScrollIndicator={false}
          >
            <YStack px='$16' py='$8' jc='center' ai='center' w='100%'>
              <View h='$183' w='100%' pos='relative'>
                <ThumbnailImage
                  w='100%'
                  h='100%'
                  borderRadius='$3'
                  overflow='hidden'
                  uri={require('assets/images/discount-empty.png')}
                  contentType={discountDetails?.media?.contentType}
                  docId={discountDetails?.media?.externalDocumentId}
                />
                <AvatarImage
                  pos={'absolute'}
                  b='$-40'
                  l='$18'
                  size='$74'
                  docId={discountDetails?.icon?.externalDocumentId}
                  uri={require('assets/images/discount-placeholder.png')}
                />
              </View>
              <YStack pt='$61' ai='flex-start' w='100%' jc='center'>
                <View bg='#f7f7f7' px='$10' py='$5' borderRadius={4}>
                  <Typography size='$12' medium>
                    {discountDetails?.category?.valueEn}
                  </Typography>
                </View>
                <XStack gap='$7' pt='$12' pb='$16' ai={'center'}>
                  <Typography size='$12' semiBold>
                    {discountDetails?.company}
                  </Typography>
                  <View
                    display='flex'
                    jc='center'
                    ai='center'
                    bg='$primary'
                    px='$10'
                    py='$2'
                    borderRadius={5}
                  >
                    <Typography size='$12' col='white' semiBold>
                      {discountDetails?.discount}%
                    </Typography>
                  </View>
                </XStack>
                <Typography size='$14' mb='$16' lh='$24'>
                  {discountDetails?.details}
                </Typography>
                <XStack
                  px='$12'
                  borderRadius={6}
                  gap='$10'
                  ai='center'
                  py='$7'
                  backgroundColor='#f7f7f7'
                >
                  <CalanderIconSvg />
                  <XStack gap='$2'>
                    <Typography size='$14' col='#5C5C5C'>
                      {dMoment(discountDetails?.from).format('DD MMM YYYY')}
                    </Typography>
                    <Typography size='$14' col='#5C5C5C' bold>
                      {t('home.to')}
                    </Typography>
                    <Typography size='$14' col='#5C5C5C'>
                      {dMoment(discountDetails?.to).format('DD MMM YYYY')}
                    </Typography>
                  </XStack>
                </XStack>
                {discountDetails?.contactNo && (
                  <XStack
                    pt='$16'
                    w='100%'
                    gap='$12'
                    ai='center'
                    onPress={() =>
                      Linking.openURL(`tel: ${discountDetails?.contactNo}`)
                    }
                  >
                    <IconButton icon={CallIconSvg} />
                    <Typography>{discountDetails?.contactNo}</Typography>
                  </XStack>
                )}
              </YStack>
              <YStack pt='$24'>
                {discountDetails?.documents?.map(doc => (
                  <DefaultAttachmentView key={doc.docId} {...doc} />
                ))}
              </YStack>
            </YStack>
          </ScrollView>
        </LoaderComponent>
      )}
    </YStack>
  );
};

export default DiscountDetails;
