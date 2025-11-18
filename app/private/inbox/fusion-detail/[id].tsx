import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ScrollView, Square, XStack, YStack } from 'tamagui';
import PrimaryHeader from 'ui/general/PrimaryHeader';
import Typography from 'ui/typography';
import { router, useLocalSearchParams } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import axios, { AxiosResponse } from 'axios';
import { AxiosApiResponse } from 'types & schemas/common.types';
import LoaderComponent from 'ui/general/LoaderComponent';
import { find, flatMap, isEmpty } from 'lodash';
import { disableAutoTranslatorHeaders } from 'utils/axiosInterceptor.utils';
import { useTranslation } from 'react-i18next';
import {
  ADERPBookIconSVG,
  ADERPFileIconSVG,
  DoubleRightArrowIconSVG,
  InfoIconSVG,
  UserCircleSvg,
} from 'assets/icons';
import CustomSkeleton from 'ui/general/CustomSkeleton';
import { IFusionDetailType } from 'types & schemas/fusion/fusion.types';
import FusionAttachments from 'components/inbox/FusionAttachments';
import FusionComments from 'components/inbox/FusionComments';
import dMoment from 'utils/dMoment.utils';
import FusionHistory from 'components/inbox/FusionHistory';
import FusionActions from 'components/inbox/FusionActions';
import Button from 'ui/button';
import i18n from 'utils/i18n';
import LanguageContentSwitcher from 'ui/general/LanguageContentSwitcher';
import { loadDataFromXml } from 'utils/loadFromXml';
import { EntityColorPicker } from 'utils/getEntitiesColors';

type IParamsType = {
  id: string;
};

