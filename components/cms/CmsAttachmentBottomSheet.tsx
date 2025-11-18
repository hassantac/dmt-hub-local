import { Separator, XStack, YStack } from 'tamagui';
import BottomSheet, { BottomSheetBackdrop } from '@gorhom/bottom-sheet';
import { FC, Fragment, RefObject, useState } from 'react';
import {
  ChairmanDownloadIconSvg,
  EyeOpenIconSvg,
  PdfFileIconSVG,
  PinIcon,
  XCloseIconSvg,
} from 'assets/icons';
import Typography from 'ui/typography';
import { Portal } from '@gorhom/portal';
import { ScrollView } from 'react-native-gesture-handler';
import { useTranslation } from 'react-i18next';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { AxiosApiResponse } from 'types & schemas/common.types';
import useGlobalState from 'states/global.state';
import { ICmsAttachmentType } from 'types & schemas/cms/cms.types';
import { times } from 'lodash';
import CustomSkeleton from 'ui/general/CustomSkeleton';
import useCmsAttachmentDownload from 'hooks/useCmsAttachmentDownload';
import i18n from 'utils/i18n';
import IconButton from 'ui/general/IconButton';
import { InteractionManager } from 'react-native';
import { router } from 'expo-router';

type IPropsType = {
  bottomSheetRef: RefObject<BottomSheet>;
  docId: number;
  subject: string;
};

const CmsAttachmentBottomSheet: FC<IPropsType> = ({
  bottomSheetRef,
  docId,
  subject,
}) => {
  const [t] = useTranslation();

  const { cmsToken } = useGlobalState();
  const [downloadingItem, setDownloadingItem] = useState<number | null>(null);

  const { mutate, isPending } = useCmsAttachmentDownload(() => {
    setDownloadingItem(null);
  });

  const { data: cmsAttachments = [], isLoading } = useQuery({
    queryKey: ['cms/attachments/fetchById', docId],
    queryFn: async () =>
      axios.get(`/v1/cms/attachments/fetchById`, {
        params: {
          cms_token: cmsToken,
          documentId: docId,
          language: i18n.language === 'en' ? 'EN' : 'AR',
        },
      }),
    select: (res: AxiosApiResponse<ICmsAttachmentType[]>) => {
      return res.data.result ?? [];
    },
    enabled: Boolean(docId && cmsToken),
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
            <XStack p='$16' pb='$2' gap='$20' ai='center' jc='space-between'>
              <XStack ai='center' gap='$12'>
                <PinIcon />
                <Typography size={14} color={'#000000'} medium>
                  {t('home.attachmentsDownload')}
                </Typography>
              </XStack>
              <IconButton
                icon={XCloseIconSvg}
                onPress={() => {
                  bottomSheetRef.current?.close();
                }}
              />
            </XStack>
            <Typography px='$16' pt size={16} color={'#171717'} medium>
              {subject}
            </Typography>

            <YStack f={1}>
              <ScrollView
                showsVerticalScrollIndicator={false}
                style={{ flex: 1 }}
              >
                {isLoading ? (
                  <>
                    {times(10).map(val => (
                      <CustomSkeleton key={val} height={40} />
                    ))}
                  </>
                ) : (
                  <>
                    {cmsAttachments?.map(val => (
                      <Fragment key={val.id}>
                        <XStack
                          ai={'center'}
                          justifyContent={'space-between'}
                          px='$16'
                          pt='$16'
                          gap='$10'
                        >
                          <XStack f={1} ai={'center'} gap={'$12'}>
                            <PdfFileIconSVG />
                            <Typography
                              f={1}
                              size={16}
                              color={'#000000'}
                              numberOfLines={1}
                            >
                              {val.name}
                            </Typography>
                          </XStack>
                          <IconButton
                            size='small'
                            icon={ChairmanDownloadIconSvg}
                            br='$1'
                            bg='#F8F8F8'
                            disabled={isPending}
                            onPress={() => {
                              setDownloadingItem(val.id);
                              mutate({
                                cmsToken: cmsToken as string,
                                docId: val.id,
                              });
                            }}
                            isLoading={isPending && downloadingItem === val.id}
                          />
                          <IconButton
                            size='small'
                            icon={EyeOpenIconSvg}
                            br='$1'
                            bg='#F8F8F8'
                            onPress={() => {
                              bottomSheetRef.current?.close();

                              InteractionManager.runAfterInteractions(() => {
                                setTimeout(() => {
                                  router.navigate({
                                    pathname: '/private/cms/file-preview',
                                    params: {
                                      docId: val.id,
                                      docType: val.extension,
                                    },
                                  });
                                }, 250);
                              });
                            }}
                          />
                        </XStack>
                        <Separator borderColor={'#EFEFEF'} pt='$13' />
                      </Fragment>
                    ))}
                  </>
                )}
              </ScrollView>
            </YStack>
          </YStack>
        </BottomSheet>
      </Portal>
    </>
  );
};

export default CmsAttachmentBottomSheet;
