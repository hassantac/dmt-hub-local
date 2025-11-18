import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { useLocalSearchParams } from 'expo-router';
import { isEmpty } from 'lodash';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Circle, ScrollView, Stack, XStack, YStack } from 'tamagui';
import { AxiosApiResponse } from 'types & schemas/common.types';
import LoaderComponent from 'ui/general/LoaderComponent';
import PrimaryHeader from 'ui/general/PrimaryHeader';
import CustomSkeleton from 'ui/general/CustomSkeleton';
import useGlobalState from 'states/global.state';
import { useTranslation } from 'react-i18next';
import { getNameColorSync } from 'utils/getNameInitials';
import Typography from 'ui/typography';
import LanguageContentSwitcher from 'ui/general/LanguageContentSwitcher';
import { ICmsTrackingType } from 'types & schemas/cms/cms.types';
import moment from 'moment';
import i18n from 'utils/i18n';

const Tracking = () => {
  const { top } = useSafeAreaInsets();
  const { id } = useLocalSearchParams();
  const { cmsToken } = useGlobalState();

  const { t } = useTranslation();

  const { data: trackingData = [], isLoading } = useQuery({
    queryKey: ['cms/trackTransfer/fetchById', id],
    queryFn: async () =>
      axios.get(`/v1/cms/trackTransfer/fetchById`, {
        params: {
          cms_token: cmsToken,
          documentId: id,
          language: i18n.language === 'en' ? 'EN' : 'AR',
        },
      }),
    select: (res: AxiosApiResponse<ICmsTrackingType[]>) => {
      return res?.data?.result ?? [];
    },
    enabled: !!id && !!cmsToken,
  });

  return (
    <YStack f={1} pt={top} bg='white'>
      <PrimaryHeader hasBackBtn title={t('cms.tracking')} />

      <LoaderComponent
        isLoading={isLoading}
        hasData={!isEmpty(trackingData)}
        errorMessage={t('common.noRecordFound')}
        LoadingSkeletons={
          <YStack px='$16' pt='$16'>
            <CustomSkeleton height={100} width='100%' borderRadius={12} />
            <CustomSkeleton height={100} width='100%' borderRadius={12} />
            <CustomSkeleton height={100} width='100%' borderRadius={12} />
          </YStack>
        }
      >
        <ScrollView
          contentContainerStyle={{ flexGrow: 1, paddingBottom: 100 }}
          showsVerticalScrollIndicator={false}
        >
          <YStack mt='$35' px='$16'>
            {trackingData?.map((val, idx) => {
              const { initials: fromInitials, color: fromColor } =
                getNameColorSync(val?.fromUserFullName);
              const { initials: toInitials, color: toColor } = getNameColorSync(
                val?.toUserFullName
              );
              return (
                <XStack key={val.id} gap='$7'>
                  <XStack w='$8' jc='center' pos='relative'>
                    <Circle
                      size='$8'
                      bg='#00A2A0'
                      pos='absolute'
                      t='$4'
                      l='$0'
                    />
                    {idx !== trackingData?.length - 1 ? (
                      <Stack
                        w='$2'
                        bg='#00A2A0'
                        mb='$-4'
                        mt={idx === 0 ? '$4' : 'unset'}
                      />
                    ) : (
                      <></>
                    )}
                  </XStack>
                  <YStack f={1} py='$16' px='$9' bg='#F7F7F7' br='$2' mb='$16'>
                    <Typography size='$12' mb='$14' col='#00A2A0'>
                      {val.createdDate
                        ? moment(val.createdDate).format('DD/MM/YYYY')
                        : '-- -- --'}
                    </Typography>
                    <XStack gap='$3' mb='$24'>
                      <Circle size='$33' bg={fromColor}>
                        <Typography
                          size='$11'
                          semiBold
                          col='white'
                          tt='uppercase'
                        >
                          {fromInitials}
                        </Typography>
                      </Circle>
                      <YStack f={1}>
                        <Typography size='$14' col='#585858' mb='$2'>
                          {t('home.from')}:
                        </Typography>
                        <Typography size='$14' medium col='#292929'>
                          <LanguageContentSwitcher
                            titleEn={val.fromUserFullName}
                            titleAr={val.fromUserFullNameAr}
                          />
                        </Typography>
                      </YStack>
                    </XStack>
                    <XStack gap='$3' mb='$20'>
                      <Circle size='$33' bg={toColor}>
                        <Typography
                          size='$11'
                          semiBold
                          col='white'
                          tt='uppercase'
                        >
                          {toInitials}
                        </Typography>
                      </Circle>
                      <YStack f={1}>
                        <Typography size='$14' col='#585858' mb='$2'>
                          {t('home.to')}:
                        </Typography>
                        <Typography size='$14' medium col='#292929'>
                          <LanguageContentSwitcher
                            titleEn={val.toUserFullName}
                            titleAr={val.toUserFullNameAr}
                          />
                        </Typography>
                      </YStack>
                    </XStack>
                    {/* {val.tsfDescription ? (
                      <Typography size='$12' col='#000000' mb='$12'>
                        {val.tsfDescription ?? ''}
                      </Typography>
                    ) : null} */}
                    <XStack ai='center' gap='$4'>
                      <XStack
                        px='$10'
                        py='$1'
                        ai='center'
                        h='$23'
                        bw='$1'
                        boc='#00A24C'
                        bg='#EDFFF5'
                        br='$2'
                      >
                        <Typography size='$12' medium col='#00A24C'>
                          <LanguageContentSwitcher
                            titleEn={val.purpose}
                            titleAr={val.purposeAr}
                          />
                        </Typography>
                      </XStack>
                      {/* {val.tsfIsRead === 'True' && (
                        <XStack
                          h='$23'
                          w='$23'
                          ai='center'
                          jc='center'
                          bg='#D6F5F4'
                          br='$1'
                        >
                          <MArkAsReadIconSvg />
                        </XStack>
                      )} */}
                    </XStack>
                  </YStack>
                </XStack>
              );
            })}
          </YStack>
        </ScrollView>
      </LoaderComponent>
    </YStack>
  );
};

export default Tracking;
