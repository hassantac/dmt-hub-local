import { FlashList } from '@shopify/flash-list';
import { useMutation, useQuery } from '@tanstack/react-query';
import { UploadIcon } from 'assets/icons';
import axios from 'axios';
import { router, useLocalSearchParams } from 'expo-router';
import { isEmpty } from 'lodash';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { RefreshControl } from 'react-native-gesture-handler';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Circle, ScrollView, Square, XStack, YStack } from 'tamagui';
import {
  ICalenderDetailType,
  IMeetingAttachmentType,
} from 'types & schemas/calendar.types';
import { AxiosApiResponse } from 'types & schemas/common.types';
import Button from 'ui/button';
import CustomSkeleton from 'ui/general/CustomSkeleton';
import LoaderComponent from 'ui/general/LoaderComponent';
import PrimaryHeader from 'ui/general/PrimaryHeader';
import RenderFileIcon from 'ui/general/RenderFileIcon';
import Typography from 'ui/typography';
import dMoment from 'utils/dMoment.utils';
import { getNameColorSync } from 'utils/getNameInitials';
import * as Linking from 'expo-linking';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { Share } from 'react-native';
import RenderHtml from 'react-native-render-html';
import { screenWidth } from 'utils/screenDimensions';
import { bytesConverter } from 'utils/bytesConverter';
import { Toast } from 'react-native-toast-notifications';
import DefaultSpinner from 'ui/spinner/DefaultSpinner';

