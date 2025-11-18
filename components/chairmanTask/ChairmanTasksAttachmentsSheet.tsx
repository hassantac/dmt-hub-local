import { BottomSheetBackdrop } from '@gorhom/bottom-sheet';
import BottomSheet from '@gorhom/bottom-sheet/';
import { useMutation, useQuery } from '@tanstack/react-query';
import {
  ChairmanDeleteIconSvg,
  ChairmanDownloadIconSvg,
  EyeOpenIconSvg,
  PinIcon,
} from 'assets/icons';
import axios from 'axios';
import { router } from 'expo-router';
import useDownloadAttachment from 'hooks/useDownloadAttachment';
import { includes, times } from 'lodash';
import { FC, Fragment, RefObject, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { InteractionManager, ScrollView } from 'react-native';
import { Toast } from 'react-native-toast-notifications';
import { Circle, Portal, Separator, XStack, YStack } from 'tamagui';
import { IRequestAttachmentsType } from 'types & schemas/chairmanTasks/chairmanTasks.types';
import {
  AxiosApiResponse,
  AxiosErrorResponse,
} from 'types & schemas/common.types';
import CustomSkeleton from 'ui/general/CustomSkeleton';
import IconButton from 'ui/general/IconButton';
import LoaderComponent from 'ui/general/LoaderComponent';
import RenderFileIcon from 'ui/general/RenderFileIcon';
import Typography from 'ui/typography';
import dMoment from 'utils/dMoment.utils';

type IPropsType = {
  bottomSheetRef: RefObject<BottomSheet>;
  requestId: number;
  stepId: number;
};

const ChairmanTaskAttachmentsSheet: FC<IPropsType> = ({
  bottomSheetRef,
  requestId,
  stepId,
}) => {
  const [t] = useTranslation();

  const [downloadingItem, setDownloadingItem] = useState<string | null>(null);

  const { mutate, isPending } = useDownloadAttachment(() => {
    setDownloadingItem(null);
  });

  const {
    data: attachments = [],
    isLoading,
    isRefetching,
    refetch,
  } = useQuery({
    queryKey: ['chairmanOffice/request/attachments', requestId, stepId],
    queryFn: async () =>
      axios.get(
        `/v1/chairmanOffice/request/attachments?requestId=${requestId}&stepId=${stepId}`
      ),
    select: (res: AxiosApiResponse<IRequestAttachmentsType[]>) =>
      res?.data?.result ?? [],
    enabled: Boolean(requestId && stepId),
  });

  const { mutateAsync: deleteAttachment, isPending: deleteLoading } =
    useMutation({
      mutationKey: ['chairmanOffice/attachment/remove'],
      mutationFn: (docId: string) =>
        axios.post(
          `/v1/chairmanOffice/attachment/remove?docId=${encodeURI(docId!)}`
        ),
      onSuccess: (res: AxiosApiResponse<unknown>) => {
        if (res.data.status) {
          refetch();
        } else {
          Toast.show(res?.data?.error?.message_En ?? '', {
            type: 'error',
          });
        }
      },
      onError: (err: AxiosErrorResponse) => {
        console.log('error-->', err);
      },
    });

  return (
    <Portal>
      <BottomSheet
        keyboardBlurBehavior='restore'
        handleIndicatorStyle={{ width: 100, backgroundColor: '#E3E3E3' }}
        enableContentPanningGesture={false}
        backdropComponent={dropProps => (
          <BottomSheetBackdrop
            {...dropProps}
            appearsOnIndex={0}
            disappearsOnIndex={-1}
          />
        )}
        index={-1}
        containerStyle={{
          borderRadius: 0,
        }}
        ref={bottomSheetRef}
        snapPoints={[400]}
        enablePanDownToClose={false}
      >
        <YStack f={1}>
          <YStack p='$16' gap='$12' ai={'flex-start'}>
            <XStack ai={'center'} gap='$12'>
              <PinIcon />
              <Typography size={14} color={'#000000'} medium>
                {t('home.attachments')}
              </Typography>
            </XStack>
          </YStack>
          <LoaderComponent
            isLoading={isLoading || isRefetching}
            hasData={!!attachments && attachments?.length > 0}
            errorMessage={t('home.noData')}
            LoadingSkeletons={
              <YStack p='$16'>
                {times(5).map(val => (
                  <CustomSkeleton
                    key={val}
                    height={50}
                    width='100%'
                    borderRadius={10}
                  />
                ))}
              </YStack>
            }
          >
            <ScrollView
              showsVerticalScrollIndicator={false}
              style={{ flex: 1 }}
            >
              {attachments?.map(val => {
                const isRenderDownload = !(
                  includes(
                    val.attachedDocument?.contentType,
                    t('message.pdf')
                  ) || includes(val.attachedDocument?.contentType, 'image')
                );

                return (
                  <Fragment key={val.attachedDocument?.externalDocumentId}>
                    <XStack
                      ai={'center'}
                      justifyContent={'space-between'}
                      px='$16'
                      pt='$16'
                      gap='$10'
                    >
                      <XStack f={1} ai={'center'} gap={'$12'}>
                        <Circle size='$42' ai='center' jc='center'>
                          <RenderFileIcon
                            fileType={val.attachedDocument?.contentType}
                            color='#00A2A0'
                          />
                        </Circle>
                        <YStack f={1}>
                          <Typography
                            size={16}
                            medium
                            color={'#000000'}
                            numberOfLines={1}
                          >
                            {val.attachedDocument?.docName}
                          </Typography>
                          <Typography
                            size={14}
                            color={'#505050'}
                            numberOfLines={1}
                          >
                            {val.createdBy?.userNameEn}
                          </Typography>
                          <Typography
                            size={14}
                            color={'#505050'}
                            numberOfLines={1}
                          >
                            {val.createdOn
                              ? dMoment(val.createdOn).format(
                                  'DD-MM-YYYY - HH:mm'
                                )
                              : ''}
                          </Typography>
                        </YStack>
                      </XStack>
                      <YStack gap='$12'>
                        <XStack
                          bw={'$1'}
                          boc={'#00A2A0'}
                          br={'$13'}
                          px={'$13'}
                          py={'$3'}
                          bg={'#F8FFFF'}
                          ai='center'
                        >
                          <Typography size={'$12'} medium color={'#00A2A0'}>
                            {`${t('task.level')} ${val?.step?.level}`}
                          </Typography>
                        </XStack>
                        <XStack ai='center' gap='$4'>
                          {val.deletable && (
                            <IconButton
                              size='xSmall'
                              icon={ChairmanDeleteIconSvg}
                              br='$1'
                              bg='#F8F8F8'
                              disabled={isPending || deleteLoading}
                              onPress={() => {
                                setDownloadingItem(
                                  `${val.attachedDocument?.docId}`
                                );
                                deleteAttachment(
                                  `${val.attachedDocument?.docId}`
                                );
                              }}
                              isLoading={
                                deleteLoading &&
                                downloadingItem ===
                                  val.attachedDocument?.docId?.toString()
                              }
                            />
                          )}

                          {isRenderDownload ? (
                            <IconButton
                              size='xSmall'
                              icon={ChairmanDownloadIconSvg}
                              br='$1'
                              bg='#F8F8F8'
                              disabled={isPending}
                              onPress={() => {
                                setDownloadingItem(
                                  val.attachedDocument?.externalDocumentId
                                );
                                mutate(
                                  val.attachedDocument?.externalDocumentId
                                );
                              }}
                              isLoading={
                                isPending &&
                                downloadingItem ===
                                  val.attachedDocument?.externalDocumentId
                              }
                            />
                          ) : (
                            <IconButton
                              size='xSmall'
                              icon={EyeOpenIconSvg}
                              br='$1'
                              bg='#F8F8F8'
                              disabled={deleteLoading}
                              onPress={() => {
                                bottomSheetRef.current?.close();

                                InteractionManager.runAfterInteractions(() => {
                                  setTimeout(() => {
                                    router.navigate({
                                      pathname: '/private/previewFiles',
                                      params: {
                                        docId:
                                          val.attachedDocument
                                            ?.externalDocumentId,
                                        docType:
                                          val.attachedDocument?.contentType,
                                      },
                                    });
                                  }, 300);
                                });
                              }}
                            />
                          )}
                        </XStack>
                      </YStack>
                    </XStack>
                    <Separator borderColor={'#EFEFEF'} pt='$13' />
                  </Fragment>
                );
              })}
            </ScrollView>
          </LoaderComponent>
        </YStack>
      </BottomSheet>
    </Portal>
  );
};

export default ChairmanTaskAttachmentsSheet;
