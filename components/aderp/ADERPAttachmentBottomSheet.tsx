import BottomSheet, { BottomSheetBackdrop } from '@gorhom/bottom-sheet';
import { Portal } from '@gorhom/portal';
import { useQuery } from '@tanstack/react-query';
import { DmtInboxFilePreviewIconSvg, PinIcon } from 'assets/icons';
import axios from 'axios';
import { router } from 'expo-router';
import useAderpAttachmentDownload from 'hooks/useAderpAttachmentDownload';
import { includes } from 'lodash';
import { FC, Fragment, RefObject, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ScrollView } from 'react-native-gesture-handler';
import { Separator, XStack, YStack } from 'tamagui';
import { IAttachmentType } from 'types & schemas/aderp/aderp.types';
import { AxiosApiResponse } from 'types & schemas/common.types';
import IconButton from 'ui/general/IconButton';
import RenderFileIcon from 'ui/general/RenderFileIcon';
import DefaultSpinner from 'ui/spinner/DefaultSpinner';
import Typography from 'ui/typography';
import i18n from 'utils/i18n';

type IPropsType = {
  bottomSheetRef: RefObject<BottomSheet>;
  notificationId: number;
  empHrmsId: string;
  orgId: string;
};

const ADERPAttachmentBottomSheet: FC<IPropsType> = ({
  bottomSheetRef,
  notificationId,
  empHrmsId,
  orgId,
}) => {
  const [t] = useTranslation();

  const [downloadingItem, setDownloadingItem] = useState<string | null>(null);
  const download = useAderpAttachmentDownload();

  const { data: aderpAttachments = [], isPending } = useQuery({
    queryKey: ['/aderp/getNtfcAttachments', notificationId, empHrmsId, orgId],
    queryFn: async () =>
      axios.post(`/v1/aderp/getNtfcAttachments`, {
        sessionLang: i18n.language === 'en' ? 'US' : 'AR',
        notificationId: notificationId,
        empHrmsId: empHrmsId,
        orgId: orgId,
      }),
    select: (res: AxiosApiResponse<IAttachmentType[]>) => {
      const response = res.data.result.map((item: IAttachmentType) => ({
        ...item,
        contentType: item?.fileName.split('.').pop() || item?.fileContentType,
      }));
      return response ?? [];
    },
    enabled: Boolean(notificationId && empHrmsId && orgId),
  });
  return (
    <>
      <Portal>
        <BottomSheet
          handleIndicatorStyle={{ width: 100 }}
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
          snapPoints={[330]}
          enablePanDownToClose
        >
          <YStack f={1}>
            <YStack p='$16' gap='$12' ai={'flex-start'}>
              <XStack ai={'center'} gap='$12'>
                <PinIcon />
                <Typography size={14} color={'#000000'} medium>
                  {t('home.attachmentsDownload')}
                </Typography>
              </XStack>
            </YStack>
            <YStack f={1}>
              <ScrollView
                showsVerticalScrollIndicator={false}
                style={{ flex: 1 }}
              >
                {isPending ? (
                  <XStack f={1} ai={'center'} jc={'center'}>
                    <DefaultSpinner color='#3484E7' />
                  </XStack>
                ) : aderpAttachments?.length !== 0 ? (
                  aderpAttachments?.map((val, idx) => {
                    const isPreviewAllowed =
                      includes(val?.contentType, 'video') ||
                      includes(val?.contentType, 'pdf') ||
                      includes(val?.contentType, 'image') ||
                      includes(val?.contentType, 'jpeg') ||
                      includes(val?.contentType, 'png') ||
                      includes(val?.contentType, 'webp') ||
                      includes(val?.contentType, 'gif') ||
                      includes(val?.contentType, 'bmp') ||
                      includes(val?.contentType, 'svg') ||
                      includes(val?.contentType, 'jpg');

                    return (
                      <Fragment key={val?.attachedDocumentId + idx}>
                        <XStack
                          ai={'center'}
                          justifyContent={'space-between'}
                          px='$16'
                          pt='$16'
                          gap='$10'
                        >
                          <XStack f={1} ai={'center'} gap={'$12'}>
                            <RenderFileIcon fileType={val?.contentType} />

                            <Typography
                              f={1}
                              size={16}
                              color={'#000000'}
                              numberOfLines={1}
                            >
                              {val.fileName}
                            </Typography>
                          </XStack>
                          <XStack
                            bbw={'$1'}
                            boc={'#3484E7'}
                            ai={'center'}
                            gap={'$12'}
                            onPress={() => {
                              setDownloadingItem(val?.attachedDocumentId + idx);

                              download({
                                fileContent: val?.fileData,
                                attachmentId: val?.attachedDocumentId,
                                extension:
                                  val?.fileName?.split('.').pop() || '',
                                onFullSuccess: () => setDownloadingItem(null),
                              });
                            }}
                          >
                            {downloadingItem ===
                            val?.attachedDocumentId + idx ? (
                              <DefaultSpinner color='#3484E7' />
                            ) : (
                              <></>
                            )}
                            <Typography size={12} color={'#3484E7'}>
                              {t('home.downloadFile')}
                            </Typography>
                          </XStack>
                          {isPreviewAllowed ? (
                            <IconButton
                              h='$26'
                              w='$26'
                              rounded
                              bg='#F8F8F8'
                              icon={DmtInboxFilePreviewIconSvg}
                              onPress={() => {
                                bottomSheetRef.current?.close();
                                router.navigate({
                                  pathname:
                                    '/private/previewFiles/aderpPreviewFiles',
                                  params: {
                                    docType: val?.contentType,
                                    docId: val?.attachedDocumentId,
                                    fileData: val?.fileData,
                                    fileContentType: val?.fileContentType,
                                    fileName: val?.fileName,
                                  },
                                });
                              }}
                            />
                          ) : null}
                        </XStack>
                        <Separator borderColor={'#EFEFEF'} pt='$13' />
                      </Fragment>
                    );
                  })
                ) : (
                  <Typography>No Attachments Found</Typography>
                )}
              </ScrollView>
            </YStack>
          </YStack>
        </BottomSheet>
      </Portal>
    </>
  );
};

export default ADERPAttachmentBottomSheet;