const MeetingDetails = () => {
  const { top } = useSafeAreaInsets();
  const [t] = useTranslation();

  const { id } = useLocalSearchParams<{ id: string }>();

  const [openAttachments, setOpenAttachments] = useState(false);
  const [downloadingItem, setDownloadingItem] = useState<string | null>(null);

  const {
    data: meetingDetail,
    isLoading,
    refetch,
    isRefetching,
  } = useQuery({
    queryKey: ['calendar/fetchById', id],
    queryFn: async () => axios.get(`/v1/calendar/fetchById?id=${id}`),
    select: (res: AxiosApiResponse<ICalenderDetailType>) => res?.data?.result,
    enabled: !!id,
  });

  const { data: meetingAttachments = [], refetch: attachmentRefetch } =
    useQuery({
      queryKey: ['calendar/attachments/fetchByEventId', id],
      queryFn: async () =>
        axios.get(`/v1/calendar/attachments/fetchByEventId?eventId=${id}`),
      select: (res: AxiosApiResponse<IMeetingAttachmentType[]>) =>
        res?.data?.result,
      enabled: Boolean(!!id && meetingDetail?.hasAttachments),
    });

  const newAttachments = openAttachments
    ? meetingAttachments
    : meetingAttachments?.slice(0, 3);

  const newAttendees = meetingDetail?.attendees?.slice(0, 3) ?? [];

  const { mutate: downloadFile, isPending } = useMutation({
    mutationKey: ['calendar/attachment/fetchById'],
    mutationFn: (docId: string) =>
      axios.get(`/v1/calendar/attachment/fetchById?eventId=${id}&id=${docId}`, {
        headers: { disable_auto_translation: 'true' },
      }),
    onSuccess: async (res: AxiosApiResponse<IMeetingAttachmentType>) => {
      if (res.data.result) {
        const base64Data = res?.data?.result?.contentBytes;
        const fileName = res?.data?.result?.name;
        const fileType = res?.data?.result?.contentType;

        const fileUri = FileSystem.documentDirectory + fileName;
        await FileSystem.writeAsStringAsync(fileUri, base64Data as string, {
          encoding: FileSystem.EncodingType.Base64,
        });

        const isSharingAvailable = await Sharing.isAvailableAsync();
        if (isSharingAvailable) {
          await Sharing.shareAsync(fileUri, {
            mimeType: fileType,
            dialogTitle: `Download ${fileName}`,
          });
        } else {
          console.log('Sharing is not available on this device');
        }
      } else {
        Toast.show(res?.data?.error?.message_En ?? '', {
          type: 'error',
        });
      }
    },
    onSettled: () => {
      setDownloadingItem(null);
    },
  });

  return (
    <YStack f={1} pt={top} flexGrow={1} bg='white'>
      <PrimaryHeader hasBackBtn title={t('home.meetingDetails')} />
      <LoaderComponent
        isLoading={isLoading}
        hasData={!isEmpty(meetingDetail)}
        LoadingSkeletons={
          <YStack px='$16' pt='$16'>
            <CustomSkeleton height={220} width='100%' borderRadius={12} />
            <CustomSkeleton height={20} width='75%' borderRadius={10} />
            <CustomSkeleton height={20} width='40%' borderRadius={10} />
            <CustomSkeleton height={20} width='40%' borderRadius={10} />
            <CustomSkeleton height={80} width='100%' borderRadius={12} />
            <CustomSkeleton height={80} width='100%' borderRadius={12} />
            <CustomSkeleton height={80} width='100%' borderRadius={12} />
          </YStack>
        }
      >
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ flexGrow: 1 }}
          style={{ flex: 1 }}
          refreshControl={
            <RefreshControl
              refreshing={isRefetching}
              onRefresh={() => {
                refetch();
                if (meetingDetail?.hasAttachments) {
                  attachmentRefetch();
                }
              }}
            />
          }
        >
          <YStack px='$20' pt='$16'>
            <YStack pb='$10'>
              <Typography
                size='$18'
                medium
                col='#000000'
                opacity={meetingDetail?.isCancelled ? 0.7 : 'unset'}
                textDecorationLine={
                  meetingDetail?.isCancelled ? 'line-through' : 'unset'
                }
              >
                {meetingDetail?.subject}
              </Typography>
            </YStack>
            <Typography size={'$16'} col={'#6C6C6C'} pb='$10'>
              {dMoment(meetingDetail?.startDateTime).format(
                'dddd, DD MMMM YYYY'
              )}
            </Typography>
            <Typography size={'$16'} col={'#6C6C6C'}>
              {`${dMoment(meetingDetail?.startDateTime).format(
                'hh:mmA'
              )} - ${dMoment(meetingDetail?.endDateTime).format('hh:mmA')}`}
            </Typography>
            {meetingDetail?.isOnlineMeeting && !meetingDetail?.isCancelled && (
              <XStack
                mt='$16'
                ai={'center'}
                mb='$24'
                gap='$8'
                onPress={() => {
                  Share.share({
                    message: meetingDetail?.onlineMeeting?.joinUrl as string,
                    url: meetingDetail?.onlineMeeting?.joinUrl as string,
                    title: meetingDetail?.subject,
                  });
                }}
              >
                <UploadIcon />
                <Typography size={'$14'} col={'#106ADA'}>
                  {t('home.shareMeetingInvite')}
                </Typography>
              </XStack>
            )}
            {!meetingDetail?.isCancelled ? (
              <XStack mb='$30' gap='$14'>
                {meetingDetail?.isOnlineMeeting ? (
                  <Button
                    w='$164'
                    onPress={() => {
                      Linking.openURL(
                        meetingDetail?.onlineMeeting?.joinUrl as string
                      );
                    }}
                  >
                    {t('meeting.join')}
                  </Button>
                ) : (
                  <XStack f={1}>
                    <Typography size='$14' col='#6C6C6C'>
                      {meetingDetail?.location?.displayName}
                    </Typography>
                  </XStack>
                )}
              </XStack>
            ) : null}
            <YStack gap='$10' mb='$25'>
              <RenderHtml
                source={{ html: meetingDetail?.bodyPreview as string }}
                contentWidth={screenWidth - 32}
              />
              <XStack
                ai='center'
                jc='flex-end'
                onPress={() =>
                  router.navigate(`/private/meetings/meeting-html-detail/${id}`)
                }
              >
                <Typography size='$16' bold col='$primary'>
                  {t('inbox.showMore')}
                </Typography>
              </XStack>
            </YStack>
            {meetingDetail?.hasAttachments ? (
              <YStack mb='$15'>
                <XStack ai={'center'} mb='$16'>
                  <Typography size='$16' col={'#0B0B0B'} medium>
                    {t('home.attachments')} ({meetingAttachments?.length})
                  </Typography>
                </XStack>
                <FlashList
                  data={newAttachments}
                  extraData={{
                    openAttachments,
                    isPending,
                    downloadingItem,
                  }}
                  keyExtractor={_ => _.attachmentId}
                  estimatedItemSize={40}
                  renderItem={({ item }) => (
                    <XStack
                      w='100%'
                      ai='center'
                      gap='$9'
                      mb='$14'
                      disabled={isPending}
                      onPress={() => {
                        setDownloadingItem(item?.attachmentId);
                        downloadFile(item?.attachmentId);
                      }}
                    >
                      <Square
                        size='$40'
                        ai='center'
                        jc='center'
                        p='$6'
                        bg='#F8F8F8'
                        br='$2'
                      >
                        {downloadingItem === item?.attachmentId && isPending ? (
                          <DefaultSpinner />
                        ) : (
                          <RenderFileIcon
                            fileType={item?.contentType}
                            color='#3B4755'
                            size={25}
                          />
                        )}
                      </Square>
                      <YStack gap='$2' py='$10'>
                        <Typography size={'$16'} col={'#191818'}>
                          {item?.name}
                        </Typography>
                        <Typography size={'$14'} col={'#5D5D5D'}>
                          {bytesConverter(`${item?.size}`)}
                        </Typography>
                      </YStack>
                    </XStack>
                  )}
                  ListFooterComponent={
                    <>
                      {meetingAttachments?.length > 3 && (
                        <XStack
                          w='100%'
                          px='$16'
                          py='$20'
                          ai='center'
                          gap='$7'
                          onPress={() => {
                            setOpenAttachments(!openAttachments);
                          }}
                        >
                          <Typography size='$16' bold col='$primary'>
                            {openAttachments
                              ? t('inbox.showLess')
                              : t('inbox.showMore')}
                          </Typography>
                        </XStack>
                      )}
                    </>
                  }
                />
              </YStack>
            ) : null}
            {!!meetingDetail?.attendees &&
            meetingDetail?.attendees?.length > 0 ? (
              <YStack mb='$25'>
                <XStack ai='center' mb='$22'>
                  <Typography size='$16' col={'#0B0B0B'} medium>
                    {t('meeting.participants')} (
                    {meetingDetail?.attendees?.length})
                  </Typography>
                </XStack>
                <FlashList
                  data={newAttendees}
                  keyExtractor={(_, idx) => `${_.userInfo?.name}-${idx}`}
                  estimatedItemSize={40}
                  renderItem={({ item }) => {
                    const { initials, color } = getNameColorSync(
                      item?.userInfo?.name
                    );
                    return (
                      <XStack w='100%' mb='$18' gap='$8'>
                        <Circle size='$40' bg={color}>
                          <Typography size='$16' semiBold col='white'>
                            {initials}
                          </Typography>
                        </Circle>
                        <YStack f={1}>
                          <Typography size='$14' medium col='#000' mb='$2'>
                            {item?.userInfo?.name}
                          </Typography>
                          <Typography
                            size='$14'
                            col={
                              item?.type === 'required' ? '#009D52' : '#4E4E4E'
                            }
                            tt='capitalize'
                          >
                            {item?.type}
                          </Typography>
                        </YStack>
                      </XStack>
                    );
                  }}
                  ListFooterComponent={
                    <>
                      {meetingDetail?.attendees?.length > 3 && (
                        <XStack
                          w='100%'
                          px='$16'
                          py='$20'
                          ai='center'
                          gap='$7'
                          onPress={() => {
                            router?.navigate(
                              `/private/meetings/meeting-participants/${id}`
                            );
                          }}
                        >
                          <Typography size='$16' bold col='$primary'>
                            {t('inbox.showMore')}
                          </Typography>
                        </XStack>
                      )}
                    </>
                  }
                />
              </YStack>
            ) : null}
          </YStack>
        </ScrollView>
      </LoaderComponent>
    </YStack>
  );
};

export default MeetingDetails;
