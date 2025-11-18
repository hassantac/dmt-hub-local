import { FlashList } from '@shopify/flash-list';
import {
  useInfiniteQuery,
  useMutation,
  useQueryClient,
} from '@tanstack/react-query';
import {
  AnnouncementNotificationIconSvg,
  DiscountListNotificationIconSvg,
  DiscountNotificationIconSvg,
  GeneralNotificationIconSvg,
  InboxNotificationIconSvg,
  InboxRequestNotificationIconSvg,
  NewsNotificationIconSvg,
  NotificationNotificationIconSvg,
  ReceivedTaskNotificationIconSvg,
  ReminderNotificationIconSvg,
  SentTaskNotificationIconSvg,
  ServiceNotificationIconSvg,
  TaskNotificationIconSvg,
} from 'assets/icons';
import axios from 'axios';
import NotificationMenu from 'components/notification/NotificationMenu';
import { defaultPageSize } from 'config';
import { useTranslation } from 'react-i18next';
import { I18nManager } from 'react-native';
import { RefreshControl } from 'react-native-gesture-handler';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Circle, Stack, XStack, YStack } from 'tamagui';
import { AxiosApiResponse } from 'types & schemas/common.types';
import { ISingleNotification } from 'types & schemas/notification.types';
import CustomSkeleton from 'ui/general/CustomSkeleton';
import EmptyListItem from 'ui/general/EmptyListItem';
import PrimaryHeader from 'ui/general/PrimaryHeader';
import DefaultSpinner from 'ui/spinner/DefaultSpinner';
import Typography from 'ui/typography';
import dMoment from 'utils/dMoment.utils';
import notificationRouting from 'utils/notification.routing.utils';

export const notificationIconsTypes = {
  announcement: <AnnouncementNotificationIconSvg />,
  notification: <NotificationNotificationIconSvg />,
  task: <TaskNotificationIconSvg />,
  received_task: <ReceivedTaskNotificationIconSvg />,
  sent_task: <SentTaskNotificationIconSvg />,
  discount: <DiscountNotificationIconSvg />,
  discounts_list: <DiscountListNotificationIconSvg />,
  news: <NewsNotificationIconSvg />,
  inbox_ta: <InboxNotificationIconSvg />,
  inbox_request_ta: <InboxRequestNotificationIconSvg />,
  inbox_dhub: <InboxNotificationIconSvg />,
  inbox_request_dhub: <InboxRequestNotificationIconSvg />,
  hearing_voting_inbox: <InboxRequestNotificationIconSvg />,
  services: <ServiceNotificationIconSvg />,
  general: <GeneralNotificationIconSvg />,
  reminder: <ReminderNotificationIconSvg />,
  chairman_office: <TaskNotificationIconSvg />,
  chairman_office_request: <ReceivedTaskNotificationIconSvg />,
  todays_activities: <ReceivedTaskNotificationIconSvg />,
};

const Notification = () => {
  const { top } = useSafeAreaInsets();
  const [t] = useTranslation();
  const queryClient = useQueryClient();

  const {
    data: { pages: fetchedPages = [] } = {},
    fetchNextPage,
    isLoading,
    hasNextPage,
    isFetchingNextPage,
    isRefetching,
    refetch,
  } = useInfiniteQuery({
    queryKey: ['notification/inApp/list'],
    queryFn: async ({ pageParam = 0 }) => {
      const response: AxiosApiResponse<ISingleNotification[]> = await axios.get(
        `/v1/notification/inApp/list?offSet=${
          pageParam * defaultPageSize
        }&maxRows=${defaultPageSize}`
      );
      return { data: response.data.result, pageNumber: pageParam };
    },
    getNextPageParam: lastPage => {
      if (lastPage?.data.length < 10) {
        return undefined;
      }
      return lastPage?.pageNumber + 1;
    },
    initialPageParam: 0,
  });

  const loadMore = () => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  };

  const notificationListData = fetchedPages
    ?.map(data => data?.data ?? [])
    ?.flat();

  const { mutate } = useMutation({
    mutationFn: async (notificationId: ISingleNotification['id']) =>
      axios.post('/v1/notification/inApp/markAsRead', { notificationId }),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ['notification/inApp/list'],
      });
      queryClient.invalidateQueries({
        queryKey: ['notification/inApp/unReadCount'],
      });
    },
  });

  const getIconBasedOnNotificationType = (
    type: keyof typeof notificationIconsTypes
  ) => {
    const icon = notificationIconsTypes[type];
    if (!!icon) {
      return <Stack scaleX={I18nManager.isRTL ? -1 : 1}>{icon}</Stack>;
    }

    return (
      <Stack scaleX={I18nManager.isRTL ? -1 : 1}>
        <NotificationNotificationIconSvg />
      </Stack>
    );
  };

  return (
    <YStack f={1} pt={top} bg='white' minHeight='$100' minWidth='$2'>
      <PrimaryHeader
        hasBackBtn
        title={t('home.notification')}
        hasRightAction
        rightAction={<NotificationMenu />}
      />
      <YStack flexGrow={1} p='$16'>
        {isLoading ? (
          <YStack px='$16' pt='$16'>
            {[...Array(6)].map((_, index) => (
              <CustomSkeleton
                key={index}
                height={80}
                width='100%'
                borderRadius={12}
              />
            ))}
          </YStack>
        ) : (
          <FlashList
            refreshControl={
              <RefreshControl refreshing={isRefetching} onRefresh={refetch} />
            }
            showsVerticalScrollIndicator={false}
            data={notificationListData}
            keyExtractor={(_, idx) => `${_.id?.toString()}-${idx}`}
            renderItem={({ item }) => (
              <XStack
                onPress={() => {
                  mutate(item.id);
                  if (item.notificationType) {
                    notificationRouting(
                      item.notificationType,
                      item.notificationTypeParam1,
                      item.notificationTypeParam2
                    );
                  }
                }}
                gap='$13'
                py='$16'
                bbw='$1'
                boc='#E5E5E5'
                ai='center'
              >
                {getIconBasedOnNotificationType(
                  item.notificationType as keyof typeof notificationIconsTypes
                )}
                <YStack gap='$2' f={1} ai={'flex-start'}>
                  <XStack w='100%' jc='space-between' ai='center'>
                    <Typography size='$12' semiBold col='#121212'>
                      {item.subjectEn}
                    </Typography>
                    <XStack ai='center' gap='$6'>
                      <Typography size='$12' medium col='#7A7A7A'>
                        {dMoment(item.dateTime).fromNow()}
                      </Typography>
                      {!item.readFlag && <Circle size='$8' bg='$primary' />}
                    </XStack>
                  </XStack>
                  <Typography size='$14'>{item.contentEn}</Typography>
                </YStack>
              </XStack>
            )}
            estimatedItemSize={73}
            onEndReached={loadMore}
            onEndReachedThreshold={0.5}
            ListEmptyComponent={
              <EmptyListItem
                isLoading={isLoading}
                title={t('home.noNotificationAvailable')}
              />
            }
            ListFooterComponent={
              <XStack p='$24' w='100%' ai='center' jc='center'>
                {isFetchingNextPage && <DefaultSpinner />}
              </XStack>
            }
          />
        )}
      </YStack>
    </YStack>
  );
};

export default Notification;
