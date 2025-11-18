import BottomSheet from '@gorhom/bottom-sheet';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  CtsAttachmentIconSvg,
  CtsMoreIconSvg,
  CtsReturnIconSvg,
  CtsSendIconSvg,
  CtsSignIconSvg,
  CtsTrackIconSvg,
} from 'assets/icons';
import axios from 'axios';
import { FC, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { InteractionManager, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import useGlobalState from 'states/global.state';
import { XStack, YStack } from 'tamagui';
import { AxiosApiResponse } from 'types & schemas/common.types';
import Typography from 'ui/typography';
import { router } from 'expo-router';
import CmsBottomTabOptionsSheet from './CmsBottomTabOptionsSheet';
import CmsAttachmentBottomSheet from './CmsAttachmentBottomSheet';
import CmsPinModal from './CmsPinModal';
import {
  CmsSignLetterType,
  RETURN_CONST,
  SEND_CONST,
} from 'types & schemas/cms/cms.types';
import i18n from 'utils/i18n';
import DefaultSpinner from 'ui/spinner/DefaultSpinner';

interface IPropsType {
  inboxType: string;
  subject: string;
  docId: string;
  tsfId: string;
  tsfFromName?: string;
  tsfFrom?: string;
  tsfFromStructure?: string;
  canSign: 'True' | 'False';
}

const CmsBottomTabs: FC<IPropsType> = ({
  inboxType,
  docId,
  tsfId,
  tsfFromName,
  tsfFrom,
  tsfFromStructure,
  canSign,
  subject,
}) => {
  const queryClient = useQueryClient();
  const { bottom } = useSafeAreaInsets();
  const { t } = useTranslation();
  const [pinOpen, setPinOpen] = useState(false);

  const optionsBottomSheetRef = useRef<BottomSheet>(null);
  const attachmentBottomSheetRef = useRef<BottomSheet>(null);

  const { cmsToken } = useGlobalState();

  const { mutate: signLetter, isPending: isLoading } = useMutation({
    mutationKey: ['cms/signLetter'],
    mutationFn: (body: CmsSignLetterType) =>
      axios.post(`/v1/cms/signLetter`, body),
    onSuccess: async (res: AxiosApiResponse<unknown>, ctx) => {
      if (res.data.status) {
        queryClient.invalidateQueries({ queryKey: ['cms/documentInbox/list'] });
        queryClient.invalidateQueries({
          queryKey: ['cms/documentInbox/count'],
        });
        router.back();
      }
    },
  });

  const btRoutesList = useMemo(() => {
    return [
      ...(canSign === 'True' || inboxType === '2'
        ? [
            ...(canSign === 'True' && inboxType === '2'
              ? [
                  {
                    id: '0',
                    label: 'cms.sign',
                    icon: CtsSignIconSvg,
                    onPress: () => {
                      setPinOpen(true);
                    },
                  },
                ]
              : []),
            {
              id: '2',
              label: 'cms.send',
              icon: CtsSendIconSvg,
              onPress: () => {
                router.navigate({
                  pathname: '/private/cms/compose-message',
                  params: {
                    docId,
                    tsfId,
                    requestType: SEND_CONST,
                  },
                });
              },
            },
            {
              id: '4',
              label: 'cms.return',
              icon: CtsReturnIconSvg,
              onPress: () => {
                router.navigate({
                  pathname: '/private/cms/compose-message',
                  params: {
                    docId,
                    tsfId,
                    tsfFromName,
                    tsfFrom,
                    tsfFromStructure,
                    requestType: RETURN_CONST,
                  },
                });
              },
            },
            ...(canSign === 'True'
              ? []
              : [
                  {
                    id: '6',
                    label: 'cms.attachments',
                    icon: CtsAttachmentIconSvg,
                    onPress: () => {
                      attachmentBottomSheetRef?.current?.expand();
                    },
                  },
                ]),
            {
              id: '5',
              label: 'cms.more',
              icon: CtsMoreIconSvg,
              onPress: () => {
                optionsBottomSheetRef?.current?.expand();
              },
            },
          ]
        : [
            {
              id: '6',
              label: 'cms.attachments',
              icon: CtsAttachmentIconSvg,
              onPress: () => {
                attachmentBottomSheetRef?.current?.expand();
              },
            },
            {
              id: '7',
              label: 'cms.track',
              icon: CtsTrackIconSvg,
              onPress: () => {
                router.navigate(`/private/cms/tracking/${docId}`);
              },
            },
          ]),
    ];
  }, [inboxType, canSign]);

  return (
    <XStack
      maxHeight='$100'
      w='100%'
      bg='white'
      btlr='$4'
      btrr='$4'
      shadowColor='#546374AD'
      shadowOpacity={0.32}
      shadowRadius='$15'
      shadowOffset={{
        width: '$0',
        height: '$-10',
      }}
      elevation={Platform.OS === 'android' ? 3 : 0}
      pb={bottom}
    >
      {btRoutesList.map((route, index) => (
        <YStack
          key={index}
          f={1}
          ai='center'
          jc='center'
          px='$2'
          py='$7'
          pos='relative'
          disabled={isLoading}
          onPress={route.onPress}
        >
          {isLoading && route.id === '0' ? <DefaultSpinner size={15} /> : null}
          <route.icon />
          <Typography
            $lgMobiles={{
              fontSize: '$14',
            }}
            size='$11'
            col='#8C8C8C'
            mt='$6'
            numberOfLines={1}
          >
            {t(route.label)}
          </Typography>
        </YStack>
      ))}
      <CmsAttachmentBottomSheet
        bottomSheetRef={attachmentBottomSheetRef}
        docId={+docId}
        subject={subject}
      />
      <CmsBottomTabOptionsSheet
        bottomSheetRef={optionsBottomSheetRef}
        canSign={canSign}
        onPressTrack={() => {
          optionsBottomSheetRef?.current?.close();
          InteractionManager.runAfterInteractions(() => {
            router.navigate(`/private/cms/tracking/${docId}`);
          });
        }}
        onPressAttachment={() => {
          optionsBottomSheetRef?.current?.close();
          InteractionManager.runAfterInteractions(() => {
            attachmentBottomSheetRef?.current?.expand();
          });
        }}
      />
      <CmsPinModal
        open={pinOpen}
        handleClose={() => {
          setPinOpen(false);
        }}
        onAuthenticate={() => {
          signLetter({
            cmsToken: cmsToken as string,
            language: i18n.language === 'en' ? 'EN' : 'AR',
            documentId: +docId,
            transferId: +tsfId,
          });
        }}
      />
    </XStack>
  );
};

export default CmsBottomTabs;
