import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Circle, ScrollView, Square, XStack, YStack } from 'tamagui';
import PrimaryHeader from 'ui/general/PrimaryHeader';
import Typography from 'ui/typography';
import { router, useLocalSearchParams } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { AxiosApiResponse } from 'types & schemas/common.types';
import { IDmtInboxDetailType } from 'types & schemas/inbox/inbox.types';
import LoaderComponent from 'ui/general/LoaderComponent';
import { isEmpty } from 'lodash';
import { getNameColorSync } from 'utils/getNameInitials';
import { disableAutoTranslatorHeaders } from 'utils/axiosInterceptor.utils';
import { useTranslation } from 'react-i18next';
import LanguageContentSwitcher from 'ui/general/LanguageContentSwitcher';
import { FileClipIconSvg, OutlineDateCalendar } from 'assets/icons';
import DmtInboxWorkflow from 'components/inbox/DmtInboxWorkflows';
import DmtInboxRequestDetails from 'components/inbox/DmtInboxRequestDetails';
import DmtInboxActions from 'components/inbox/DmtInboxActions';
import DmtInboxRequestHistory from 'components/inbox/DmtInboxRequestHistory';
import CustomSkeleton from 'ui/general/CustomSkeleton';
import { getDmtStatusColor } from 'utils/getDmtInboxStatusColor';
import dMoment from 'utils/dMoment.utils';
import DmtInboxAttachments from 'components/inbox/DmtInboxAttachments';

type IParamsType = {
  id: string;
  hearingId?: string;
  navigatingFrom: 'dashboard' | 'inbox';
};

const HearingDetail = () => {
  const { top } = useSafeAreaInsets();
  const { id, hearingId, navigatingFrom } = useLocalSearchParams<IParamsType>();
  const [t] = useTranslation();

  const { data: inboxData, isLoading } = useQuery({
    queryKey: ['hearing-inbox/vote/fetchById', id, hearingId],
    queryFn: async () =>
      axios.get(
        `/v1/hearing-inbox/vote/fetchById?requestId=${id}${
          hearingId ? `&hearingId=${hearingId}` : ''
        }`,
        disableAutoTranslatorHeaders
      ),
    select: (res: AxiosApiResponse<IDmtInboxDetailType>) => res?.data?.result,
    enabled: Boolean(id) && Boolean(hearingId),
  });

  const { initials, color } = getNameColorSync(
    inboxData?.requestHeader?.creator?.userNameEn!
  );

  const { color: statusColor } = getDmtStatusColor(
    inboxData?.requestHeader?.service?.serviceNameEn as string
  );

  return (
    <YStack f={1} pt={top + 5} bg='white'>
      <PrimaryHeader
        hasBackBtn
        title={t('inbox.details')}
        onPressBack={() => {
          if (navigatingFrom === 'dashboard') {
            router.back();
          } else {
            router.navigate({
              pathname: '/private/inbox',
              params: { activeTab: '3' },
            });
          }
        }}
      />
      {isLoading ? (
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
      ) : (
        <LoaderComponent isLoading={isLoading} hasData={!isEmpty(inboxData)}>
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
              <Typography size='$16' semiBold col={statusColor}>
                <LanguageContentSwitcher
                  titleEn={inboxData?.requestHeader?.service?.serviceNameEn}
                  titleAr={inboxData?.requestHeader?.service?.serviceNameAr}
                />
              </Typography>
              <YStack
                f={1}
                bg='#F8F8F8'
                br='$3'
                py='$24'
                px='$16'
                mt='$15'
                mb='$16'
              >
                <XStack f={1} ai='center' gap='$12' mb='$16'>
                  <Circle size='$40' $lgMobiles={{ size: '$55' }} bg={color}>
                    <Typography
                      size='$16'
                      $lgMobiles={{ fontSize: '$22' }}
                      semiBold
                      col='white'
                    >
                      {initials}
                    </Typography>
                  </Circle>
                  <YStack gap='$4' f={1}>
                    <Typography size='$16' medium numberOfLines={2}>
                      <LanguageContentSwitcher
                        titleEn={inboxData?.requestHeader?.creator?.userNameEn}
                        titleAr={inboxData?.requestHeader?.creator?.userNameAr}
                      />
                    </Typography>
                    <Typography size='$14'>
                      {inboxData?.requestHeader?.creator?.email}
                    </Typography>
                  </YStack>
                  <XStack h='100%' ai='flex-start'>
                    <XStack
                      ai='center'
                      jc='center'
                      py='$3'
                      px='$10'
                      bw='$1'
                      br='$2'
                      boc='#CB7A00'
                      bg='#FFFBF0'
                    >
                      <Typography
                        size='$12'
                        lh='$12'
                        p='$0'
                        medium
                        color='#CB7A00'
                      >
                        <LanguageContentSwitcher
                          titleEn={
                            inboxData?.requestHeader?.organization?.orgCode
                          }
                          titleAr={
                            inboxData?.requestHeader?.organization?.orgCode
                          }
                        />
                      </Typography>
                    </XStack>
                  </XStack>
                </XStack>
                <XStack ai='center' gap='$10'>
                  <XStack f={1} flexShrink={0} gap='$10'>
                    <Square
                      size='$36'
                      br='$2'
                      bg='white'
                      ai='center'
                      jc='center'
                    >
                      <FileClipIconSvg />
                    </Square>
                    <YStack f={1}>
                      <Typography size='$12' col='#7D7D7D' mb='$2'>
                        {t('inbox.requestNo')}
                      </Typography>
                      <Typography size='$12' medium col='#000'>
                        {inboxData?.requestHeader?.requestNumber}
                      </Typography>
                    </YStack>
                  </XStack>
                  <XStack f={1} flexShrink={0} gap='$10'>
                    <Square
                      size='$36'
                      br='$2'
                      bg='white'
                      ai='center'
                      jc='center'
                    >
                      <OutlineDateCalendar color='#00A2A0' />
                    </Square>
                    <YStack f={1}>
                      <Typography size='$12' col='#7D7D7D' mb='$2'>
                        {t('inbox.requestDate')}
                      </Typography>
                      <Typography size='$12' medium col='#000'>
                        {inboxData?.requestHeader?.creationDate
                          ? dMoment(
                              inboxData?.requestHeader?.creationDate
                            ).format('DD MMM YYYY')
                          : '-- -- --'}
                      </Typography>
                    </YStack>
                  </XStack>
                </XStack>
              </YStack>
              <DmtInboxWorkflow workflows={inboxData?.workflowSteps ?? []} />
              {inboxData?.sectionsFields?.map((val, idx) => (
                <DmtInboxRequestDetails
                  key={`${val.headingEn}-${idx}`}
                  headingEn={val.headingEn}
                  headingAr={val.headingAr}
                  collapsable={val.collapsable}
                  inboxFields={val.fields ?? []}
                />
              ))}
              <DmtInboxAttachments documents={inboxData?.documents} />
              <DmtInboxActions
                actions={inboxData?.actions ?? []}
                requestId={inboxData?.requestHeader?.requestId as number}
                hearingId={inboxData?.requestHeader?.hearingId}
                variant='hearing'
              />
              {inboxData?.historyLogs && inboxData?.historyLogs?.length > 0 ? (
                <DmtInboxRequestHistory history={inboxData?.historyLogs} />
              ) : null}
            </YStack>
          </ScrollView>
        </LoaderComponent>
      )}
    </YStack>
  );
};

export default HearingDetail;
