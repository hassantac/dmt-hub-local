import BottomSheet, { BottomSheetBackdrop } from '@gorhom/bottom-sheet';
import { Portal } from '@gorhom/portal';
import { DmtInboxFilePreviewIconSvg, PinIcon } from 'assets/icons';
import { router } from 'expo-router';
import useFusionDownload from 'hooks/useFusionAttachmentDownload';
import { includes } from 'lodash';
import { FC, Fragment, RefObject, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ScrollView } from 'react-native-gesture-handler';
import { Separator, XStack, YStack } from 'tamagui';
import { IFusionAttachmentType } from 'types & schemas/fusion/fusion.types';
import IconButton from 'ui/general/IconButton';
import RenderFileIcon from 'ui/general/RenderFileIcon';
import DefaultSpinner from 'ui/spinner/DefaultSpinner';
import Typography from 'ui/typography';

type IPropsType = {
  id: string;
  bottomSheetRef: RefObject<BottomSheet>;
  attachments: IFusionAttachmentType[];
};

const FusionAttachmentsSheet: FC<IPropsType> = ({
  attachments = [],
  bottomSheetRef,
  id,
}) => {
  const [t] = useTranslation();

  const [downloadingItem, setDownloadingItem] = useState<string | null>(null);
  const { mutate, isPending } = useFusionDownload(() => {
    setDownloadingItem(null);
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
                {attachments?.length !== 0 ? (
                  attachments?.map((val, idx) => {
                    const isPreviewAllowed =
                      includes(val?.mimeType, 'video') ||
                      includes(val?.mimeType, 'pdf') ||
                      includes(val?.mimeType, 'image') ||
                      includes(val?.mimeType, 'jpeg') ||
                      includes(val?.mimeType, 'png') ||
                      includes(val?.mimeType, 'webp') ||
                      includes(val?.mimeType, 'gif') ||
                      includes(val?.mimeType, 'bmp') ||
                      includes(val?.mimeType, 'svg') ||
                      includes(val?.mimeType, 'jpg');

                    return (
                      <Fragment key={idx}>
                        <XStack
                          ai={'center'}
                          justifyContent={'space-between'}
                          px='$16'
                          pt='$16'
                          gap='$10'
                        >
                          <XStack f={1} ai={'center'} gap={'$12'}>
                            <RenderFileIcon fileType={val?.mimeType} />

                            <Typography
                              f={1}
                              size={16}
                              color={'#000000'}
                              numberOfLines={1}
                            >
                              {val.title}
                            </Typography>
                          </XStack>
                          <XStack
                            bbw={'$1'}
                            boc={'#3484E7'}
                            ai={'center'}
                            gap={'$12'}
                            onPress={() => {
                              setDownloadingItem(`${val?.title}-${idx}`);
                              mutate({
                                docId: id,
                                docName: val?.title,
                                docType: val?.mimeType,
                              });
                            }}
                          >
                            {isPending &&
                            downloadingItem === `${val?.title}-${idx}` ? (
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
                                    '/private/previewFiles/fusionPreview',
                                  params: {
                                    docType: val?.mimeType,
                                    docId: id,
                                    docName: val?.title,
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

export default FusionAttachmentsSheet;
