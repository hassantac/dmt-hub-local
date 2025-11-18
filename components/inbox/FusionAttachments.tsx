import BottomSheet from '@gorhom/bottom-sheet';
import { useQuery } from '@tanstack/react-query';
import { AttachedIconSvg } from 'assets/icons';
import axios from 'axios';
import { FC, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { Square, XStack, YStack } from 'tamagui';
import { AxiosApiResponse } from 'types & schemas/common.types';
import { IFusionAttachmentType } from 'types & schemas/fusion/fusion.types';
import FusionAttachmentsSheet from 'ui/sheets/FusionAttachmentsSheet';
import Typography from 'ui/typography';
import { disableAutoTranslatorHeaders } from 'utils/axiosInterceptor.utils';
import i18n from 'utils/i18n';

interface IPropsType {
  id: string;
}

const FusionAttachments: FC<IPropsType> = ({ id }) => {
  const { t } = useTranslation();
  const bottomSheetRef = useRef<BottomSheet>(null);

  const { data: attachments = [] } = useQuery({
    queryKey: ['oracle-fusion/task/fetchAttachments', id],
    queryFn: async () =>
      axios.get(
        `/v1/oracle-fusion/task/fetchAttachments?taskNumber=${id}&lang=${
          i18n.language ?? 'en'
        }`,
        disableAutoTranslatorHeaders
      ),
    select: (res: AxiosApiResponse<IFusionAttachmentType[]>) =>
      res?.data?.result,
    enabled: Boolean(id),
  });

  return (
    <YStack f={1} bg='#F8F8F8' br='$3' px='$16' mb='$16' gap='$20' py='$14'>
      <XStack ai='center' gap='$10'>
        <XStack f={1} flexShrink={0} gap='$10'>
          <Square size='$36' br='$2' bg='white' ai='center' jc='center'>
            <AttachedIconSvg />
          </Square>
          <YStack
            f={1}
            onPress={() => {
              if (attachments?.length > 0) {
                bottomSheetRef?.current?.expand();
              }
            }}
          >
            <Typography size='$12' col='#7D7D7D' mb='$2'>
              {t('aderp.attachments')} ({attachments?.length})
            </Typography>
            <Typography
              size='$14'
              medium
              col='#0085FF'
              textDecorationLine='underline'
            >
              {t('aderp.clickHere')}
            </Typography>
          </YStack>
        </XStack>
      </XStack>
      <FusionAttachmentsSheet
        id={id}
        attachments={attachments}
        bottomSheetRef={bottomSheetRef}
      />
    </YStack>
  );
};

export default FusionAttachments;
