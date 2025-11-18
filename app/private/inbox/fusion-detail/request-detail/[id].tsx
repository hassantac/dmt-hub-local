import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ScrollView, YStack } from 'tamagui';
import PrimaryHeader from 'ui/general/PrimaryHeader';
import { router, useLocalSearchParams } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import axios, { AxiosResponse } from 'axios';
import LoaderComponent from 'ui/general/LoaderComponent';
import { isEmpty } from 'lodash';
import { disableAutoTranslatorHeaders } from 'utils/axiosInterceptor.utils';
import { useTranslation } from 'react-i18next';
import CustomSkeleton from 'ui/general/CustomSkeleton';
import { loadDataFromXml } from 'utils/loadFromXml';
import DmtInboxRequestDetails from 'components/inbox/DmtInboxRequestDetails';
import i18n from 'utils/i18n';

type IParamsType = {
  id: string;
};

const FusionRequestDetail = () => {
  const { top } = useSafeAreaInsets();
  const { id } = useLocalSearchParams<IParamsType>();
  const [t] = useTranslation();

  const { data: requestDetail = [], isLoading } = useQuery({
    queryKey: ['oracle-fusion/task/fetchPayload', id],
    queryFn: async () =>
      axios.get(
        `/v1/oracle-fusion/task/fetchPayload?taskNumber=${id}&lang=${
          i18n.language ?? 'en'
        }`,
        disableAutoTranslatorHeaders
      ),
    select: (res: AxiosResponse<string>) => loadDataFromXml(res?.data),
    enabled: Boolean(id),
  });

  function splitCamelCase(str: string) {
    return str?.replace(/([a-z])([A-Z])/g, '$1 $2');
  }

  return (
    <YStack f={1} pt={top + 5} bg='white'>
      <PrimaryHeader hasBackBtn title={t('inbox.requestDetails')} />
      <LoaderComponent
        isLoading={isLoading}
        hasData={!isEmpty(requestDetail)}
        LoadingSkeletons={
          <>
            <YStack px='$16' mt='$15'>
              <CustomSkeleton height={20} width='70%' borderRadius={10} />
              <CustomSkeleton height={150} width='100%' borderRadius={10} />
            </YStack>
            <YStack px='$16'>
              <CustomSkeleton height={90} width='100%' borderRadius={10} />
              <CustomSkeleton height={175} width='100%' borderRadius={12} />
              <CustomSkeleton height={195} width='100%' borderRadius={12} />
              <CustomSkeleton height={195} width='100%' borderRadius={12} />
            </YStack>
          </>
        }
      >
        <ScrollView
          nestedScrollEnabled
          contentContainerStyle={{ flexGrow: 1, px: '$16' }}
          showsVerticalScrollIndicator={false}
        >
          <YStack
            pt='$10'
            $lgMobiles={{
              pt: '$30',
            }}
            pb='$10'
          >
            {requestDetail?.map((val, idx) => {
              const inputFields =
                val.data
                  ?.map(d => ({
                    labelEn: splitCamelCase(d?.key),
                    labelAr: splitCamelCase(d?.key),
                    valueAr: typeof d?.value === 'string' ? d?.value : '',
                    valueEn: typeof d?.value === 'string' ? d?.value : '',
                  }))
                  ?.filter(val => !!val?.valueEn || !!val?.valueAr) ?? [];
              if (inputFields?.length > 0) {
                return (
                  <DmtInboxRequestDetails
                    key={`${val.key}-${idx}`}
                    headingEn={splitCamelCase(val?.key)}
                    headingAr={splitCamelCase(val?.key)}
                    collapsable={false}
                    inboxFields={
                      val.data
                        ?.map(d => ({
                          labelEn: splitCamelCase(d?.key),
                          labelAr: splitCamelCase(d?.key),
                          valueAr: typeof d?.value === 'string' ? d?.value : '',
                          valueEn: typeof d?.value === 'string' ? d?.value : '',
                        }))
                        ?.filter(val => !!val?.valueEn || !!val?.valueAr) ?? []
                    }
                    renderAsHtml={val?.key === 'notificationDetail'}
                  />
                );
              }
              return null;
            })}
          </YStack>
        </ScrollView>
      </LoaderComponent>
    </YStack>
  );
};

export default FusionRequestDetail;
