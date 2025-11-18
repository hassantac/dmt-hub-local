import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import DefaultDmtInboxItem from 'components/inbox/DefaultDmtInboxItem';
import DefaultHearingInboxItem from 'components/inbox/DefaultHearingInboxItem';
import DefaultInboxItem from 'components/inbox/DefaultInboxItem';
import useGetTaUser from 'hooks/useGetTAUser';
import { useTranslation } from 'react-i18next';
import { FlatList } from 'react-native-gesture-handler';
import { YStack } from 'tamagui';
import { AxiosApiResponse } from 'types & schemas/common.types';
import { IDashboardInboxType } from 'types & schemas/inbox/inbox.types';
import EmptyListItem from 'ui/general/EmptyListItem';
import Typography from 'ui/typography';
import { disableAutoTranslatorHeaders } from 'utils/axiosInterceptor.utils';
import { screenWidth } from 'utils/screenDimensions';

const MyInboxSection = () => {
  const { taUser } = useGetTaUser();
  const [t] = useTranslation();

  const { data: inboxList = [], isLoading } = useQuery({
    queryKey: ['dashboard/inbox/list', taUser?.taEmployeeId],
    queryFn: async () =>
      axios.get(
        `/v1/dashboard/inbox/list?taEmployeeId=${taUser?.taEmployeeId}`,
        disableAutoTranslatorHeaders
      ),
    select: (res: AxiosApiResponse<IDashboardInboxType[]>) =>
      res?.data?.result ?? [],
    enabled: !!taUser?.taEmployeeId,
  });

  if (!inboxList?.length) {
    return <></>;
  }

  return (
    <YStack mb='$24' f={1} ai={'flex-start'}>
      <YStack ai='flex-start'>
        <Typography px='$16' size='$18' semiBold color='#141414' mb='$16'>
          {t('home.inboxHighlights')}
        </Typography>
      </YStack>

      <FlatList
        horizontal
        showsHorizontalScrollIndicator={false}
        data={inboxList}
        keyExtractor={(_, idx) =>
          _.requestId?.toString() ||
          _.requestNumber?.toString() ||
          _.hearingId?.toString() ||
          idx?.toString()
        }
        renderItem={({ item, index }) => (
          <YStack f={1}>
            {item?.systemType === 'Time Attendance' ? (
              <DefaultInboxItem
                inboxData={item}
                ContainerProps={{
                  bg: '#FFEAFE',
                  bbw: 'unset',
                  bbc: 'unset',
                  w: '$295',
                  px: '$14',
                  br: '$3',
                  marginEnd: '$12',
                  marginStart: index === 0 ? '$16' : '$0',
                  bw: 1,
                  h: '100%',
                }}
                isFromDashboard
              />
            ) : item?.systemType === 'DmtHub Inbox' ? (
              <DefaultDmtInboxItem
                inboxData={{
                  ...item,
                  creationDate: item?.date ? +item?.date : undefined,
                  creator: {
                    userNameAr: item?.employeeArabicName ?? '',
                    userNameEn: item?.employeeEnglishName ?? '',
                    email: '',
                    userId: 0,
                    profileImage: null,
                    mobile: '',
                  },
                }}
                ContainerProps={{
                  bg: '#EAF6FF',
                  bbw: 'unset',
                  bbc: 'unset',
                  w: '$295',
                  px: '$14',
                  br: '$3',
                  marginEnd: '$12',
                  marginStart: index === 0 ? '$16' : '$0',
                  bw: 1,
                  h: '100%',
                }}
                isFromDashboard
              />
            ) : item?.systemType === 'Hearing Inbox' ? (
              <DefaultHearingInboxItem
                inboxData={{
                  ...item,
                  creationDate: item?.date ? +item?.date : undefined,
                  creator: {
                    userNameAr: item?.employeeArabicName ?? '',
                    userNameEn: item?.employeeEnglishName ?? '',
                    email: '',
                    userId: 0,
                    profileImage: null,
                    mobile: '',
                  },
                }}
                ContainerProps={{
                  bg: '#FFF1EA',
                  bbw: 'unset',
                  bbc: 'unset',
                  w: '$295',
                  px: '$14',
                  br: '$3',
                  marginEnd: '$12',
                  marginStart: index === 0 ? '$16' : '$0',
                  bw: 1,
                  h: '100%',
                }}
                isFromDashboard
              />
            ) : (
              <></>
            )}
          </YStack>
        )}
        ListEmptyComponent={
          <EmptyListItem
            ContainerProps={{ h: '$295', w: screenWidth }}
            isLoading={isLoading}
            title={t('home.noNewsYet')}
          />
        }
      />
    </YStack>
  );
};

export default MyInboxSection;
