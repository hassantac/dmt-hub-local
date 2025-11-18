import { TimeCalendarIcon, UserCircleSvg } from 'assets/icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Circle, ScrollView, XStack, YStack } from 'tamagui';
import PrimaryHeader from 'ui/general/PrimaryHeader';
import Typography, { TypographyText } from 'ui/typography';
import BottomSheet from '@gorhom/bottom-sheet';
import { useRef, useState } from 'react';
import RemarksSheet from 'ui/sheets/RemarksSheet';
import Button from 'ui/button';
import { router, useLocalSearchParams } from 'expo-router';
import useGetTaUser from 'hooks/useGetTAUser';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { AxiosApiResponse } from 'types & schemas/common.types';
import { ITAInboxDetailType } from 'types & schemas/inbox/inbox.types';
import LoaderComponent from 'ui/general/LoaderComponent';
import { isEmpty } from 'lodash';
import { getNameColorSync } from 'utils/getNameInitials';
import ManualRequestInfo from 'components/inbox/ManualRequestInfo';
import PermissionRequestInfo from 'components/inbox/PermissionRequestInfo';
import { disableAutoTranslatorHeaders } from 'utils/axiosInterceptor.utils';
import i18n from 'utils/i18n';
import { useTranslation } from 'react-i18next';
import CustomSkeleton from 'ui/general/CustomSkeleton';
import dMoment from 'utils/dMoment.utils';

type IParamsType = {
  requestId: string;
  serviceType: string;
  navigatingFrom: 'dashboard' | 'inbox';
};

const Detail = () => {
  const { top } = useSafeAreaInsets();
  const { taUser } = useGetTaUser();
  const { requestId, serviceType, navigatingFrom } =
    useLocalSearchParams<IParamsType>();

  const [type, setType] = useState<'Approve' | 'Reject'>('Approve');
  const bottomSheetRef = useRef<BottomSheet>(null);
  const [t] = useTranslation();

  const { data: inboxData, isLoading } = useQuery({
    queryKey: [
      'ta/inbox/fetchById',
      taUser?.taEmployeeId,
      requestId,
      serviceType,
    ],
    queryFn: async () =>
      axios.get(
        `/v1/ta/inbox/fetchById?taEmployeeId=${taUser?.taEmployeeId}&requestId=${requestId}&serviceType=${serviceType}`,
        disableAutoTranslatorHeaders
      ),
    select: (res: AxiosApiResponse<ITAInboxDetailType>) => res?.data?.result,
    enabled: Boolean(
      !!taUser && !!taUser?.taEmployeeId && !!requestId && !!serviceType
    ),
  });

  const { initials, color } = getNameColorSync(
    inboxData?.requesterInfo?.employeeName!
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
            router.navigate('/private/inbox');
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
              <Typography size='$16' medium>
                {inboxData?.requestInfo?.serviceType === 'ManualEntry'
                  ? t('inbox.manualRequestOne')
                  : t('inbox.requestPermissionOne')}
              </Typography>
              <YStack f={1} bg='#F8F8F8' br='$3' py='$20' px='$16' mt='$17'>
                <XStack f={1}>
                  <XStack f={1} ai={'center'} gap={'$12'} pt='$25' pb='$20'>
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
                    <YStack f={1} gap={'$1'}>
                      <Typography size='$16' medium numberOfLines={2}>
                        {i18n.language === 'ar'
                          ? inboxData?.requesterInfo?.employeeArabicName
                          : inboxData?.requesterInfo?.employeeName ?? ''}
                      </Typography>
                      <Typography size='$14'>
                        {inboxData?.requesterInfo?.employeeNo}
                      </Typography>
                    </YStack>
                  </XStack>
                  <YStack
                    px='$10'
                    py='$3'
                    bw='$1'
                    br={6}
                    borderColor='#0BB645'
                    position='absolute'
                    right={0}
                    top={2}
                  >
                    <Typography size='$10' col='#0BB645' semiBold>
                      {i18n.language === 'ar'
                        ? inboxData?.requestInfo?.statusNameArabic
                        : inboxData?.requestInfo?.statusName}
                    </Typography>
                  </YStack>
                </XStack>
                <XStack justifyContent='space-between'>
                  <XStack f={1} gap={'$10'} ai={'center'}>
                    <TimeCalendarIcon />
                    <YStack gap={'$1'}>
                      <Typography
                        size={'$12'}
                        fontWeight={400}
                        ai={'center'}
                        color={'#7D7D7D'}
                      >
                        {t('inbox.requestDate')}
                      </Typography>
                      <Typography
                        size={'$12'}
                        $lgMobiles={{ fontSize: '$13' }}
                        medium
                      >
                        {inboxData?.requestInfo?.createdDate
                          ? dMoment(inboxData?.requestInfo?.createdDate).format(
                              'DD MMM YYYY'
                            )
                          : '-- -- --'}
                      </Typography>
                    </YStack>
                  </XStack>
                  <XStack f={1} gap={'$10'} ai={'center'}>
                    <UserCircleSvg />
                    <YStack gap={'$1'}>
                      <Typography
                        size={'$12'}
                        fontWeight={400}
                        color={'#7D7D7D'}
                      >
                        {inboxData?.requestInfo?.serviceType === 'ManualEntry'
                          ? t('inbox.reasonName')
                          : t('inbox.permissionName')}
                      </Typography>
                      <TypographyText
                        fontSize={'$12'}
                        $lgMobiles={{ fontSize: '$13' }}
                        medium
                        numberOfLines={1}
                      >
                        {inboxData?.requestInfo?.serviceType === 'ManualEntry'
                          ? i18n.language === 'ar'
                            ? inboxData?.manualEntryAttributes?.reasonArabicName
                            : inboxData?.manualEntryAttributes?.reasonName
                          : i18n.language === 'ar'
                          ? inboxData?.permissionReqAttributes?.permArabicName
                          : inboxData?.permissionReqAttributes?.permName}
                      </TypographyText>
                    </YStack>
                  </XStack>
                </XStack>
              </YStack>
            </YStack>
            {inboxData?.requestInfo?.serviceType === 'ManualEntry' ? (
              <ManualRequestInfo inboxData={inboxData} />
            ) : (
              <PermissionRequestInfo inboxData={inboxData!} />
            )}
          </ScrollView>

          <XStack
            mb='$20'
            $lgMobiles={{
              mb: '$40',
              mt: '$50',
            }}
            mt='$20'
            px='$16'
            gap='$11'
          >
            <Button
              size='large'
              w={'50%'}
              f={1}
              onPress={() => {
                setType('Approve');
                bottomSheetRef.current?.expand();
              }}
            >
              {t('inbox.accept')}
            </Button>
            <Button
              size='large'
              w={'50%'}
              variant='danger'
              f={1}
              onPress={() => {
                setType('Reject');
                bottomSheetRef.current?.expand();
              }}
            >
              {t('inbox.reject')}
            </Button>
          </XStack>
        </LoaderComponent>
      )}
      <RemarksSheet
        requestItems={[
          {
            requestId: inboxData?.requestInfo?.requestId!,
            serviceType: inboxData?.requestInfo?.serviceType!,
          },
        ]}
        actionType={type}
        onSuccess={() => {
          router.navigate({
            pathname: '/private/inbox',
            params: { resetFilters: 'true' },
          });
          bottomSheetRef.current?.close();
        }}
        bottomSheetRef={bottomSheetRef}
      />
    </YStack>
  );
};

export default Detail;