const FusionDetail = () => {
  const { top } = useSafeAreaInsets();
  const { id } = useLocalSearchParams<IParamsType>();
  const [t] = useTranslation();

  const { data: inboxData, isLoading } = useQuery({
    queryKey: ['oracle-fusion/task/fetchById', id],
    queryFn: async () =>
      axios.get(
        `/v1/oracle-fusion/task/fetchById?taskNumber=${id}&lang=${
          i18n.language ?? 'en'
        },`,
        disableAutoTranslatorHeaders
      ),
    select: (res: AxiosApiResponse<IFusionDetailType>) => res?.data?.result,
    enabled: Boolean(id),
  });

  const { data: requestDetail = [] } = useQuery({
    queryKey: ['oracle-fusion/task/fetchPayload', id],
    queryFn: async () =>
      axios.get(
        `/v1/oracle-fusion/task/fetchPayload?taskNumber=${id}&lang=${
          i18n.language ?? 'en'
        }`,
        disableAutoTranslatorHeaders
      ),
    select: (res: AxiosResponse<string>) => {
      const data = loadDataFromXml(res?.data);

      return flatMap(data, 'data');
    },
    enabled: Boolean(inboxData?.additionalInfo?.length),
  });

  return (
    <YStack f={1} pt={top + 5} bg='white'>
      <PrimaryHeader
        hasBackBtn
        title={t('inbox.details')}
        onPressBack={() => {
          router.navigate({
            pathname: '/private/inbox',
            params: { activeTab: '8' },
          });
        }}
      />

      <LoaderComponent
        isLoading={isLoading}
        hasData={!isEmpty(inboxData)}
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
            <XStack ai='center' jc='space-between'>
              <XStack f={1}>
                {inboxData?.entity ? (
                  <XStack
                    px='$10'
                    py='$5'
                    br={6}
                    ai='center'
                    jc='center'
                    bg={EntityColorPicker[inboxData?.entity] ?? '#287DB3'}
                  >
                    <Typography size='$10' medium color='#fff'>
                      {inboxData?.entity}
                    </Typography>
                  </XStack>
                ) : null}
              </XStack>
              <XStack
                px='$10'
                py='$5'
                bg='#F5FFF8'
                bw='$1'
                boc='#0BB645'
                br='$2'
              >
                <Typography size='$10' medium col='#0BB645'>
                  {inboxData?.state}
                </Typography>
              </XStack>
            </XStack>

            <YStack
              f={1}
              bg='#F8F8F8'
              br='$3'
              py='$24'
              px='$16'
              mt='$15'
              mb='$16'
            >
              <XStack f={1} flexShrink={0} gap='$10' mb='$18'>
                <Square size='$36' br='$2' bg='white' ai='center' jc='center'>
                  <ADERPBookIconSVG />
                </Square>
                <YStack f={1}>
                  <Typography size='$12' col='#7D7D7D' mb='$2'>
                    {t('inbox.title')}
                  </Typography>
                  <Typography size='$14' medium col='#000'>
                    {inboxData?.title}
                  </Typography>
                </YStack>
              </XStack>
              {/* <XStack f={1} flexShrink={0} gap='$10' mb='$18'>
                <Square size='$36' br='$2' bg='white' ai='center' jc='center'>
                  <ADERPBookIconSVG />
                </Square>
                <YStack f={1}>
                  <Typography size='$12' col='#7D7D7D' mb='$2'>
                    {t('inbox.ownerUser')}
                  </Typography>
                  <Typography size='$14' medium col='#000'>
                    {inboxData?.ownerUser}
                  </Typography>
                </YStack>
              </XStack> */}
              <XStack ai='center' gap='$10' mb='$18'>
                <XStack f={1} flexShrink={0} gap='$10'>
                  <Square size='$36' br='$2' bg='white' ai='center' jc='center'>
                    <UserCircleSvg />
                  </Square>
                  <YStack f={1}>
                    <Typography size='$12' col='#7D7D7D' mb='$2'>
                      {t('inbox.createdBy')}
                    </Typography>
                    <Typography size='$14' medium col='#000'>
                      {inboxData?.createdBy}
                    </Typography>
                  </YStack>
                </XStack>
                <XStack f={1} flexShrink={0} gap='$10'>
                  <Square size='$36' br='$2' bg='white' ai='center' jc='center'>
                    <ADERPFileIconSVG />
                  </Square>
                  <YStack f={1}>
                    <Typography size='$12' col='#7D7D7D' mb='$2'>
                      {t('inbox.requestNum')}
                    </Typography>
                    <Typography size='$14' medium col='#000'>
                      {inboxData?.number}
                    </Typography>
                  </YStack>
                </XStack>
              </XStack>
              <XStack ai='center' gap='$10' mb='$18'>
                <XStack f={1} flexShrink={0} gap='$10'>
                  <Square size='$36' br='$2' bg='white' ai='center' jc='center'>
                    <ADERPFileIconSVG />
                  </Square>
                  <YStack f={1}>
                    <Typography size='$12' col='#7D7D7D' mb='$2'>
                      {t('inbox.assignedDate')}
                    </Typography>
                    <Typography size='$14' medium col='#000'>
                      {inboxData?.assignedDate
                        ? dMoment(inboxData?.assignedDate).format('DD/MM/YYYY')
                        : '-- -- --'}
                    </Typography>
                  </YStack>
                </XStack>
                <XStack f={1} flexShrink={0} gap='$10'>
                  <Square size='$36' br='$2' bg='white' ai='center' jc='center'>
                    <ADERPBookIconSVG />
                  </Square>
                  <YStack f={1}>
                    <Typography size='$12' col='#7D7D7D' mb='$2'>
                      {t('inbox.createdDate')}
                    </Typography>
                    <Typography size='$14' medium col='#000'>
                      {inboxData?.createdDate
                        ? dMoment(inboxData?.createdDate).format('DD/MM/YYYY')
                        : '-- -- --'}
                    </Typography>
                  </YStack>
                </XStack>
              </XStack>
              {/* <XStack f={1} flexShrink={0} gap='$10'>
                <Square size='$36' br='$2' bg='white' ai='center' jc='center'>
                  <ChartIconSvg />
                </Square>
                <YStack f={1}>
                  <Typography size='$12' col='#7D7D7D' mb='$2'>
                    {t('inbox.priority')}
                  </Typography>
                  <Typography size='$12' medium col='#000'>
                    {inboxData?.priority}
                  </Typography>
                </YStack>
              </XStack> */}
            </YStack>
            {inboxData?.additionalInfo &&
            inboxData?.additionalInfo?.length > 0 ? (
              <XStack
                f={1}
                bg='#F8F8F8'
                br='$3'
                py='$24'
                px='$16'
                mt='$15'
                mb='$16'
                flexWrap='wrap'
              >
                {inboxData?.additionalInfo?.map((val, idx) => {
                  const keys = val?.attributeTag?.split('/') || [];
                  // Get values for single or multiple keys
                  const values = keys
                    .map(k => find(requestDetail, v => v?.key === k)?.value)
                    .join(' '); // join with space

                  return (
                    <XStack
                      w='50%'
                      flexShrink={0}
                      gap='$10'
                      mb='$18'
                      key={val?.attributeTag}
                      pr={idx % 2 === 0 ? '$10' : 'unset'}
                      pl={idx % 2 === 0 ? 'unset' : '$10'}
                    >
                      <Square
                        size='$36'
                        br='$2'
                        bg='white'
                        ai='center'
                        jc='center'
                      >
                        <InfoIconSVG color='#00A2A0' />
                      </Square>
                      <YStack f={1}>
                        <Typography size='$12' col='#7D7D7D' mb='$2'>
                          <LanguageContentSwitcher
                            titleAr={val?.labelAr}
                            titleEn={val?.labelEn}
                          />
                        </Typography>
                        <Typography size='$14' medium col='#000'>
                          {values || ''}
                        </Typography>
                      </YStack>
                    </XStack>
                  );
                })}
              </XStack>
            ) : null}
            <Button
              variant='default'
              endIcon={DoubleRightArrowIconSVG}
              onPress={() => {
                router.navigate(
                  `/private/inbox/fusion-detail/request-detail/${id}`
                );
              }}
              mb='$16'
            >
              {t('inbox.viewRequestDetail')}
            </Button>
            <FusionAttachments id={id} />
            <FusionComments id={id} />
            <FusionActions
              id={id}
              actions={inboxData?.actionList ?? []}
              fromUserName={inboxData?.fromUserName as string}
              createdBy={inboxData?.creatorEmail}
            />
            <FusionHistory id={id} />
          </YStack>
        </ScrollView>
      </LoaderComponent>
    </YStack>
  );
};

export default FusionDetail;
